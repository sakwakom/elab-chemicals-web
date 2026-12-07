"use client";

import Link from "next/link";
import { useState } from "react";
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
import {
  MEGA_MENUS,
  type MegaMenuKey,
  type MegaMenuLinkItem,
  type NavIconName,
} from "./navigation-data";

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

interface MegaMenuProps {
  menuKey: MegaMenuKey;
  onNavigate: () => void;
  onMouseEnterPanel: () => void;
  onMouseLeavePanel: () => void;
}

export function MegaMenu({
  menuKey,
  onNavigate,
  onMouseEnterPanel,
  onMouseLeavePanel,
}: MegaMenuProps) {
  const config = MEGA_MENUS[menuKey];
  const defaultItem =
    config.groups.flatMap((g) => g.items).find((item) => item.id === "cip-sip-sanitizers") ??
    config.groups[0].items[0];

  const [activeItem, setActiveItem] = useState<MegaMenuLinkItem>(defaultItem);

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
              {config.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-(--color-text)">
              {config.title}
            </h2>
            <p className="mt-3 text-sm text-(--color-muted)">{config.summary}</p>
          </div>
          <Link
            href={config.ctaHref}
            onClick={onNavigate}
            data-hint="Browse every product across all divisions"
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-(--color-primary) px-4 text-sm font-semibold text-white transition-colors hover:bg-(--color-primary-hover)"
          >
            {config.ctaLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Middle Link Columns */}
        <div className="col-span-6 grid grid-cols-2 gap-6">
          {config.groups.map((group) => (
            <div key={group.heading}>
              <p className="mb-3 px-2 text-xs font-bold tracking-wider text-(--color-muted) uppercase">
                {group.heading}
              </p>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const isActive = activeItem.id === item.id;
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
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
        <div className="col-span-3 flex flex-col justify-between rounded-xl border border-(--color-border) bg-(--color-surface) p-5">
          <div>
            <div className="flex h-36 flex-col items-center justify-center rounded-md bg-(--color-nav-active-bg) p-4">
              {activeItem.preview.type === "article" ? (
                <span className="rounded bg-(--color-eco) px-3 py-1 text-xs font-bold text-white">
                  {activeItem.preview.badge}
                </span>
              ) : (
                <div className="flex h-24 w-20 flex-col items-center justify-center rounded-lg border-2 border-(--color-brand-navy) bg-white shadow-sm">
                  <div className="w-full bg-(--color-brand-blue) px-1 py-1.5 text-center text-[10px] font-extrabold text-white">
                    {activeItem.preview.title.toUpperCase()}
                  </div>
                  <span className="mt-1.5 font-mono text-[10px] font-semibold text-(--color-brand-navy)">
                    {activeItem.preview.codeOrMeta}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-(--color-text)">
                {activeItem.preview.title}
              </h3>
              <span className="rounded-sm bg-(--color-surface-alt) px-2 py-0.5 font-mono text-xs font-semibold text-(--color-brand-navy)">
                {activeItem.preview.codeOrMeta}
              </span>
            </div>
            <p className="mt-2 text-sm text-(--color-muted)">
              {activeItem.preview.summary}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {activeItem.preview.pills.map((pill) => (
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
            href={activeItem.preview.href}
            onClick={onNavigate}
            data-hint={
              activeItem.preview.type === "article"
                ? "Read featured technical guide"
                : "Open product specs and pricing"
            }
            className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-(--color-brand-blue) px-4 text-sm font-semibold text-white transition-colors hover:bg-(--color-primary)"
          >
            {activeItem.preview.type === "article" ? "Read Article" : "Get It Today"}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}