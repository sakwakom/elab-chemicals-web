import type { ProductFactSheet } from "@/features/catalog/schema";
import {
  canTransitionArticleStatus,
  hasCapability,
  type ArticleStatus,
  type RbacActor,
} from "./rbac";

export type ArticleBlock =
  | { id: string; type: "richtext"; heading?: string; body: string }
  | { id: string; type: "image"; url: string; caption: string }
  | {
      id: string;
      type: "social";
      platform: "x" | "youtube" | "facebook";
      url: string;
    }
  | {
      id: string;
      type: "whatsapp";
      ctaLabel: string;
      prefilledMessage: string;
      phoneNumber: string;
    }
  | { id: string; type: "product"; productSlug: string };

export interface EditorialArticle {
  id: string;
  title: string;
  slug: string;
  legacySlugs?: string[];
  excerpt: string;
  heroImageUrl: string;
  categorySlug: string;
  tags: string[];
  relatedProductSlugs: string[];
  blocks: ArticleBlock[];
  status: ArticleStatus;
  isFeatured: boolean;
  featuredForMenu: boolean;
  authorEmail: string;
  authorName: string;
  approvedByEmail: string | null;
  publishedAt: string | null;
  socialPublishedAt: string | null;
  viewCountTotal: number;
}

export interface ArticleViewRecord {
  articleId: string;
  sessionHash: string;
  viewedAtMs: number;
}

const ALLOWED_EMBED_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "youtu.be",
  "x.com",
  "www.x.com",
  "twitter.com",
  "www.twitter.com",
  "facebook.com",
  "www.facebook.com",
]);

/** Media URL sanitizer: permits local `/...` (not `//`) or `https://...` */
export function isSafeMediaUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return !/[\s<>"'`]/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/** Property 3: Strict Embed URL Whitelist Sanitizer */
export function isAllowedSocialEmbedUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") return false;
    return ALLOWED_EMBED_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

/** Invariant I1 (Extended): Role + Ownership + Live-Lock Guard */
export function canActorMutateArticle(
  actor: RbacActor,
  actorEmail: string,
  existing: Pick<EditorialArticle, "authorEmail" | "status"> | undefined,
  targetStatus: ArticleStatus
): { ok: true } | { ok: false; reason: string } {
  if (!canTransitionArticleStatus(actor, targetStatus)) {
    return {
      ok: false,
      reason:
        "Your Staff Writer permissions require Super Admin approval before publishing live.",
    };
  }

  if (actor.role === "super_admin" || !existing) {
    return { ok: true };
  }

  const normalizedActor = actorEmail.trim().toLowerCase();
  const normalizedOwner = existing.authorEmail.trim().toLowerCase();
  if (normalizedActor !== normalizedOwner) {
    return {
      ok: false,
      reason: "Staff writers can only edit articles they authored.",
    };
  }

  if (existing.status === "published" && !hasCapability(actor, "articles:publish")) {
    return {
      ok: false,
      reason:
        "Published articles cannot be modified or unpublished without Super Admin approval.",
    };
  }

  return { ok: true };
}

/** Invariant I2: Published articles require safe heroImageUrl, categorySlug, and >= 1 non-empty tag */
export function validateArticleForPublish(article: {
  title: string;
  heroImageUrl: string;
  categorySlug: string;
  tags: string[];
  excerpt: string;
}): string | null {
  if (!article.title.trim()) return "Article title is required.";
  if (!isSafeMediaUrl(article.heroImageUrl)) {
    return "A valid hero image URL (/images/... or https://...) is required before publishing.";
  }
  if (!article.categorySlug.trim()) return "Category is required.";
  const validTags = article.tags.map((t) => t.trim()).filter(Boolean);
  if (validTags.length < 1) {
    return "At least 1 non-empty tag is required before publishing.";
  }
  if (article.excerpt.length > 180) {
    return "Excerpt must be 180 characters or fewer.";
  }
  return null;
}

/** Invariant I3: Similar Articles (Excludes self, published only, max 3, ranked by tag overlap) */
export function getSimilarArticles(
  current: EditorialArticle,
  allArticles: EditorialArticle[],
  limit = 3
): EditorialArticle[] {
  const safeLimit = Math.max(0, Math.min(limit, 3));
  const currentTags = new Set(current.tags);
  return allArticles
    .filter((a) => a.id !== current.id && a.status === "published")
    .map((a) => {
      const overlap = a.tags.filter((t) => currentTags.has(t)).length;
      return { article: a, overlap };
    })
    .sort((a, b) => {
      if (b.overlap !== a.overlap) return b.overlap - a.overlap;
      return (b.article.publishedAt ?? "").localeCompare(a.article.publishedAt ?? "");
    })
    .slice(0, safeLimit)
    .map((item) => item.article);
}

/** Invariant I3: Matching Sidebar Products (Max 4, explicit overrides first, then tag overlap, then category) */
export function getSidebarProductsForArticle(
  article: EditorialArticle,
  products: ProductFactSheet[],
  limit = 4
): ProductFactSheet[] {
  const safeLimit = Math.max(0, Math.min(limit, 4));
  const explicit = new Set(article.relatedProductSlugs);
  const articleTags = new Set(article.tags);

  return [...products]
    .map((p) => {
      const isExplicit = explicit.has(p.slug) ? 100 : 0;
      const tagOverlap = p.tags.filter((t) => articleTags.has(t)).length * 10;
      const sameCategory = p.categoryId === article.categorySlug ? 5 : 0;
      return { product: p, score: isExplicit + tagOverlap + sameCategory };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, safeLimit)
    .map((item) => item.product);
}

/** Product Page -> Related Technical Guides (Max 3, featured first) */
export function getRelatedArticlesForProduct(
  product: ProductFactSheet,
  allArticles: EditorialArticle[],
  limit = 3
): EditorialArticle[] {
  const safeLimit = Math.max(0, Math.min(limit, 3));
  const productTags = new Set(product.tags);
  return allArticles
    .filter((a) => a.status === "published")
    .map((a) => {
      const explicit = a.relatedProductSlugs.includes(product.slug) ? 100 : 0;
      const overlap = a.tags.filter((t) => productTags.has(t)).length * 10;
      const sameCat = a.categorySlug === product.categoryId ? 5 : 0;
      return { article: a, score: explicit + overlap + sameCat };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.article.isFeatured !== b.article.isFeatured) {
        return a.article.isFeatured ? -1 : 1;
      }
      return (b.article.publishedAt ?? "").localeCompare(a.article.publishedAt ?? "");
    })
    .slice(0, safeLimit)
    .map((item) => item.article);
}

/** Invariant I4: Strict 60-Day Rolling Trending Window */
export const SIXTY_DAYS_MS = 60 * 24 * 60 * 60 * 1000;

export function countTrendingViews(
  articleId: string,
  views: ArticleViewRecord[],
  nowMs: number
): number {
  const cutoff = nowMs - SIXTY_DAYS_MS;
  return views.filter(
    (v) => v.articleId === articleId && v.viewedAtMs >= cutoff && v.viewedAtMs <= nowMs
  ).length;
}

export function getTrendingArticles(
  articles: EditorialArticle[],
  views: ArticleViewRecord[],
  nowMs: number,
  limit = 3
): Array<{ article: EditorialArticle; rolling60dViews: number }> {
  return articles
    .filter((a) => a.status === "published")
    .map((article) => ({
      article,
      rolling60dViews: countTrendingViews(article.id, views, nowMs),
    }))
    .sort((a, b) => b.rolling60dViews - a.rolling60dViews)
    .slice(0, Math.max(0, limit));
}

/** Invariant I5: Idempotent Social Auto-Publish Transition */
export function applyIdempotentSocialPublish(
  previousStatus: ArticleStatus | null,
  article: EditorialArticle,
  nowIso: string
): { updated: EditorialArticle; shouldBroadcastSocial: boolean } {
  const isFirstPublish =
    previousStatus !== "published" &&
    article.status === "published" &&
    article.socialPublishedAt === null;

  if (!isFirstPublish) {
    return { updated: article, shouldBroadcastSocial: false };
  }

  return {
    updated: {
      ...article,
      publishedAt: article.publishedAt ?? nowIso,
      socialPublishedAt: nowIso,
    },
    shouldBroadcastSocial: true,
  };
}

/** Permalink Resolution: matches exact active slug or legacy redirect slug. */
export function resolveArticleBySlugOrLegacy(
  articles: EditorialArticle[],
  slug: string
): { article: EditorialArticle; isLegacyRedirect: boolean } | undefined {
  const exact = articles.find((a) => a.slug === slug);
  if (exact) return { article: exact, isLegacyRedirect: false };

  const legacy = articles.find((a) => a.legacySlugs?.includes(slug));
  if (legacy) return { article: legacy, isLegacyRedirect: true };

  return undefined;
}

/** Preserves old slug in `legacySlugs` when an article's slug is renamed. */
export function mergeArticleLegacySlugs(
  existing: Pick<EditorialArticle, "slug" | "legacySlugs"> | undefined,
  incoming: EditorialArticle
): EditorialArticle {
  const legacySet = new Set<string>([
    ...(existing?.legacySlugs ?? []),
    ...(incoming.legacySlugs ?? []),
  ]);
  if (existing && existing.slug !== incoming.slug) {
    legacySet.add(existing.slug);
  }
  legacySet.delete(incoming.slug);
  return {
    ...incoming,
    legacySlugs: Array.from(legacySet),
  };
}