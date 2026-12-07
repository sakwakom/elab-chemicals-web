"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronDown, Menu, Phone, Search, ShoppingBag, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { MegaMenuSpotlightRule } from "@/features/admin/auth-store";
import type { EditorialArticle } from "@/features/admin/editorial";
import type { ProductFactSheet } from "@/features/catalog/schema";
import type { UnifiedCategory } from "@/features/catalog/taxonomy";
import { useQuoteBasket } from "@/features/rfq/QuoteBasketContext";
import { MegaMenu } from "./MegaMenu";
import { MEGA_MENUS, type MegaMenuKey } from "./navigation-data";

interface HeaderProps {
  blogEnabled?: boolean;
  categories?: UnifiedCategory[];
  menuSpotlights?: MegaMenuSpotlightRule[];
  products?: ProductFactSheet[];
  publishedArticles?: EditorialArticle[];
  primaryPhone?: string;
}

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function Header({
  blogEnabled = true,
  categories,
  menuSpotlights,
  products,
  publishedArticles,
  primaryPhone = "+254705789408",
}: HeaderProps) {
  const pathname = usePathname() ?? "/";
  const isHome = pathname === "/";
  const isClient = useIsClient();
  const { totalCount, openDrawer } = useQuoteBasket();

  const [openMenu, setOpenMenu] = useState<MegaMenuKey | null>(null);
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const mobileOpen = mobileMenuPath === pathname;

  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileMenuPath(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearTimers();
    };
  }, []);

  const scheduleOpen = (key: MegaMenuKey) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (openMenu === key) return;
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    openTimerRef.current = setTimeout(() => {
      setOpenMenu(key);
    }, 100);
  };

  const scheduleClose = () => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setOpenMenu(null);
    }, 180);
  };

  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const isActiveRoute = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const displayCount = isClient ? totalCount : 0;

  const quoteHint =
    displayCount === 0
      ? "No items in quote basket yet"
      : `Open quote basket (${displayCount} ${displayCount === 1 ? "item" : "items"})`;

  const navItemClass = (active: boolean) => {
    if (isHome) {
      return active
        ? "bg-(--color-nav-active-bg) text-(--color-nav-active-ink)"
        : "text-(--color-text) hover:bg-(--color-surface)";
    }
    return active
      ? "bg-(--color-brand-blue) text-white"
      : "text-[#e6f0fa] hover:bg-white/10";
  };

  const phoneHref = `tel:${primaryPhone.replace(/[^\d+]/g, "")}`;
  const mobileSolutions =
    categories && categories.length > 0
      ? categories.map((c) => ({
          id: c.slug,
          label: c.name,
          href:
            c.slug === "on-site-consultancy"
              ? "/contact?topic=audit"
              : `/products?category=${c.slug}`,
        }))
      : MEGA_MENUS.solutions.groups
          .flatMap((g) => g.items)
          .map((i) => ({ id: i.id, label: i.label, href: i.href }));

  return (
    <header
      className={`no-print sticky top-0 z-40 h-18 border-b transition-colors ${
        isHome
          ? "border-(--color-border) bg-(--color-bg)"
          : "border-[#165b9c] bg-(--color-brand-navy)"
      }`}
      onMouseLeave={scheduleClose}
    >
      <div className="mx-auto flex h-full max-w-360 items-center justify-between gap-4 px-4 lg:px-8">
        {/* Official Brand Logo */}
        <Link
          href="/"
          data-hint="Go to Elab Chemicals homepage"
          className="flex min-h-11 items-center rounded-md pr-2"
          onClick={() => {
            setOpenMenu(null);
            setMobileMenuPath(null);
          }}
        >
          <BrandLogo variant={isHome ? "light" : "dark"} />
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          <Link
            href="/"
            onMouseEnter={scheduleClose}
            data-hint="Return to homepage overview"
            className={`relative flex min-h-11 items-center rounded-md px-3.5 text-sm font-semibold transition-colors ${navItemClass(
              isActiveRoute("/")
            )}`}
          >
            Home
            {isActiveRoute("/") && (
              <span className="absolute inset-x-3 -bottom-3.5 h-0.75 bg-(--color-primary)" />
            )}
          </Link>

          <button
            type="button"
            aria-expanded={openMenu === "solutions"}
            aria-controls="mega-menu-solutions"
            data-hint="Browse all chemical hygiene categories"
            onMouseEnter={() => scheduleOpen("solutions")}
            onClick={() =>
              setOpenMenu((prev) => (prev === "solutions" ? null : "solutions"))
            }
            className={`relative flex min-h-11 items-center gap-1 rounded-md px-3.5 text-sm font-semibold transition-colors ${navItemClass(
              openMenu === "solutions" || isActiveRoute("/products")
            )}`}
          >
            Hygiene Solutions
            <ChevronDown
              className={`h-4 w-4 transition-transform ${
                openMenu === "solutions" ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
            {(openMenu === "solutions" || isActiveRoute("/products")) && (
              <span className="absolute inset-x-3 -bottom-3.5 h-0.75 bg-(--color-primary)" />
            )}
          </button>

          <button
            type="button"
            aria-expanded={openMenu === "industries"}
            aria-controls="mega-menu-industries"
            data-hint="Explore chemical solutions by industry"
            onMouseEnter={() => scheduleOpen("industries")}
            onClick={() =>
              setOpenMenu((prev) => (prev === "industries" ? null : "industries"))
            }
            className={`relative flex min-h-11 items-center gap-1 rounded-md px-3.5 text-sm font-semibold transition-colors ${navItemClass(
              openMenu === "industries"
            )}`}
          >
            Industries
            <ChevronDown
              className={`h-4 w-4 transition-transform ${
                openMenu === "industries" ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
            {openMenu === "industries" && (
              <span className="absolute inset-x-3 -bottom-3.5 h-0.75 bg-(--color-primary)" />
            )}
          </button>

          <Link
            href="/about"
            onMouseEnter={scheduleClose}
            data-hint="Read Elab story and Code of Conduct"
            className={`relative flex min-h-11 items-center rounded-md px-3.5 text-sm font-semibold transition-colors ${navItemClass(
              isActiveRoute("/about")
            )}`}
          >
            About Us
            {isActiveRoute("/about") && (
              <span className="absolute inset-x-3 -bottom-3.5 h-0.75 bg-(--color-primary)" />
            )}
          </Link>

          {blogEnabled && (
            <Link
              href="/blog"
              onMouseEnter={scheduleClose}
              data-hint="Read technical hygiene articles"
              className={`relative flex min-h-11 items-center rounded-md px-3.5 text-sm font-semibold transition-colors ${navItemClass(
                isActiveRoute("/blog") || isActiveRoute("/news")
              )}`}
            >
              Blog
              {(isActiveRoute("/blog") || isActiveRoute("/news")) && (
                <span className="absolute inset-x-3 -bottom-3.5 h-0.75 bg-(--color-primary)" />
              )}
            </Link>
          )}

          <Link
            href="/contact"
            onMouseEnter={scheduleClose}
            data-hint="Contact Thika head office or book audit"
            className={`relative flex min-h-11 items-center rounded-md px-3.5 text-sm font-semibold transition-colors ${navItemClass(
              isActiveRoute("/contact")
            )}`}
          >
            Contact
            {isActiveRoute("/contact") && (
              <span className="absolute inset-x-3 -bottom-3.5 h-0.75 bg-(--color-primary)" />
            )}
          </Link>
        </nav>

        {/* Right Desktop Controls */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href="/products"
            data-hint="Search products by name or code"
            className={`flex min-h-11 items-center gap-2 rounded-md border px-3 text-sm ${
              isHome
                ? "border-(--color-border) bg-(--color-surface) text-(--color-muted) hover:border-(--color-brand-blue)"
                : "border-white/25 bg-white/10 text-white hover:bg-white/15"
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Search</span>
            <kbd
              className={`rounded px-1.5 py-0.5 font-mono text-[11px] ${
                isHome
                  ? "bg-(--color-surface-alt) text-(--color-muted)"
                  : "bg-[#0b2e4f] text-[#e6f0fa]"
              }`}
            >
              Ctrl+K
            </kbd>
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            data-hint={quoteHint}
            className={`flex min-h-11 items-center gap-2 rounded-md border px-3.5 text-sm font-semibold tabular-nums ${
              isHome
                ? "border-(--color-brand-blue) bg-white text-(--color-brand-navy) hover:bg-(--color-nav-active-bg)"
                : "border-white/70 bg-white text-(--color-brand-navy) hover:bg-[#e6f0fa]"
            }`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Quote ({displayCount})</span>
          </button>

          <Link
            href="/contact?topic=quote"
            data-hint="Open form to request custom pricing"
            data-hint-align="right"
            className="flex min-h-11 items-center rounded-md bg-(--color-primary) px-4 text-sm font-semibold text-white transition-colors hover:bg-(--color-primary-hover)"
          >
            Request Quote
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={openDrawer}
            data-hint={quoteHint}
            aria-label={quoteHint}
            className="flex h-11 items-center gap-1.5 rounded-md border border-(--color-brand-blue) bg-white px-3 text-sm font-semibold tabular-nums text-(--color-brand-navy)"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>{displayCount}</span>
          </button>
          <button
            type="button"
            data-hint="Toggle navigation menu"
            data-hint-align="right"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() =>
              setMobileMenuPath((prev) => (prev === pathname ? null : pathname))
            }
            className={`flex h-11 w-11 items-center justify-center rounded-md border ${
              isHome
                ? "border-(--color-border) text-(--color-text)"
                : "border-white/30 text-white"
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Flush Hover Mega Menu — Mounted ONLY while open */}
      {openMenu && (
        <MegaMenu
          key={openMenu}
          menuKey={openMenu}
          categories={categories}
          menuSpotlights={menuSpotlights}
          products={products}
          publishedArticles={publishedArticles}
          onNavigate={() => setOpenMenu(null)}
          onMouseEnterPanel={cancelClose}
          onMouseLeavePanel={scheduleClose}
        />
      )}

      {/* Mobile Drawer (< 1024px) */}
      {mobileOpen && (
        <div className="fixed inset-x-0 top-18 bottom-0 z-50 overflow-y-auto bg-white p-4 text-(--color-text) lg:hidden">
          <div className="space-y-2">
            <Link
              href="/"
              data-hint="Open Elab homepage"
              onClick={() => setMobileMenuPath(null)}
              className="flex min-h-12 items-center rounded-md px-3 text-base font-semibold hover:bg-(--color-surface)"
            >
              Home
            </Link>

            <div className="rounded-md border border-(--color-border) p-3">
              <p className="text-xs font-bold text-(--color-brand-blue) uppercase">
                {MEGA_MENUS.solutions.eyebrow}
              </p>
              <div className="mt-2 space-y-1">
                {mobileSolutions.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    data-hint="Browse product division"
                    onClick={() => setMobileMenuPath(null)}
                    className="flex min-h-11 items-center rounded-md px-2 text-sm font-medium hover:bg-(--color-nav-active-bg)"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-(--color-border) p-3">
              <p className="text-xs font-bold text-(--color-brand-blue) uppercase">
                {MEGA_MENUS.industries.eyebrow}
              </p>
              <div className="mt-2 space-y-1">
                {MEGA_MENUS.industries.groups
                  .flatMap((g) => g.items)
                  .map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      data-hint="Browse product division"
                      onClick={() => setMobileMenuPath(null)}
                      className="flex min-h-11 items-center rounded-md px-2 text-sm font-medium hover:bg-(--color-nav-active-bg)"
                    >
                      {item.label}
                    </Link>
                  ))}
              </div>
            </div>

            <Link
              href="/about"
              data-hint="Read Elab Code of Conduct"
              onClick={() => setMobileMenuPath(null)}
              className="flex min-h-12 items-center rounded-md px-3 text-base font-semibold hover:bg-(--color-surface)"
            >
              About Us &amp; Code of Conduct
            </Link>
            {blogEnabled && (
              <Link
                href="/blog"
                data-hint="Read technical blog"
                onClick={() => setMobileMenuPath(null)}
                className="flex min-h-12 items-center rounded-md px-3 text-base font-semibold hover:bg-(--color-surface)"
              >
                Blog
              </Link>
            )}
            <Link
              href="/contact"
              data-hint="Contact Elab Chemicals"
              onClick={() => setMobileMenuPath(null)}
              className="flex min-h-12 items-center rounded-md px-3 text-base font-semibold hover:bg-(--color-surface)"
            >
              Contact
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2 border-t border-(--color-border) pt-4">
            <a
              href={phoneHref}
              data-hint="Call Elab Thika head office"
              className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-(--color-border) text-sm font-semibold text-(--color-brand-navy)"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call Thika
            </a>
            <button
              type="button"
              data-hint="Open quote request basket"
              onClick={() => {
                setMobileMenuPath(null);
                openDrawer();
              }}
              className="flex min-h-11 items-center justify-center rounded-md bg-(--color-primary) text-sm font-semibold text-white"
            >
              Quote Basket ({displayCount})
            </button>
          </div>
        </div>
      )}
    </header>
  );
}