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
  const className = `h-[18px] w-[18px] shrink-0 ${
    active ? "text-[var(--color-brand-navy)]" : "text-[var(--color-brand-blue)]"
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
    config.groups.flatMap((g) => g.items).find((item) => item.id === "cip-sip") ??
    config.groups[0].items[0];

  const [activeItem, setActiveItem] = useState<MegaMenuLinkItem>(defaultItem);

  return (
    <div
      id={`mega-menu-${menuKey}`}
      onMouseEnter={onMouseEnterPanel}
      onMouseLeave={onMouseLeavePanel}
      className="absolute inset-x-0 top-full z-50 border-b border-[var(--color-border)] bg-[var(--color-bg)]"
      style={{ boxShadow: "var(--shadow-lg)" }}
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-12 gap-6 px-6 py-8">
        {/* Left Editorial Column */}
        <div className="col-span-3 flex flex-col justify-between rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <div>
            <p className="text-xs font-bold tracking-wider text-[var(--color-brand-blue)] uppercase">
              {config.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[var(--color-text)]">
              {config.title}
            </h2>
            <p className="mt-3 text-sm text-[var(--color-muted)]">{config.summary}</p>
          </div>
          <Link
            href={config.ctaHref}
            onClick={onNavigate}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[6px] bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            {config.ctaLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Middle Link Columns with Uniform 18px Icons */}
        <div className="col-span-6 grid grid-cols-2 gap-6">
          {config.groups.map((group) => (
            <div key={group.heading}>
              <p className="mb-3 px-2 text-xs font-bold tracking-wider text-[var(--color-muted)] uppercase">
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
                        className={`flex min-h-[48px] items-start gap-3 rounded-[6px] border px-3 py-2 transition-colors ${
                          isActive
                            ? "border-[var(--color-brand-blue)] bg-[var(--color-nav-active-bg)]"
                            : "border-transparent hover:bg-[var(--color-surface)]"
                        }`}
                      >
                        <span className="mt-0.5">
                          <MenuItemIcon name={item.icon} active={isActive} />
                        </span>
                        <span className="min-w-0">
                          <span
                            className={`block text-sm font-semibold ${
                              isActive
                                ? "text-[var(--color-nav-active-ink)]"
                                : "text-[var(--color-text)]"
                            }`}
                          >
                            {item.label}
                          </span>
                          <span className="block truncate text-xs text-[var(--color-muted)]">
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

        {/* Right Dynamic Visual Preview Column */}
        <div className="col-span-3 flex flex-col justify-between rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <div>
            <div className="flex h-36 items-center justify-center rounded-[6px] bg-[var(--color-nav-active-bg)] p-4">
              <div className="flex h-24 w-20 flex-col items-center justify-center rounded-[8px] border-2 border-[var(--color-brand-navy)] bg-white shadow-sm">
                <div className="w-full bg-[var(--color-brand-blue)] px-1 py-1.5 text-center text-[10px] font-extrabold text-white">
                  {activeItem.preview.title.toUpperCase()}
                </div>
                <span className="mt-1.5 font-mono text-[10px] font-semibold text-[var(--color-brand-navy)]">
                  {activeItem.preview.code}
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[var(--color-text)]">
                {activeItem.preview.title}
              </h3>
              <span className="rounded-[4px] bg-[var(--color-surface-alt)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--color-brand-navy)]">
                {activeItem.preview.code}
              </span>
            </div>
            <p className="mt-2 text-sm text-[var(--color-muted)]">
              {activeItem.preview.summary}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {activeItem.preview.packs.map((pack) => (
                <span
                  key={pack}
                  className="rounded-[4px] border border-[var(--color-border)] bg-white px-2 py-0.5 font-mono text-xs tabular-nums text-[var(--color-text)]"
                >
                  {pack}
                </span>
              ))}
            </div>
          </div>

          <Link
            href={activeItem.preview.href}
            onClick={onNavigate}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[6px] bg-[var(--color-brand-blue)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-brand-navy)]"
          >
            Inspect Product
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}