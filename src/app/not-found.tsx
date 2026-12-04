import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-6 py-20 text-center">
      <span className="rounded-[6px] bg-[var(--color-nav-active-bg)] px-3 py-1 font-mono text-xs font-bold text-[var(--color-brand-navy)]">
        404 · PAGE NOT FOUND
      </span>
      <h1 className="mt-4 text-2xl font-extrabold text-[var(--color-text)] sm:text-4xl">
        We couldn&apos;t find that page.
      </h1>
      <p className="mt-3 text-base text-[var(--color-muted)]">
        Explore our Hygiene &amp; Sanitation Categories or search by product name in
        our 2026 catalogue.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/products"
          className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[var(--color-primary)] px-5 text-sm font-semibold text-white"
        >
          Browse 2026 Catalogue
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[var(--color-border)] px-5 text-sm font-semibold text-[var(--color-text)]"
        >
          Back to Homepage
        </Link>
      </div>
    </div>
  );
}