import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { FactSheetActions } from "@/components/catalog/FactSheetActions";
import { FactSheetQuoteBox } from "@/components/catalog/FactSheetQuoteBox";
import { listAdminProducts, listAllArticles } from "@/features/admin/auth-store";
import { getRelatedArticlesForProduct } from "@/features/admin/editorial";
import { PRODUCTS } from "@/features/catalog/products-data";

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = listAdminProducts().find((p) => p.slug === slug);
  if (!product) {
    return { title: "Product Not Found | Elab Chemicals Ltd" };
  }
  const title = `${product.canonicalName} (${product.code}) | Elab Chemicals Ltd`;
  return {
    title,
    description: product.shortSummary,
    openGraph: {
      title,
      description: product.shortSummary,
      type: "article",
      siteName: "Elab Chemicals Ltd",
      images: [
        {
          url: `/api/og/product/${product.slug}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
  };
}

async function ProductFactSheetContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = listAdminProducts().find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const relatedArticles = getRelatedArticlesForProduct(
    product,
    listAllArticles(),
    3
  );

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.canonicalName,
    sku: product.code,
    category: product.categoryLabel,
    description: product.shortSummary,
    brand: {
      "@type": "Brand",
      name: "Elab Chemicals Ltd",
    },
  };

  return (
    <div className="bg-[var(--color-surface)] pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      {/* Top Breadcrumb + Sticky Jump Navigation */}
      <div className="border-b border-[var(--color-border)] bg-white">
        <div className="mx-auto max-w-[1440px] px-6 py-4 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-muted)]">
            <Link href="/" data-hint="Return to Elab homepage" className="hover:underline">
              Home
            </Link>{" "}
            /{" "}
            <Link
              href={`/products?category=${product.categoryId}`}
              data-hint="View products in this category"
              className="hover:underline"
            >
              {product.categoryLabel}
            </Link>{" "}
            /{" "}
            <span className="font-semibold text-[var(--color-text)]">
              {product.canonicalName}
            </span>
          </nav>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <div className="no-print flex flex-wrap gap-2 text-sm font-semibold">
              <a
                href="#overview"
                data-hint="Jump to product overview"
                className="rounded-[6px] bg-[var(--color-nav-active-bg)] px-3 py-1.5 text-[var(--color-nav-active-ink)]"
              >
                #overview
              </a>
              <a
                href="#applications"
                data-hint="Jump to applications and dosing"
                className="px-3 py-1.5 text-[var(--color-muted)] hover:text-[var(--color-text)]"
              >
                #applications
              </a>
              <a
                href="#compatibility"
                data-hint="Jump to surface compatibility"
                className="px-3 py-1.5 text-[var(--color-muted)] hover:text-[var(--color-text)]"
              >
                #compatibility
              </a>
              <a
                href="#pack-sizes"
                data-hint="Jump to pack sizes and quote"
                className="px-3 py-1.5 text-[var(--color-muted)] hover:text-[var(--color-text)]"
              >
                #pack-sizes
              </a>
              <a
                href="#safety"
                data-hint="Jump to safety and SDS"
                className="px-3 py-1.5 text-[var(--color-muted)] hover:text-[var(--color-text)]"
              >
                #safety
              </a>
            </div>

            <FactSheetActions
              productName={product.canonicalName}
              tdsPdfUrl={product.tdsPdfUrl}
            />
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="mx-auto mt-8 grid max-w-[1440px] gap-6 px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-6 lg:col-span-8">
          {/* Overview */}
          <section
            id="overview"
            className="rounded-[12px] border border-[var(--color-border)] bg-white p-6"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-[4px] bg-[var(--color-surface-alt)] px-2.5 py-1 font-mono text-xs font-bold text-[var(--color-brand-navy)]">
                CODE {product.code}
              </span>
              <span className="rounded-[4px] bg-[var(--color-nav-active-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--color-brand-blue)]">
                {product.applicationMode}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-[var(--color-text)] sm:text-4xl">
              {product.canonicalName}
            </h1>
            {product.searchAliases.length > 0 && (
              <p className="mt-1 text-sm text-[var(--color-muted)]">
                Catalogue / Drum Aliases: {product.searchAliases.join(", ")}
              </p>
            )}
            <p className="mt-1 text-sm font-semibold text-[var(--color-brand-navy)]">
              {product.activeChemistry}
            </p>
            <p className="mt-4 text-base text-[var(--color-text)]">
              {product.shortSummary}
            </p>

            <h2 className="mt-6 text-base font-bold text-[var(--color-text)]">
              Key Technical Benefits
            </h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {product.keyBenefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-start gap-2 rounded-[6px] bg-[var(--color-surface)] p-3 text-sm text-[var(--color-text)]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-eco)]"
                    aria-hidden="true"
                  />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            {product.productSpecs && (
              <div className="mt-6">
                <h2 className="text-base font-bold text-[var(--color-text)]">
                  Product Specification
                </h2>
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[420px] border-collapse text-left text-sm">
                    <tbody className="divide-y divide-[var(--color-surface-alt)] rounded-[6px] border border-[var(--color-border)]">
                      <tr>
                        <th className="bg-[var(--color-surface)] px-4 py-2.5 font-semibold text-[var(--color-brand-navy)]">
                          Appearance
                        </th>
                        <td className="px-4 py-2.5">{product.productSpecs.appearance}</td>
                      </tr>
                      <tr>
                        <th className="bg-[var(--color-surface)] px-4 py-2.5 font-semibold text-[var(--color-brand-navy)]">
                          Solubility
                        </th>
                        <td className="px-4 py-2.5">{product.productSpecs.solubility}</td>
                      </tr>
                      {product.productSpecs.density && (
                        <tr>
                          <th className="bg-[var(--color-surface)] px-4 py-2.5 font-semibold text-[var(--color-brand-navy)]">
                            Density
                          </th>
                          <td className="px-4 py-2.5 font-mono tabular-nums">
                            {product.productSpecs.density}
                          </td>
                        </tr>
                      )}
                      <tr>
                        <th className="bg-[var(--color-surface)] px-4 py-2.5 font-semibold text-[var(--color-brand-navy)]">
                          pH Value
                        </th>
                        <td className="px-4 py-2.5 font-mono tabular-nums">
                          {product.productSpecs.ph}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

          {/* Applications Responsive Table */}
          <section
            id="applications"
            className="rounded-[12px] border border-[var(--color-border)] bg-white p-6"
          >
            <h2 className="text-base font-bold text-[var(--color-text)]">
              Applications &amp; Target Soils
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-alt)] text-xs font-bold text-[var(--color-brand-navy)] uppercase">
                    <th className="px-4 py-3">Process / Sector</th>
                    <th className="px-4 py-3">Target Soil or Purpose</th>
                    <th className="px-4 py-3">Application Method</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-surface-alt)]">
                  {product.applications.map((app) => (
                    <tr key={app.area}>
                      <td className="px-4 py-3 font-semibold text-[var(--color-text)]">
                        {app.area}
                      </td>
                      <td className="px-4 py-3 text-[var(--color-muted)]">
                        {app.targetSoilOrPurpose}
                      </td>
                      <td className="px-4 py-3 text-[var(--color-text)]">
                        {app.method}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {product.verifiedDosingSpecs && product.verifiedDosingSpecs.length > 0 ? (
              <div className="mt-6">
                <h3 className="text-sm font-bold text-[var(--color-brand-navy)]">
                  Verified Dosing Parameters (TDS)
                </h3>
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full min-w-[460px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-bold uppercase">
                        <th className="px-4 py-2">Application</th>
                        <th className="px-4 py-2">Ratio / Dosage</th>
                        <th className="px-4 py-2">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-surface-alt)]">
                      {product.verifiedDosingSpecs.map((row) => (
                        <tr key={row.application}>
                          <td className="px-4 py-2 font-medium">{row.application}</td>
                          <td className="px-4 py-2 font-mono tabular-nums">
                            {row.ratioOrRange}
                          </td>
                          <td className="px-4 py-2 text-[var(--color-muted)]">
                            {row.notes ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-muted)]">
                <strong className="font-semibold text-[var(--color-text)]">
                  Dosing &amp; Dilution Note:
                </strong>{" "}
                {product.applicationMode === "Undiluted Application (Ready-to-Use)"
                  ? "Supplied ready-to-use for undiluted application as specified in the 2026 catalogue."
                  : "Optimal working ratios depend on your plant water hardness, soil load, and circuit temperature. Contact Elab technical engineers for an on-site titration sheet."}
              </div>
            )}
          </section>

          {/* Surface Compatibility Matrix */}
          <section
            id="compatibility"
            className="rounded-[12px] border border-[var(--color-border)] bg-white p-6"
          >
            <h2 className="text-base font-bold text-[var(--color-text)]">
              Surface &amp; Material Compatibility
            </h2>

            <div className="mt-4 flex flex-wrap gap-2">
              {product.safeSurfaces.map((surface) => (
                <span
                  key={surface}
                  className="inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--color-nav-active-bg)] px-3 py-2 text-sm font-semibold text-[var(--color-eco)]"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Safe: {surface}
                </span>
              ))}
            </div>

            {product.avoidSurfaces.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {product.avoidSurfaces.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--color-amber)] bg-[#fef3c7] px-3 py-2 text-sm font-semibold text-[var(--color-amber)]"
                  >
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    Caution / Avoid: {item}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* First Aid */}
          {product.firstAid && (
            <section className="rounded-[12px] border border-[var(--color-border)] bg-white p-6">
              <h2 className="text-base font-bold text-[var(--color-text)]">
                First Aid Measures
              </h2>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div>
                  <dt className="font-bold text-[var(--color-brand-navy)]">External</dt>
                  <dd className="text-[var(--color-muted)]">{product.firstAid.external}</dd>
                </div>
                <div>
                  <dt className="font-bold text-[var(--color-brand-navy)]">Eyes</dt>
                  <dd className="text-[var(--color-muted)]">{product.firstAid.eyes}</dd>
                </div>
                <div>
                  <dt className="font-bold text-[var(--color-brand-navy)]">Internal</dt>
                  <dd className="text-[var(--color-muted)]">{product.firstAid.internal}</dd>
                </div>
              </dl>
            </section>
          )}
        </div>

        {/* Right Sticky Action Card */}
        <aside className="space-y-6 lg:col-span-4">
          <FactSheetQuoteBox product={product} />

          <div
            id="safety"
            className="rounded-[12px] border border-[var(--color-amber)] bg-[#fef3c7] p-5"
          >
            <h2 className="text-sm font-bold text-[var(--color-amber)] uppercase">
              Safety, PPE &amp; SDS
            </h2>
            <p className="mt-2 text-sm text-[var(--color-text)]">
              {product.ppeSummary}
            </p>
            <p className="mt-2 text-xs text-[var(--color-muted)]">
              Storage: {product.storageNote}
            </p>

            {product.sdsUrl ? (
              <a
                href={product.sdsUrl}
                data-hint="Download official Safety Data Sheet PDF"
                className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--color-brand-navy)] px-4 text-sm font-semibold text-white"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Download Official SDS (PDF)
              </a>
            ) : (
              <Link
                href={`/contact?topic=sds&product=${product.slug}`}
                data-hint="Request latest SDS from Elab lab"
                className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--color-brand-navy)] px-4 text-sm font-semibold text-white"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Request Latest SDS from Lab
              </Link>
            )}
          </div>
        </aside>
      </div>

      {/* Bottom Section: Technical Guides & Related Articles */}
      {relatedArticles.length > 0 && (
        <section className="mx-auto mt-12 max-w-[1440px] px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen
                className="h-5 w-5 text-[var(--color-brand-blue)]"
                aria-hidden="true"
              />
              <h2 className="text-xl font-extrabold text-[var(--color-text)]">
                Technical Guides &amp; Related Articles
              </h2>
            </div>
            <Link
              href="/blog"
              data-hint="Browse all technical hygiene guides"
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[var(--color-brand-blue)] hover:underline"
            >
              All Technical Guides
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {relatedArticles.map((article) => (
              <article
                key={article.id}
                className="flex flex-col justify-between rounded-[12px] border border-[var(--color-border)] bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[var(--color-brand-blue)] uppercase">
                      {article.categorySlug.replace(/-/g, " ")}
                    </span>
                    {article.isFeatured && (
                      <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--color-eco)]">
                        FEATURED
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-base font-bold text-[var(--color-text)]">
                    {article.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-[var(--color-muted)]">
                    {article.excerpt}
                  </p>
                </div>
                <Link
                  href={`/news/${article.slug}`}
                  data-hint="Read related technical hygiene guide"
                  className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[var(--color-primary)] hover:underline"
                >
                  Read Guide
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

export default function ProductFactSheetPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-6 py-12 text-sm text-[var(--color-muted)]">
          Loading technical fact sheet...
        </div>
      }
    >
      <ProductFactSheetContent params={params} />
    </Suspense>
  );
}