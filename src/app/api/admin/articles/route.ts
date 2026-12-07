import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getAdminSession,
  listAllArticles,
  recordUserActivity,
  upsertArticle,
} from "@/features/admin/auth-store";
import {
  canActorMutateArticle,
  isAllowedSocialEmbedUrl,
  isSafeMediaUrl,
  validateArticleForPublish,
  type EditorialArticle,
} from "@/features/admin/editorial";
import { hasCapability } from "@/features/admin/rbac";

const ArticleBlockSchema = z.discriminatedUnion("type", [
  z.object({
    id: z.string().min(1),
    type: z.literal("richtext"),
    heading: z.string().max(240).optional(),
    body: z.string().max(20000),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("image"),
    url: z.string().trim().refine(isSafeMediaUrl, {
      message: "Inline image URL must start with / or https://.",
    }),
    caption: z.string().max(300),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("social"),
    platform: z.enum(["x", "youtube", "facebook"]),
    url: z.string().trim().refine(isAllowedSocialEmbedUrl, {
      message: "Embed URL must be HTTPS from YouTube, X, or Facebook.",
    }),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("whatsapp"),
    ctaLabel: z.string().trim().min(1).max(160),
    prefilledMessage: z.string().max(500),
    phoneNumber: z.string().trim().min(7).max(20),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("product"),
    productSlug: z.string().trim().min(1).max(120),
  }),
]);

const ArticleInputSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(3),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  excerpt: z.string().trim().max(180),
  heroImageUrl: z.string().trim(),
  categorySlug: z.string().trim(),
  tags: z.array(z.string().trim()).transform((items) => items.filter(Boolean)),
  relatedProductSlugs: z.array(z.string().trim()).default([]),
  blocks: z.array(ArticleBlockSchema),
  status: z.enum(["draft", "pending_approval", "published"]),
  isFeatured: z.boolean().default(false),
  featuredForMenu: z.boolean().default(false),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session || !hasCapability(session, "articles:write")) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }
  return NextResponse.json({ ok: true, articles: listAllArticles() });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session || !hasCapability(session, "articles:write")) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = ArticleInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid article." },
        { status: 400 }
      );
    }

    const existing = listAllArticles().find((a) => a.id === parsed.data.id);

    // Invariant I1 (Extended): Enforce role, ownership, and published-lock rules
    const authCheck = canActorMutateArticle(
      session,
      session.email,
      existing,
      parsed.data.status
    );
    if (!authCheck.ok) {
      return NextResponse.json({ ok: false, error: authCheck.reason }, { status: 403 });
    }

    if (parsed.data.heroImageUrl && !isSafeMediaUrl(parsed.data.heroImageUrl)) {
      return NextResponse.json(
        { ok: false, error: "Hero image URL must start with / or https://." },
        { status: 400 }
      );
    }

    // Invariant I2: Required safe Hero Image + Category + >= 1 non-empty tag on publish
    if (parsed.data.status === "published") {
      const validationErr = validateArticleForPublish(parsed.data);
      if (validationErr) {
        return NextResponse.json({ ok: false, error: validationErr }, { status: 400 });
      }
    }

    const canFeature = hasCapability(session, "articles:feature");

    const payload: EditorialArticle = {
      ...parsed.data,
      blocks: parsed.data.blocks,
      isFeatured: canFeature ? parsed.data.isFeatured : existing?.isFeatured ?? false,
      featuredForMenu: canFeature
        ? parsed.data.featuredForMenu
        : existing?.featuredForMenu ?? false,
      authorEmail: existing?.authorEmail ?? session.email,
      authorName: existing?.authorName ?? session.name,
      approvedByEmail:
        parsed.data.status === "published" && session.role === "super_admin"
          ? session.email
          : existing?.approvedByEmail ?? null,
      publishedAt: existing?.publishedAt ?? null,
      socialPublishedAt: existing?.socialPublishedAt ?? null,
      viewCountTotal: existing?.viewCountTotal ?? 0,
    };

    const { article, shouldBroadcastSocial } = upsertArticle(payload);

    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: session.role,
      action:
        article.status === "published"
          ? "PUBLISHED_ARTICLE"
          : article.status === "pending_approval"
          ? "SUBMITTED_ARTICLE_FOR_APPROVAL"
          : "SAVED_ARTICLE_DRAFT",
      target: article.title,
    });

    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/news/${article.slug}`);

    return NextResponse.json({
      ok: true,
      article,
      shouldBroadcastSocial,
      articles: listAllArticles(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unable to save article.";
    const status = message.includes("already exists") ? 409 : 500;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}