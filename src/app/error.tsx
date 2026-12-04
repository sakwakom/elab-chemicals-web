"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-6 py-20 text-center">
      <span className="rounded-[6px] bg-red-100 px-3 py-1 font-mono text-xs font-bold text-[var(--color-primary)]">
        SYSTEM ERROR
      </span>
      <h1 className="mt-4 text-2xl font-extrabold text-[var(--color-text)] sm:text-4xl">
        Something went wrong on our end.
      </h1>
      <p className="mt-3 text-base text-[var(--color-muted)]">
        Something went wrong while loading this page. Refresh the page, or reach
        Elab Chemicals directly at{" "}
        <a
          href="mailto:info@elabchemicals.com"
          className="font-semibold text-[var(--color-brand-blue)] underline"
        >
          info@elabchemicals.com
        </a>
        .
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          data-hint="Reload this page and try again"
          className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[var(--color-primary)] px-5 text-sm font-semibold text-white"
        >
          Refresh Page
        </button>
        <Link
          href="/"
          data-hint="Return to Elab homepage"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[var(--color-border)] px-5 text-sm font-semibold text-[var(--color-text)]"
        >
          Back to Homepage
        </Link>
      </div>
    </div>
  );
}