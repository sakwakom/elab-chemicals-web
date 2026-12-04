import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

async function BlogArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const readableTitle = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <article className="mx-auto max-w-3xl px-6 py-12">
      <Link
        href="/blog"
        className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[var(--color-brand-blue)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Technical Notes
      </Link>
      <h1 className="mt-4 text-2xl font-extrabold text-[var(--color-text)] sm:text-4xl">
        {readableTitle}
      </h1>
      <p className="mt-4 text-base text-[var(--color-muted)]">
        This article slot is ready for your published Elab technical team content in Milestone 6.
      </p>
      <div className="mt-8 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
        <p className="text-sm font-bold text-[var(--color-brand-navy)]">
          Need plant-specific hygiene or water analysis support?
        </p>
        <Link
          href="/contact?topic=audit"
          className="mt-3 inline-flex min-h-[44px] items-center rounded-[6px] bg-[var(--color-primary)] px-4 text-sm font-semibold text-white"
        >
          Book an On-Site Audit
        </Link>
      </div>
    </article>
  );
}

export default function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-6 py-12 text-sm text-[var(--color-muted)]">
          Loading article...
        </div>
      }
    >
      <BlogArticleContent params={params} />
    </Suspense>
  );
}