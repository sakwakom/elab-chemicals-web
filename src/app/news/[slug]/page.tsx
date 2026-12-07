import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  MessageCircle,
  Package,
  User,
} from "lucide-react";
import { ArticleShareBar } from "@/components/news/ArticleShareBar";
import { ArticleViewBeacon } from "@/components/news/ArticleViewBeacon";
import {
  getArticleBySlug,
  getSiteConfig,
  listAdminProducts,
  listAllArticles,
} from "@/features/admin/auth-store";
import {
  getSidebarProductsForArticle,
  getSimilarArticles,
  isAllowedSocialEmbedUrl,
  type ArticleBlock,
  type EditorialArticle,
} from "@/features/admin/editorial";
import type { ProductFactSheet } from "@/features/catalog/schema";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatPublishedDate(iso: string | null): string {
  if (!iso) return "Technical Guide";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return iso;
  const month = MONTHS[Number(match[2]) - 1] ?? match[2];
  return `${Number(match[3])} ${month} ${match[1]}`;
}

function estimateReadMinutes(blocks: ArticleBlock[]): number {
  const words = blocks
    .filter((b): b is Extract<ArticleBlock, { type: "richtext" }> => b.type === "richtext")
    .reduce((sum, b) => {
      const text = `${b.heading ?? ""} ${b.body}`.trim();
      return sum + (text ? text.split(/\s+/).length : 0);
    }, 0);
  return Math.max(1, Math.ceil(words / 200));
}

function extractYouTubeEmbedUrl(rawUrl: string): string | null {
  if (!isAllowedSocialEmbedUrl(rawUrl)) return null;
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    let id = "";
    if (host === "youtu.be") {
      id = parsed.pathname.slice(1).split("/")[0] ?? "";
    } else if (host.includes("youtube.com")) {
      id = parsed.searchParams.get("v") ?? "";
      if (!id && parsed.pathname.startsWith("/embed/")) {
        id = parsed.pathname.split("/")[2] ?? "";
      }
    }
    return /^[a-zA-Z0-9_-]{6,20}$/.test(id)
      ? `https://www.youtube-nocookie.com/embed/${id}`
      : null;
  } catch {
    return null;
  }
}

export function generateStaticParams() {
  return listAllArticles()
    .filter((a) => a.status === "published")
    .map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article || article.status !== "published") {
    return { title: "Article Not Found | Elab Chemicals Ltd" };
  }

  const heroImg = article.heroImageUrl || "/images/elab-logo.jpg";
  return {
    title: `${article.title} | Elab Chemicals Ltd`,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      publishedTime: article.publishedAt ?? undefined,
      siteName: "Elab Chemicals Ltd",
      images: [{ url: heroImg, alt: article.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: [heroImg],
    },
  };
}

function ArticleBlockRenderer({
  block,
  productsBySlug,
}: {
  block: ArticleBlock;
  productsBySlug: Map<string, ProductFactSheet>;
}) {
  switch (block.type) {
    case "richtext":
      return (
        <section className="space-y-3">
          {block.heading && (
            <h2 className="text-xl font-bold text-[var(--color-brand-navy)]">
              {block.heading}
            </h2>
          )}
          {block.body
            .split(/\n{2,}/)
            .filter((p) => p.trim().length > 0)
            .map((paragraph, idx) => (
              <p key={idx} className="text-base leading-relaxed text-[var(--color-text)]">
                {paragraph}
              </p>
            ))}
        </section>
      );

    case "image":
      return (
        <figure className="overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={block.url}
            alt={block.caption || "Elab technical illustration"}
            loading="lazy"
            className="max-h-[420px] w-full object-cover"
          />
          {block.caption && (
            <figcaption className="px-4 py-2.5 text-xs text-[var(--color-muted)]">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );

    case "social": {
      if (!isAllowedSocialEmbedUrl(block.url)) return null;
      const ytEmbed =
        block.platform === "youtube" ? extractYouTubeEmbedUrl(block.url) : null;
      if (ytEmbed) {
        return (
          <div className="aspect-video overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-black">
            <iframe
              src={ytEmbed}
              title="Embedded technical video"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </div>
        );
      }
      return (
        <a
          href={block.url}
          target="_blank"
          rel="noopener noreferrer"
          data-hint="Open original social post"
          className="flex items-center justify-between gap-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm font-semibold text-[var(--color-brand-navy)] hover:border-[var(--color-brand-blue)]"
        >
          <span>View {block.platform.toUpperCase()} Technical Post</span>
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
      );
    }

    case "whatsapp": {
      const digits = block.phoneNumber.replace(/\D/g, "") || "254705789408";
      const waHref = `https://wa.me/${digits}?text=${encodeURIComponent(
        block.prefilledMessage
      )}`;
      return (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-emerald-200 bg-emerald-50 p-5">
          <div>
            <p className="text-xs font-bold tracking-wider text-[var(--color-eco)] uppercase">
              Direct Technical Consultation
            </p>
            <p className="mt-1 text-base font-bold text-[var(--color-text)]">
              {block.ctaLabel}
            </p>
          </div>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            data-hint="Chat with Elab technical team"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-[var(--color-eco)] px-5 text-sm font-bold text-white"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp Lab Team
          </a>
        </div>
      );
    }

    case "product": {
      const product = productsBySlug.get(block.productSlug);
      if (!product) return null;
      return (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[var(--color-brand-blue)]/30 bg-[var(--color-nav-active-bg)] p-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[var(--color-brand-navy)] px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                SKU {product.code}
              </span>
              <span className="text-xs font-semibold text-[var(--color-brand-blue)]">
                {product.categoryLabel}
              </span>
            </div>
            <h3 className="mt-1.5 text-lg font-extrabold text-[var(--color-text)]">
              {product.canonicalName}
            </h3>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              {product.shortSummary}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {product.packSizes.map((pack) => (
                <span
                  key={pack}
                  className="rounded border border-[var(--color-border)] bg-white px-2 py-0.5 font-mono text-xs"
                >
                  {pack}
                </span>
              ))}
            </div>
          </div>
          <Link
            href={`/products/${product.slug}`}
            data-hint="Inspect product specs and pack sizes"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] bg-[var(--color-brand-blue)] px-4 text-sm font-bold text-white hover:bg-[var(--color-primary)]"
          >
            Inspect Product
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      );
    }
  }
}

async function NewsArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article || article.status !== "published") {
    notFound();
  }

  const allProducts = listAdminProducts();
  const allArticles = listAllArticles();
  const siteConfig = getSiteConfig();
  const productsBySlug = new Map(allProducts.map((p) => [p.slug, p]));

  const categoryLabel =
    siteConfig.categories.find((c) => c.slug === article.categorySlug)?.name ??
    article.categorySlug;

  const sidebarProducts = getSidebarProductsForArticle(article, allProducts, 4);
  const similarArticles: EditorialArticle[] = getSimilarArticles(
    article,
    allArticles,
    3
  );

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://elabchemicals.com";
  const canonicalUrl = `${baseUrl}/news/${article.slug}`;
  const readMinutes = estimateReadMinutes(article.blocks);

  return (
    <div className="bg-[var(--color-surface)] pb-16">
      <ArticleViewBeacon articleId={article.id} />

      {/* Top Breadcrumb */}
      <div className="border-b border-[var(--color-border)] bg-white">
        <div className="mx-auto max-w-[1440px] px-6 py-3.5 text-xs text-[var(--color-muted)] lg:px-8">
          <Link href="/" data-hint="Return to Elab homepage" className="hover:underline">
            Home
          </Link>{" "}
          /{" "}
          <Link
            href="/blog"
            data-hint="View all technical articles"
            className="hover:underline"
          >
            Technical Guides
          </Link>{" "}
          /{" "}
          <Link
            href={`/products?category=${article.categorySlug}`}
            data-hint="Browse category products"
            className="hover:underline"
          >
            {categoryLabel}
          </Link>
        </div>
      </div>

      {/* Main 68% / 32% Split */}
      <div className="mx-auto mt-8 grid max-w-[1440px] gap-8 px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Main Column (~68% -> 8/12) */}
        <article className="space-y-6 lg:col-span-8">
          <header className="rounded-[12px] border border-[var(--color-border)] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-muted)]">
              <span className="rounded bg-[var(--color-nav-active-bg)] px-2.5 py-1 font-bold text-[var(--color-brand-navy)]">
                {categoryLabel}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {formatPublishedDate(article.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {readMinutes} min read
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-4xl">
              {article.title}
            </h1>
            <p className="mt-3 text-base text-[var(--color-muted)]">
              {article.excerpt}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-surface-alt)] pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--color-brand-navy)]">
                <User className="h-4 w-4 text-[var(--color-brand-blue)]" aria-hidden="true" />
                <span>{article.authorName} · Elab Technical Team</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {article.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded bg-[var(--color-surface-alt)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-muted)]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {article.heroImageUrl && (
              <div className="mt-6 overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={article.heroImageUrl}
                  alt={article.title}
                  className="max-h-[440px] w-full object-cover"
                />
              </div>
            )}
          </header>

          {/* Modular Body Blocks */}
          <div className="space-y-6 rounded-[12px] border border-[var(--color-border)] bg-white p-6 sm:p-8">
            {article.blocks.map((block) => (
              <ArticleBlockRenderer
                key={block.id}
                block={block}
                productsBySlug={productsBySlug}
              />
            ))}
          </div>

          {/* Social Share Bar */}
          <ArticleShareBar
            title={article.title}
            url={canonicalUrl}
            excerpt={article.excerpt}
          />

          {/* Conversion CTA Banner (#114B8A / #C81E1E) */}
          <section className="rounded-[12px] bg-[#114B8A] p-6 text-white sm:p-8">
            <h2 className="text-xl font-extrabold sm:text-2xl">
              Optimize Your Facility&apos;s Hygiene &amp; Dosing Program
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-blue-100">
              Pair Elab&apos;s industrial formulations with on-site titration validation
              and scheduled technical support from our Thika laboratory team.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/products"
                data-hint="Browse full chemical product catalogue"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-[#C81E1E] px-5 text-sm font-bold text-white transition-opacity hover:opacity-95"
              >
                Explore Product Catalogue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact?topic=audit"
                data-hint="Book a free on-site hygiene audit"
                className="inline-flex min-h-[44px] items-center rounded-[6px] border border-white px-5 text-sm font-bold text-white hover:bg-white/10"
              >
                Book a Free Site Audit
              </Link>
            </div>
          </section>
        </article>

        {/* Right Sticky Sidebar (~32% -> 4/12) */}
        <aside className="lg:col-span-4">
          <div className="space-y-4 rounded-[12px] border border-[var(--color-border)] bg-white p-5 lg:sticky lg:top-24">
            <div className="flex items-center gap-2 border-b border-[var(--color-surface-alt)] pb-3">
              <Package className="h-4 w-4 text-[var(--color-brand-blue)]" aria-hidden="true" />
              <h2 className="text-sm font-extrabold text-[var(--color-brand-navy)] uppercase">
                Matching Chemical Solutions
              </h2>
            </div>

            {sidebarProducts.length === 0 ? (
              <p className="text-xs text-[var(--color-muted)]">
                Explore our full range of industrial cleaning and water treatment products.
              </p>
            ) : (
              <ul className="space-y-3">
                {sidebarProducts.map((prod) => (
                  <li
                    key={prod.slug}
                    className="rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-[var(--color-brand-blue)]">
                        SKU {prod.code}
                      </span>
                      <span className="text-[11px] font-semibold text-[var(--color-muted)]">
                        {prod.categoryLabel}
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-[var(--color-text)]">
                      {prod.canonicalName}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-[var(--color-muted)]">
                      {prod.shortSummary}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {prod.packSizes.map((pack) => (
                        <span
                          key={pack}
                          className="rounded border border-[var(--color-border)] bg-white px-1.5 py-0.5 font-mono text-[10px]"
                        >
                          {pack}
                        </span>
                      ))}
                    </div>
                    <Link
                      href={`/products/${prod.slug}`}
                      data-hint="Inspect product specs and pricing"
                      className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[var(--color-primary)] hover:underline"
                    >
                      Inspect Product
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>

      {/* Bottom Full-Width Section: Similar Content (Max 3) */}
      {similarArticles.length > 0 && (
        <section className="mx-auto mt-12 max-w-[1440px] px-6 lg:px-8">
          <h2 className="text-xl font-extrabold text-[var(--color-text)]">
            Similar Content
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {similarArticles.map((sim) => (
              <article
                key={sim.id}
                className="flex flex-col justify-between rounded-[12px] border border-[var(--color-border)] bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-muted)]">
                    <span className="font-bold text-[var(--color-brand-blue)] uppercase">
                      {sim.categorySlug.replace(/-/g, " ")}
                    </span>
                    <span>{formatPublishedDate(sim.publishedAt)}</span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-[var(--color-text)]">
                    {sim.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-[var(--color-muted)]">
                    {sim.excerpt}
                  </p>
                </div>
                <Link
                  href={`/news/${sim.slug}`}
                  data-hint="Read related technical guide"
                  className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[var(--color-primary)] hover:underline"
                >
                  Read Article
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-6 py-12 text-sm text-[var(--color-muted)]">
          Loading technical guide...
        </div>
      }
    >
      <NewsArticleContent params={params} />
    </Suspense>
  );
}