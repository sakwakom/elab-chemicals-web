"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronDown, ChevronRight, FileText, X } from "lucide-react";
import type { DynamicPage, DynamicPageBlock } from "@/features/admin/pages";
import type { ProductFactSheet } from "@/features/catalog/schema";

function FaqAccordionBlock({
  block,
}: {
  block: Extract<DynamicPageBlock, { type: "faq-list" }>;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-360 px-6 py-10 lg:px-8">
      {block.heading && (
        <h2 className="text-2xl font-bold text-(--color-text)">{block.heading}</h2>
      )}
      <div className="mt-5 divide-y divide-(--color-border) overflow-hidden rounded-xl border border-(--color-border) bg-white">
        {block.items.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              onMouseEnter={() => setOpenIdx(idx)}
              className={isOpen ? "bg-(--color-nav-active-bg)/45" : "bg-white"}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-3.5 text-left"
              >
                <span className="text-base font-bold text-(--color-text)">
                  {item.question}
                </span>
                {isOpen ? (
                  <ChevronDown className="h-4 w-4 shrink-0 text-(--color-brand-blue)" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-(--color-muted)" />
                )}
              </button>
              {isOpen && (
                <div className="px-5 pb-5 text-sm leading-relaxed text-(--color-muted)">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function PdfViewerBlock({
  block,
}: {
  block: Extract<DynamicPageBlock, { type: "pdf-viewer" }>;
}) {
  const [open, setOpen] = useState(false);
  if (!block.pdfUrl) return null;

  return (
    <section className="mx-auto max-w-360 px-6 py-8 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-(--color-brand-blue)/40 bg-(--color-surface) p-5">
        <div>
          <p className="text-xs font-bold tracking-wider text-(--color-brand-navy) uppercase">
            OFFICIAL DOCUMENT
          </p>
          <p className="mt-1 text-base font-bold text-(--color-text)">
            {block.heading || "Policy / Technical Document"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-md bg-(--color-brand-navy) px-4 text-sm font-bold text-white"
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          Open Document
        </button>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0f3d68]/65 p-4"
        >
          <div
            onContextMenu={(e) => e.preventDefault()}
            className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-(--color-border) px-5 py-3">
              <p className="text-base font-bold text-(--color-brand-navy)">
                {block.heading}
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close document"
                className="flex h-10 w-10 items-center justify-center rounded-md border border-(--color-border)"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <iframe
              src={
                block.viewOnly
                  ? `${block.pdfUrl}#toolbar=0&navpanes=0&scrollbar=1`
                  : block.pdfUrl
              }
              title={block.heading}
              className="flex-1 w-full bg-(--color-surface)"
            />
          </div>
        </div>
      )}
    </section>
  );
}

export function DynamicPageRenderer({
  page,
  products,
}: {
  page: DynamicPage;
  products: ProductFactSheet[];
}) {
  const productsBySlug = new Map(products.map((p) => [p.slug, p]));

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-(--color-brand-navy) text-white">
        {page.heroImageUrl && (
          <Image
            src={page.heroImageUrl}
            alt={page.heroTitle}
            fill
            unoptimized={page.heroImageUrl.startsWith("https://")}
            sizes="100vw"
            className="object-cover opacity-20"
          />
        )}
        <div className="relative z-10 mx-auto max-w-360 px-6 py-12 lg:px-8 lg:py-16">
          {page.heroBadge && (
            <span className="inline-block rounded-md bg-(--color-eco) px-3 py-1 text-xs font-bold tracking-wider text-white uppercase">
              {page.heroBadge}
            </span>
          )}
          <h1 className="mt-3 max-w-3xl text-2xl font-extrabold sm:text-4xl">
            {page.heroTitle}
          </h1>
          {page.heroSubtitle && (
            <p className="mt-3 max-w-2xl text-base text-[#e6f0fa]">
              {page.heroSubtitle}
            </p>
          )}
        </div>
      </section>

      {/* Modular Template Blocks */}
      {page.blocks.map((block) => {
        switch (block.type) {
          case "richtext":
            return (
              <section key={block.id} className="mx-auto max-w-360 px-6 py-10 lg:px-8">
                {block.heading && (
                  <h2 className="text-2xl font-bold text-(--color-text)">
                    {block.heading}
                  </h2>
                )}
                <div className="mt-3 max-w-4xl space-y-3 text-base leading-relaxed text-(--color-muted)">
                  {block.body
                    .split(/\n{2,}/)
                    .filter(Boolean)
                    .map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                </div>
              </section>
            );

          case "split-media": {
            const imgLeft = block.imagePosition === "left";
            return (
              <section
                key={block.id}
                className="mx-auto grid max-w-360 items-center gap-8 px-6 py-12 lg:grid-cols-12 lg:px-8"
              >
                <div className={imgLeft ? "lg:col-span-5 lg:order-1" : "lg:col-span-5 lg:order-2"}>
                  {block.imageUrl ? (
                    <div className="relative h-64 overflow-hidden rounded-xl border border-(--color-border) bg-(--color-surface-alt)">
                      <Image
                        src={block.imageUrl}
                        alt={block.imageAlt || block.heading}
                        fill
                        unoptimized={block.imageUrl.startsWith("https://")}
                        sizes="(min-width: 1024px) 40vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-64 items-center justify-center rounded-xl border border-(--color-border) bg-(--color-surface-alt) p-6 text-sm font-semibold text-(--color-brand-navy)">
                      {block.eyebrow || page.title}
                    </div>
                  )}
                </div>
                <div className={imgLeft ? "lg:col-span-7 lg:order-2" : "lg:col-span-7 lg:order-1"}>
                  {block.eyebrow && (
                    <p className="text-xs font-bold tracking-wider text-(--color-brand-blue) uppercase">
                      {block.eyebrow}
                    </p>
                  )}
                  <h2 className="mt-2 text-2xl font-bold text-(--color-text)">
                    {block.heading}
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-(--color-muted)">
                    {block.body}
                  </p>
                </div>
              </section>
            );
          }

          case "features-grid":
            return (
              <section key={block.id} className="bg-(--color-surface) py-12">
                <div className="mx-auto max-w-360 px-6 lg:px-8">
                  {block.heading && (
                    <h2 className="text-2xl font-bold text-(--color-text)">
                      {block.heading}
                    </h2>
                  )}
                  <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {block.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-(--color-border) bg-white p-5"
                      >
                        {item.badge && (
                          <span className="inline-block rounded bg-(--color-nav-active-bg) px-2 py-0.5 font-mono text-xs font-bold text-(--color-brand-navy)">
                            {item.badge}
                          </span>
                        )}
                        <h3 className="mt-2 text-base font-bold text-(--color-text)">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-(--color-muted)">
                          {item.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );

          case "faq-list":
            return <FaqAccordionBlock key={block.id} block={block} />;

          case "product-showcase": {
            const matched = block.productSlugs
              .map((s) => productsBySlug.get(s))
              .filter((p): p is ProductFactSheet => Boolean(p));
            if (matched.length === 0) return null;
            return (
              <section key={block.id} className="mx-auto max-w-360 px-6 py-12 lg:px-8">
                {block.heading && (
                  <h2 className="text-2xl font-bold text-(--color-text)">
                    {block.heading}
                  </h2>
                )}
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {matched.map((prod) => (
                    <article
                      key={prod.slug}
                      className="flex flex-col justify-between rounded-xl border border-(--color-border) bg-white p-5"
                    >
                      <div>
                        <span className="font-mono text-xs font-bold text-(--color-brand-blue)">
                          SKU {prod.code} · {prod.categoryLabel}
                        </span>
                        <h3 className="mt-2 text-base font-bold text-(--color-text)">
                          {prod.canonicalName}
                        </h3>
                        <p className="mt-1.5 text-sm text-(--color-muted)">
                          {prod.shortSummary}
                        </p>
                      </div>
                      <Link
                        href={`/products/${prod.slug}`}
                        className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-(--color-primary) hover:underline"
                      >
                        View Fact Sheet
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </article>
                  ))}
                </div>
              </section>
            );
          }

          case "cta-banner": {
            const bgClass =
              block.tone === "navy"
                ? "bg-(--color-brand-navy)"
                : block.tone === "crimson"
                ? "bg-(--color-primary)"
                : "bg-(--color-eco)";
            return (
              <section key={block.id} className={`${bgClass} text-white`}>
                <div className="mx-auto flex max-w-360 flex-wrap items-center justify-between gap-4 px-6 py-10 lg:px-8">
                  <div>
                    <h2 className="text-2xl font-bold">{block.heading}</h2>
                    {block.subtitle && (
                      <p className="mt-1 text-sm text-[#e6f0fa]">{block.subtitle}</p>
                    )}
                  </div>
                  <Link
                    href={block.buttonHref}
                    className="inline-flex min-h-12 items-center gap-2 rounded-md bg-white px-6 text-sm font-bold text-(--color-brand-navy)"
                  >
                    {block.buttonLabel}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </section>
            );
          }

          case "pdf-viewer":
            return <PdfViewerBlock key={block.id} block={block} />;
        }
      })}
    </div>
  );
}