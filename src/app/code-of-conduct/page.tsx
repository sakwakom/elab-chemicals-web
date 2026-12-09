import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { CodeOfConductReader } from "@/components/about/CodeOfConductReader";
import { PageShellSkeleton } from "@/components/ui/Skeleton";
import { getSiteConfig } from "@/features/admin/auth-store";

export const metadata: Metadata = {
  title: "Code of Conduct Policy (17 Principles) | Elab Chemicals Ltd",
  description:
    "Read and share Elab Chemicals Limited's official 17-Principle Code of Conduct Policy covering integrity, HSE, anti-corruption, confidentiality, and reporting.",
  openGraph: {
    title: "Elab Chemicals Ltd — Official Code of Conduct Policy",
    description:
      "Ethical governance, chemical safety, anti-corruption, and compliance standards across all 17 Elab principles.",
    type: "article",
    siteName: "Elab Chemicals Ltd",
    images: [
      {
        url: "/api/og/site?topic=conduct",
        width: 1200,
        height: 630,
        alt: "Code of Conduct Policy for Elab Chemicals Limited — Page 1",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Elab Chemicals Ltd — Official Code of Conduct Policy",
    description:
      "Read Elab Chemicals Limited's 17-Principle Code of Conduct Policy online.",
    images: ["/api/og/site?topic=conduct"],
  },
};

async function CodeOfConductPageContent() {
  await connection();
  const siteConfig = getSiteConfig();

  return (
    <div>
      <div className="border-b border-(--color-border) bg-(--color-surface)">
        <div className="mx-auto flex max-w-360 flex-wrap items-center justify-between gap-3 px-6 py-4 lg:px-8">
          <div>
            <p className="text-xs font-bold tracking-wider text-(--color-brand-blue) uppercase">
              GOVERNANCE &amp; COMPLIANCE
            </p>
            <h1 className="mt-1 text-2xl font-extrabold text-(--color-text) sm:text-3xl">
              Code of Conduct Policy — Elab Chemicals Limited
            </h1>
          </div>
          <Link
            href="/about"
            data-hint="Return to About Elab Chemicals page"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-(--color-border) bg-white px-4 text-sm font-semibold text-(--color-brand-navy) hover:border-(--color-brand-blue)"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to About Us
          </Link>
        </div>
      </div>

      <CodeOfConductReader
        pdfUrl={siteConfig.codeOfConductPdfUrl}
        primaryPhone={siteConfig.primaryPhone}
        primaryEmail={siteConfig.primaryEmail}
      />
    </div>
  );
}

export default function CodeOfConductPage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <CodeOfConductPageContent />
    </Suspense>
  );
}