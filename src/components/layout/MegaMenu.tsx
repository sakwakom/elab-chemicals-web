"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowRight,
  Building2,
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
import type { MegaMenuSpotlightRule } from "@/features/admin/auth-store";
import type { EditorialArticle } from "@/features/admin/editorial";
import type { ProductFactSheet } from "@/features/catalog/schema";
import type { UnifiedCategory } from "@/features/catalog/taxonomy";
import {
  MEGA_MENUS,
  type MegaMenuKey,
  type MegaMenuLinkItem,
  type MegaMenuSpotlight,
  type NavIconName,
} from "./navigation-data";

const SLUG_ICON_MAP: Record<string, NavIconName> = {
  "personal-hygiene": "droplets",
  warewashing: "utensils",
  housekeeping: "sparkles",
  "commercial-laundry": "shirt",
  "cip-sip-sanitizers": "shieldCheck",
  "foam-cleaning-cop": "waves",
  "conveyor-lubricants": "cog",
  "process-water-treatment": "flaskConical",
  "drilling-additives": "drill",
  "on-site-consultancy": "clipboardCheck",
};

function MenuItemIcon({ name, active }: { name: NavIconName; active: boolean }) {
  const className = `h-4.5 w-4.5 shrink-0 ${
    active ? "text-(--color-brand-navy)" : "text-(--color-brand-blue)"
  }`;

  switch (name) {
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
    case "flaskConical":
      return <FlaskConical className={className} aria-hidden="true" />;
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
  }
}

function resolveSpotlight(params: {
  categorySlug: string;
  fallback: MegaMenuSpotlight;
  menuSpotlights?: MegaMenuSpotlightRule[];
  products?: ProductFactSheet[];
  publishedArticles?: EditorialArticle[];
}): MegaMenuSpotlight {
  const rule = params.menuSpotlights?.find(
    (m) => m.categorySlug === params.categorySlug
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
        };
      }
    }
  }

  // Fallback: normalize legacy /blog/ article links to /news/
  if (params.fallback.type === "article" && params.fallback.href.startsWith("/blog/")) {
    return {
      ...params.fallback,
      href: params.fallback.href.replace(/^\/blog\//, "/news/"),
    };
  }
  return params.fallback;
}

interface MegaMenuProps {
  menuKey: MegaMenuKey;
  categories?: UnifiedCategory[];
  menuSpotlights?: MegaMenuSpotlightRule[];
  products?: ProductFactSheet[];
  publishedArticles?: EditorialArticle[];
  onNavigate: () => void;
  onMouseEnterPanel: () => void;
  onMouseLeavePanel: () => void;
}

export function MegaMenu({
  menuKey,
  categories,
  menuSpotlights,
  products,
  publishedArticles,
  onNavigate,
  onMouseEnterPanel,
  onMouseLeavePanel,
}: MegaMenuProps) {
  const baseConfig = MEGA_MENUS[menuKey];

  const groups = useMemo(() => {
    const staticItems = new Map(
      baseConfig.groups.flatMap((g) => g.items).map((item) => [item.id, item])
    );

    if (menuKey === "solutions" && categories && categories.length > 0) {
      const toLinkItem = (cat: UnifiedCategory): MegaMenuLinkItem => {
        const staticMatch = staticItems.get(cat.slug);
        const fallbackPreview: MegaMenuSpotlight = staticMatch?.preview ?? {
          type: "product",
          badge: "FEATURED PRODUCT",
          title: products?.[0]?.canonicalName ?? cat.name,
          codeOrMeta: products?.[0]?.code ?? "ELAB",
          summary: products?.[0]?.shortSummary ?? cat.description,
          pills: products?.[0]?.packSizes.slice(0, 3) ?? ["5Ltrs", "20Ltrs"],
          href: products?.[0]
            ? `/products/${products[0].slug}`
            : `/products?category=${cat.slug}`,
        };

        return {
          id: cat.slug,
          label: cat.name,
          description: cat.description,
          href:
            cat.slug === "on-site-consultancy"
              ? "/contact?topic=audit"
              : `/products?category=${cat.slug}`,
          icon: SLUG_ICON_MAP[cat.slug] ?? "flaskConical",
          preview: resolveSpotlight({
            categorySlug: cat.slug,
            fallback: fallbackPreview,
            menuSpotlights,
            products,
            publishedArticles,
          }),
        };
      };

      const hygieneItems = categories
        .filter((c) => c.group === "HYGIENE & KITCHEN")
        .map(toLinkItem);
      const industrialItems = categories
        .filter((c) => c.group === "INDUSTRIAL & SPECIALTY")
        .map(toLinkItem);

      return [
        { heading: "HYGIENE & KITCHEN", items: hygieneItems },
        { heading: "INDUSTRIAL & SPECIALTY", items: industrialItems },
      ].filter((g) => g.items.length > 0);
    }

    return baseConfig.groups.map((group) => ({
      ...group,
      items: group.items.map((item) => ({
        ...item,
        preview: resolveSpotlight({
          categorySlug: item.id,
          fallback: item.preview,
          menuSpotlights,
          products,
          publishedArticles,
        }),
      })),
    }));
  }, [
    baseConfig.groups,
    categories,
    menuKey,
    menuSpotlights,
    products,
    publishedArticles,
  ]);

  const allItems = groups.flatMap((g) => g.items);
  const defaultItem =
    allItems.find((item) => item.id === "cip-sip-sanitizers") ?? allItems[0];

  const [activeItem, setActiveItem] = useState<MegaMenuLinkItem>(defaultItem);

  const currentItem =
    allItems.find((item) => item.id === activeItem?.id) ?? defaultItem;

  return (
    <div
      id={`mega-menu-${menuKey}`}
      onMouseEnter={onMouseEnterPanel}
      onMouseLeave={onMouseLeavePanel}
      className="absolute inset-x-0 top-full z-50 border-b border-(--color-border) bg-(--color-bg)"
      style={{ boxShadow: "var(--shadow-lg)" }}
    >
      <div className="mx-auto grid max-w-360 grid-cols-12 gap-6 px-6 py-8">
        {/* Left Editorial Column */}
        <div className="col-span-3 flex flex-col justify-between rounded-xl border border-(--color-border) bg-(--color-surface) p-6">
          <div>
            <p className="text-xs font-bold tracking-wider text-(--color-brand-blue) uppercase">
              {baseConfig.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-(--color-text)">
              {baseConfig.title}
            </h2>
            <p className="mt-3 text-sm text-(--color-muted)">
              {baseConfig.summary}
            </p>
          </div>
          <Link
            href={baseConfig.ctaHref}
            onClick={onNavigate}
            data-hint="Browse every product across all divisions"
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-(--color-primary) px-4 text-sm font-semibold text-white transition-colors hover:bg-(--color-primary-hover)"
          >
            {baseConfig.ctaLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Middle Link Columns */}
        <div className="col-span-6 grid grid-cols-2 gap-6">
          {groups.map((group) => (
            <div key={group.heading}>
              <p className="mb-3 px-2 text-xs font-bold tracking-wider text-(--color-muted) uppercase">
                {group.heading}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const isActive = currentItem?.id === item.id;
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        data-hint="Preview featured solution for this division"
                        onMouseEnter={() => setActiveItem(item)}
                        onFocus={() => setActiveItem(item)}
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
                          <span className="block truncate text-xs text-(--color-muted)">
                            {item.description}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Right Dynamic Visual Spotlight (Product or Article) */}
        {currentItem && (
          <div className="col-span-3 flex flex-col justify-between rounded-xl border border-(--color-border) bg-(--color-surface) p-5">
            <div>
              <div className="flex h-36 flex-col items-center justify-center rounded-md bg-(--color-nav-active-bg) p-4">
                {currentItem.preview.type === "article" ? (
                  <span className="rounded bg-(--color-eco) px-3 py-1 text-xs font-bold text-white">
                    {currentItem.preview.badge}
                  </span>
                ) : (
                  <div className="flex h-24 w-20 flex-col items-center justify-center rounded-lg border-2 border-(--color-brand-navy) bg-white shadow-sm">
                    <div className="w-full bg-(--color-brand-blue) px-1 py-1.5 text-center text-[10px] font-extrabold text-white">
                      {currentItem.preview.title.toUpperCase()}
                    </div>
                    <span className="mt-1.5 font-mono text-[10px] font-semibold text-(--color-brand-navy)">
                      {currentItem.preview.codeOrMeta}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-(--color-text)">
                  {currentItem.preview.title}
                </h3>
                <span className="rounded-sm bg-(--color-surface-alt) px-2 py-0.5 font-mono text-xs font-semibold text-(--color-brand-navy)">
                  {currentItem.preview.codeOrMeta}
                </span>
              </div>
              <p className="mt-2 line-clamp-3 text-sm text-(--color-muted)">
                {currentItem.preview.summary}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {currentItem.preview.pills.map((pill) => (
                  <span
                    key={pill}
                    className="rounded-sm border border-(--color-border) bg-white px-2 py-0.5 font-mono text-xs tabular-nums text-(--color-text)"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>

            <Link
              href={currentItem.preview.href}
              onClick={onNavigate}
              data-hint={
                currentItem.preview.type === "article"
                  ? "Read featured technical guide"
                  : "Open product specs and pricing"
              }
              className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-(--color-brand-blue) px-4 text-sm font-semibold text-white transition-colors hover:bg-(--color-primary)"
            >
              {currentItem.preview.type === "article" ? "Read Article" : "Get It Today"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}