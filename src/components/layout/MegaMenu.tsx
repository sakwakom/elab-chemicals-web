"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Cog,
  Droplets,
  Factory,
  FlaskConical,
  HeartPulse,
  ShieldCheck,
  Shirt,
  Sparkles,
  Tractor,
  Utensils,
  Waves,
} from "lucide-react";
import type {
  MegaMenuSpotlightRule,
  NavMenuItem,
  NavSubItem,
} from "@/features/admin/auth-store";
import type { EditorialArticle } from "@/features/admin/editorial";
import type { ProductFactSheet } from "@/features/catalog/schema";
import { MEGA_MENUS, type MegaMenuSpotlight, type NavIconName } from "./navigation-data";

interface ResolvedSpotlight extends MegaMenuSpotlight {
  imageUrl?: string;
  isCodeOfConduct?: boolean;
}

const CODE_OF_CONDUCT_PREVIEW_PAGES = [
  {
    page: 1,
    heading: "CODE OF CONDUCT POLICY",
    subheading: "FOR ELAB CHEMICALS LIMITED",
    body: "Email: info@elabchemicals.com · Version 1: 30th July 2022",
  },
  {
    page: 2,
    heading: "Table of Content",
    subheading: "Introduction, Guiding Principles & Principles 1–17",
    body: "Covers Honesty, HSE, Antitrust, Anti-Corruption, Conflicts of Interest, Confidentiality, Sanctions & Reporting.",
  },
  {
    page: 3,
    heading: "Introduction & Guiding Principles",
    subheading: "Responsibility & Accountability",
    body: "Each day we work to build a stronger Elab through honesty, safety, and strict legal compliance.",
  },
  {
    page: 4,
    heading: "Principles 1–5",
    subheading: "Integrity, Equal Opportunity, HSE & Anti-Corruption",
    body: "Zero tolerance for corruption; accident-free, environmentally safe workplace.",
  },
  {
    page: 5,
    heading: "Principles 6–10",
    subheading: "Financial Reporting, Gifts & Conflicts of Interest",
    body: "Prohibits soliciting advantages; nominal gifts below Ksh 5,000 rule; written conflict declarations.",
  },
  {
    page: 6,
    heading: "Principles 11–15",
    subheading: "Proprietary Info, Company Assets & Compliance",
    body: "Safeguarding formulations, personal data privacy, and signed Principle declarations.",
  },
  {
    page: 7,
    heading: "Principles 16–17",
    subheading: "Sanctions & Protected Reporting",
    body: "Confidential reporting mechanisms with strict non-retaliation protection.",
  },
];

function MenuItemIcon({ name, active }: { name?: string; active: boolean }) {
  const className = `h-4.5 w-4.5 shrink-0 ${
    active ? "text-(--color-brand-navy)" : "text-(--color-brand-blue)"
  }`;

  switch (name as NavIconName) {
    case "droplets":
      return <Droplets className={className} aria-hidden="true" />;
    case "utensils":
      return <Utensils className={className} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={className} aria-hidden="true" />;
    case "shirt":
      return <Shirt className={className} aria-hidden="true" />;
    case "shieldCheck":
      return <ShieldCheck className={className} aria-hidden="true" />;
    case "waves":
      return <Waves className={className} aria-hidden="true" />;
    case "cog":
      return <Cog className={className} aria-hidden="true" />;
    case "drill":
      return <ArrowDownToLine className={className} aria-hidden="true" />;
    case "clipboardCheck":
      return <ClipboardCheck className={className} aria-hidden="true" />;
    case "factory":
      return <Factory className={className} aria-hidden="true" />;
    case "building2":
      return <Building2 className={className} aria-hidden="true" />;
    case "heartPulse":
      return <HeartPulse className={className} aria-hidden="true" />;
    case "tractor":
      return <Tractor className={className} aria-hidden="true" />;
    default:
      return <FlaskConical className={className} aria-hidden="true" />;
  }
}

function resolveSpotlight(params: {
  subItem: NavSubItem;
  fallback?: MegaMenuSpotlight;
  menuSpotlights?: MegaMenuSpotlightRule[];
  products?: ProductFactSheet[];
  publishedArticles?: EditorialArticle[];
}): ResolvedSpotlight {
  const isCodeOfConduct =
    params.subItem.id === "code-of-conduct" ||
    params.subItem.href.includes("code-of-conduct");

  const rule = params.menuSpotlights?.find(
    (m) => m.categorySlug === params.subItem.id
  );
  if (rule) {
    if (rule.type === "product") {
      const prod = params.products?.find((p) => p.slug === rule.targetSlug);
      if (prod) {
        return {
          type: "product",
          badge: "FEATURED PRODUCT",
          title: prod.canonicalName,
          codeOrMeta: prod.code,
          summary: prod.shortSummary,
          pills: prod.packSizes.slice(0, 3),
          href: `/products/${prod.slug}`,
          imageUrl: prod.imageUrls?.[0],
          isCodeOfConduct,
        };
      }
    } else if (rule.type === "article") {
      const art = params.publishedArticles?.find((a) => a.slug === rule.targetSlug);
      if (art) {
        return {
          type: "article",
          badge: "TECHNICAL GUIDE",
          title: art.title,
          codeOrMeta: "GUIDE",
          summary: art.excerpt,
          pills: art.tags.slice(0, 2).map((t) => `#${t}`),
          href: `/news/${art.slug}`,
          imageUrl: art.heroImageUrl,
          isCodeOfConduct,
        };
      }
    }
  }

  const matchingProd =
    params.products?.find(
      (p) => p.categoryId === params.subItem.id && p.featuredForMenu
    ) ?? params.products?.find((p) => p.categoryId === params.subItem.id);

  if (params.fallback) {
    const cleanHref =
      params.fallback.type === "article" && params.fallback.href.startsWith("/blog/")
        ? params.fallback.href.replace(/^\/blog\//, "/news/")
        : params.fallback.href;
    const prodImg =
      params.fallback.type === "product"
        ? params.products?.find((p) => `/products/${p.slug}` === cleanHref)?.imageUrls?.[0]
        : undefined;
    return {
      ...params.fallback,
      href: cleanHref,
      imageUrl: prodImg,
      isCodeOfConduct,
    };
  }

  if (matchingProd) {
    return {
      type: "product",
      badge: "FEATURED PRODUCT",
      title: matchingProd.canonicalName,
      codeOrMeta: matchingProd.code,
      summary: matchingProd.shortSummary,
      pills: matchingProd.packSizes.slice(0, 3),
      href: `/products/${matchingProd.slug}`,
      imageUrl: matchingProd.imageUrls?.[0],
      isCodeOfConduct,
    };
  }

  return {
    type: "article",
    badge: isCodeOfConduct ? "POLICY PDF" : "ELAB SOLUTIONS",
    title: params.subItem.label,
    codeOrMeta: isCodeOfConduct ? "7 PAGES" : "INFO",
    summary:
      params.subItem.description ||
      "Explore Elab Chemicals formulations and hygiene programs.",
    pills: isCodeOfConduct ? ["17 Principles", "Read-Only"] : ["3Es", "Kenya"],
    href: params.subItem.href,
    isCodeOfConduct,
  };
}

interface MegaMenuProps {
  menuItem: NavMenuItem;
  menuSpotlights?: MegaMenuSpotlightRule[];
  products?: ProductFactSheet[];
  publishedArticles?: EditorialArticle[];
  codeOfConductPdfUrl?: string | null;
  onNavigate: () => void;
  onMouseEnterPanel: () => void;
  onMouseLeavePanel: () => void;
}

export function MegaMenu({
  menuItem,
  menuSpotlights,
  products,
  publishedArticles,
  codeOfConductPdfUrl,
  onNavigate,
  onMouseEnterPanel,
  onMouseLeavePanel,
}: MegaMenuProps) {
  const staticLookup = useMemo(() => {
    const map = new Map<string, MegaMenuSpotlight>();
    for (const g of MEGA_MENUS.solutions.groups) {
      for (const item of g.items) map.set(item.id, item.preview);
    }
    return map;
  }, []);

  const groups = useMemo(() => {
    const items = menuItem.subItems ?? [];
    const grouped = new Map<string, Array<{ item: NavSubItem; preview: ResolvedSpotlight }>>();
    for (const item of items) {
      const heading = item.group?.trim() || "MENU LINKS";
      const list = grouped.get(heading) ?? [];
      list.push({
        item,
        preview: resolveSpotlight({
          subItem: item,
          fallback: staticLookup.get(item.id),
          menuSpotlights,
          products,
          publishedArticles,
        }),
      });
      grouped.set(heading, list);
    }
    return Array.from(grouped.entries()).map(([heading, entries]) => ({
      heading,
      entries,
    }));
  }, [menuItem.subItems, menuSpotlights, products, publishedArticles, staticLookup]);

  const flatEntries = groups.flatMap((g) => g.entries);
  const defaultEntry =
    flatEntries.find((e) => e.item.id === "cip-sip-sanitizers") ?? flatEntries[0];

  const [activeId, setActiveId] = useState<string>(defaultEntry?.item.id ?? "");
  const [pdfPage, setPdfPage] = useState(1);

  const currentEntry =
    flatEntries.find((e) => e.item.id === activeId) ?? defaultEntry;
  const pageData =
    CODE_OF_CONDUCT_PREVIEW_PAGES[pdfPage - 1] ?? CODE_OF_CONDUCT_PREVIEW_PAGES[0];

  return (
    <div
      id={`mega-menu-${menuItem.id}`}
      onMouseEnter={onMouseEnterPanel}
      onMouseLeave={onMouseLeavePanel}
      className="absolute inset-x-0 top-full z-50 border-b border-(--color-border) bg-(--color-bg)"
      style={{ boxShadow: "var(--shadow-lg)" }}
    >
      <div className="mx-auto grid max-w-360 grid-cols-12 gap-8 px-6 py-8">
        {/* Menu Link Columns + Sub-Sub-Menus (Expanded cleanly without redundant left box) */}
        <div
          className={`col-span-8 grid gap-8 ${
            groups.length > 1 ? "grid-cols-2" : "grid-cols-1"
          }`}
        >
          {groups.map((group) => (
            <div key={group.heading}>
              <p className="mb-3 px-2 text-xs font-bold tracking-wider text-(--color-muted) uppercase">
                {group.heading}
              </p>
              <ul className="space-y-1.5">
                {group.entries.map(({ item }) => {
                  const isActive = currentEntry?.item.id === item.id;
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        data-hint="Preview featured solution for this division"
                        onMouseEnter={() => {
                          setActiveId(item.id);
                          setPdfPage(1);
                        }}
                        onFocus={() => {
                          setActiveId(item.id);
                          setPdfPage(1);
                        }}
                        onClick={onNavigate}
                        className={`flex min-h-12 items-start gap-3 rounded-md border px-3 py-2 transition-colors ${
                          isActive
                            ? "border-(--color-brand-blue) bg-(--color-nav-active-bg)"
                            : "border-transparent hover:bg-(--color-surface)"
                        }`}
                      >
                        <span className="mt-0.5">
                          <MenuItemIcon name={item.icon} active={isActive} />
                        </span>
                        <span className="min-w-0">
                          <span
                            className={`block text-sm font-semibold ${
                              isActive
                                ? "text-(--color-nav-active-ink)"
                                : "text-(--color-text)"
                            }`}
                          >
                            {item.label}
                          </span>
                          {item.description && (
                            <span className="block truncate text-xs text-(--color-muted)">
                              {item.description}
                            </span>
                          )}
                        </span>
                      </Link>

                      {item.children && item.children.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5 pl-9">
                          {item.children.map((sub) => (
                            <Link
                              key={sub.id}
                              href={sub.href}
                              onClick={onNavigate}
                              className="rounded border border-(--color-border) bg-(--color-surface) px-2.5 py-0.5 text-[11px] font-medium text-(--color-brand-navy) hover:border-(--color-brand-blue) hover:bg-(--color-nav-active-bg)"
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Right Dynamic Spotlight (Product Photo or Code of Conduct PDF Page 1 + Next/Prev) */}
        {currentEntry && (
          <div className="col-span-4 flex flex-col justify-between rounded-xl border border-(--color-border) bg-(--color-surface) p-5">
            {currentEntry.preview.isCodeOfConduct ? (
              <div>
                <div className="overflow-hidden rounded-lg border border-(--color-border) bg-white shadow-xs">
                  {codeOfConductPdfUrl ? (
                    <div className="h-48 w-full bg-white">
                      <iframe
                        key={pdfPage}
                        src={`${codeOfConductPdfUrl}#page=${pdfPage}&toolbar=0&navpanes=0&scrollbar=0`}
                        title={`Code of Conduct PDF Page ${pdfPage}`}
                        className="pointer-events-none h-full w-full border-0"
                      />
                    </div>
                  ) : (
                    <div className="flex h-48 flex-col justify-between p-4">
                      <div className="flex items-center justify-between border-b border-(--color-brand-blue)/40 pb-2">
                        <span className="font-mono text-[10px] font-extrabold text-(--color-brand-navy)">
                          ELAB CHEMICALS LTD
                        </span>
                        <span className="rounded bg-(--color-nav-active-bg) px-1.5 py-0.5 font-mono text-[10px] font-bold text-(--color-brand-blue)">
                          pg. {pageData.page}
                        </span>
                      </div>
                      <div className="my-auto text-center">
                        <p className="text-xs font-extrabold tracking-wide text-(--color-brand-blue) uppercase">
                          {pageData.heading}
                        </p>
                        <p className="mt-1 text-[11px] font-bold text-(--color-text)">
                          {pageData.subheading}
                        </p>
                        <p className="mt-2 line-clamp-3 text-[11px] text-(--color-muted)">
                          {pageData.body}
                        </p>
                      </div>
                      <p className="text-center font-mono text-[10px] text-(--color-muted)">
                        info@elabchemicals.com
                      </p>
                    </div>
                  )}

                  {/* Page 1 / Next Controls */}
                  <div className="flex items-center justify-between border-t border-(--color-border) bg-(--color-surface) px-3 py-1.5">
                    <button
                      type="button"
                      onClick={() => setPdfPage((p) => (p <= 1 ? 7 : p - 1))}
                      data-hint="Previous policy page"
                      className="inline-flex items-center gap-0.5 rounded px-2 py-1 text-[11px] font-semibold text-(--color-brand-navy) hover:bg-white"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Prev
                    </button>
                    <span className="font-mono text-[11px] font-bold text-(--color-muted)">
                      Page {pdfPage} / 7
                    </span>
                    <button
                      type="button"
                      onClick={() => setPdfPage((p) => (p >= 7 ? 1 : p + 1))}
                      data-hint="Next policy page"
                      className="inline-flex items-center gap-0.5 rounded px-2 py-1 text-[11px] font-semibold text-(--color-brand-navy) hover:bg-white"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-(--color-text)">
                    Code of Conduct Policy
                  </h3>
                  <span className="rounded-sm bg-(--color-surface-alt) px-2 py-0.5 font-mono text-xs font-semibold text-(--color-brand-navy)">
                    17 PRINCIPLES
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-(--color-muted)">
                  Preview pages above or open the full interactive Code of Conduct
                  and read-only PDF policy.
                </p>
              </div>
            ) : (
              <div>
                <div className="relative flex h-40 flex-col items-center justify-center overflow-hidden rounded-md bg-(--color-nav-active-bg)">
                  {currentEntry.preview.imageUrl ? (
                    <Image
                      src={currentEntry.preview.imageUrl}
                      alt={currentEntry.preview.title}
                      fill
                      unoptimized={currentEntry.preview.imageUrl.startsWith("https://")}
                      sizes="340px"
                      className="object-cover"
                    />
                  ) : currentEntry.preview.type === "article" ? (
                    <span className="rounded bg-(--color-eco) px-3 py-1 text-xs font-bold text-white">
                      {currentEntry.preview.badge}
                    </span>
                  ) : (
                    <div className="flex h-24 w-20 flex-col items-center justify-center rounded-lg border-2 border-(--color-brand-navy) bg-white shadow-sm">
                      <div className="w-full bg-(--color-brand-blue) px-1 py-1.5 text-center text-[10px] font-extrabold text-white">
                        {currentEntry.preview.title.toUpperCase()}
                      </div>
                      <span className="mt-1.5 font-mono text-[10px] font-semibold text-(--color-brand-navy)">
                        {currentEntry.preview.codeOrMeta}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-(--color-text)">
                    {currentEntry.preview.title}
                  </h3>
                  <span className="rounded-sm bg-(--color-surface-alt) px-2 py-0.5 font-mono text-xs font-semibold text-(--color-brand-navy)">
                    {currentEntry.preview.codeOrMeta}
                  </span>
                </div>
                <p className="mt-2 line-clamp-3 text-sm text-(--color-muted)">
                  {currentEntry.preview.summary}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {currentEntry.preview.pills.map((pill) => (
                    <span
                      key={pill}
                      className="rounded-sm border border-(--color-border) bg-white px-2 py-0.5 font-mono text-xs tabular-nums text-(--color-text)"
                    >
                      {pill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <Link
              href={
                currentEntry.preview.isCodeOfConduct
                  ? "/about#code-of-conduct"
                  : currentEntry.preview.href
              }
              onClick={onNavigate}
              data-hint={
                currentEntry.preview.isCodeOfConduct
                  ? "Open full Code of Conduct reader"
                  : currentEntry.preview.type === "article"
                  ? "Read featured technical guide"
                  : "Open product specs and pricing"
              }
              className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-(--color-brand-blue) px-4 text-sm font-semibold text-white transition-colors hover:bg-(--color-primary)"
            >
              {currentEntry.preview.isCodeOfConduct
                ? "Read Code of Conduct"
                : currentEntry.preview.type === "article"
                ? "Read Article"
                : "Get It Today"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}