"use client";

import Image from "next/image";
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
}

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
        };
      }
    }
  }

  // Try matching a product in that category if static fallback exists
  const matchingProd = params.products?.find(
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
    };
  }

  return {
    type: "article",
    badge: "ELAB SOLUTIONS",
    title: params.subItem.label,
    codeOrMeta: "INFO",
    summary:
      params.subItem.description ||
      "Explore Elab Chemicals formulations and hygiene programs.",
    pills: ["3Es", "Kenya"],
    href: params.subItem.href,
  };
}

interface MegaMenuProps {
  menuItem: NavMenuItem;
  menuSpotlights?: MegaMenuSpotlightRule[];
  products?: ProductFactSheet[];
  publishedArticles?: EditorialArticle[];
  onNavigate: () => void;
  onMouseEnterPanel: () => void;
  onMouseLeavePanel: () => void;
}

export function MegaMenu({
  menuItem,
  menuSpotlights,
  products,
  publishedArticles,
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
  const currentEntry =
    flatEntries.find((e) => e.item.id === activeId) ?? defaultEntry;

  return (
    <div
      id={`mega-menu-${menuItem.id}`}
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
              {menuItem.eyebrow || menuItem.label}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-(--color-text)">
              {menuItem.label}
            </h2>
            <p className="mt-3 text-sm text-(--color-muted)">
              {menuItem.summary ||
                "Formulated for food processors, dairy plants, hospitality, healthcare, and industrial water systems."}
            </p>
          </div>
          <Link
            href={menuItem.ctaHref || menuItem.href}
            onClick={onNavigate}
            data-hint="Open full section overview"
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-(--color-primary) px-4 text-sm font-semibold text-white transition-colors hover:bg-(--color-primary-hover)"
          >
            {menuItem.ctaLabel || `Explore ${menuItem.label}`}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Middle Link Columns + Sub-Sub-Menus */}
        <div
          className={`col-span-6 grid gap-6 ${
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
                        onMouseEnter={() => setActiveId(item.id)}
                        onFocus={() => setActiveId(item.id)}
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
                        <div className="mt-1 flex flex-wrap gap-1.5 pl-9">
                          {item.children.map((sub) => (
                            <Link
                              key={sub.id}
                              href={sub.href}
                              onClick={onNavigate}
                              className="rounded border border-(--color-border) bg-(--color-surface) px-2 py-0.5 text-[11px] font-medium text-(--color-brand-navy) hover:border-(--color-brand-blue) hover:bg-(--color-nav-active-bg)"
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

        {/* Right Dynamic Visual Spotlight (Real Photo + Fallback) */}
        {currentEntry && (
          <div className="col-span-3 flex flex-col justify-between rounded-xl border border-(--color-border) bg-(--color-surface) p-5">
            <div>
              <div className="relative flex h-36 flex-col items-center justify-center overflow-hidden rounded-md bg-(--color-nav-active-bg)">
                {currentEntry.preview.imageUrl ? (
                  <Image
                    src={currentEntry.preview.imageUrl}
                    alt={currentEntry.preview.title}
                    fill
                    unoptimized={currentEntry.preview.imageUrl.startsWith("https://")}
                    sizes="280px"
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

            <Link
              href={currentEntry.preview.href}
              onClick={onNavigate}
              data-hint={
                currentEntry.preview.type === "article"
                  ? "Read featured technical guide"
                  : "Open product specs and pricing"
              }
              className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-(--color-brand-blue) px-4 text-sm font-semibold text-white transition-colors hover:bg-(--color-primary)"
            >
              {currentEntry.preview.type === "article" ? "Read Article" : "Get It Today"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}