import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ArrowRight, Calendar } from "lucide-react";
import { PageShellSkeleton } from "@/components/ui/Skeleton";
import { getSiteConfig, listAllArticles } from "@/features/admin/auth-store";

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

function formatDate(iso: string | null): string {
  if (!iso) return "Technical Guide";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return iso;
  const month = MONTHS[Number(match[2]) - 1] ?? match[2];
  return `${Number(match[3])} ${month} ${match[1]}`;
}

async function BlogIndexContent() {
  await connection();
  const cookieStore = await cookies();
  const blogEnabled = cookieStore.get("elab_blog_enabled")?.value !== "false";
  if (!blogEnabled) {
    notFound();
  }

  const siteConfig = getSiteConfig();
  const categoryNames = new Map(
    siteConfig.categories.map((c) => [c.slug, c.name])
  );

  const published = listAllArticles()
    .filter((a) => a.status === "published")
    .sort((a, b) => {
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "");
    });

  return (
    <div className="bg-(--color-surface) py-12">
      <div className="mx-auto max-w-360 px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-(--color-text) sm:text-4xl">
              Technical Notes &amp; Industry Updates
            </h1>
            <p className="mt-2 text-base text-(--color-muted)">
              Practical sanitation, CIP validation, and water treatment insights from our Thika lab.
            </p>
          </div>
          <Link
            href="/products"
            data-hint="Explore Elab chemical catalogue"
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-(--color-border) bg-white px-4 text-sm font-semibold text-(--color-brand-navy) hover:border-(--color-brand-blue)"
          >
            Explore Product Catalogue
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {published.length === 0 ? (
          <div className="mt-8 rounded-xl border border-(--color-border) bg-white p-8 text-sm text-(--color-muted)">
            No technical guides have been published yet.
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {published.map((post) => {
              const catName =
                categoryNames.get(post.categorySlug) ?? post.categorySlug;
              return (
                <article
                  key={post.id}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-(--color-border) bg-white"
                >
                  <div>
                    {post.heroImageUrl && (
                      <div className="relative h-44 w-full bg-(--color-surface-alt)">
                        <Image
                          src={post.heroImageUrl}
                          alt={post.title}
                          fill
                          unoptimized={post.heroImageUrl.startsWith("https://")}
                          sizes="(min-width: 768px) 33vw, 100vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-(--color-eco) uppercase">
                          {post.isFeatured ? `FEATURED · ${catName}` : catName}
                        </span>
                        <span className="inline-flex items-center gap-1 text-(--color-muted)">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatDate(post.publishedAt)}
                        </span>
                      </div>
                      <h2 className="mt-2.5 text-base font-bold text-(--color-text)">
                        {post.title}
                      </h2>
                      <p className="mt-2 text-sm text-(--color-muted)">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6">
                    <Link
                      href={`/news/${post.slug}`}
                      data-hint="Read full technical guide"
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-(--color-brand-blue) hover:text-(--color-primary)"
                    >
                      Read Guide
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function BlogIndexPage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <BlogIndexContent />
    </Suspense>
  );
}