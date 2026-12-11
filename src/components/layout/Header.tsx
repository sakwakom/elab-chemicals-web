"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ChevronDown, Menu, Phone, Search, ShoppingBag, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type {
  MegaMenuSpotlightRule,
  NavMenuItem,
} from "@/features/admin/auth-store";
import { DEFAULT_NAV_MENU } from "@/features/admin/site-defaults";
import type { EditorialArticle } from "@/features/admin/editorial";
import type { ProductFactSheet } from "@/features/catalog/schema";
import { useQuoteBasket } from "@/features/rfq/QuoteBasketContext";
import { MegaMenu } from "./MegaMenu";

interface HeaderProps {
  blogEnabled?: boolean;
  logoUrl?: string;
  navMenu?: NavMenuItem[];
  menuSpotlights?: MegaMenuSpotlightRule[];
  products?: ProductFactSheet[];
  publishedArticles?: EditorialArticle[];
  codeOfConductPdfUrl?: string | null;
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
  logoUrl,
  navMenu,
  menuSpotlights,
  products,
  publishedArticles,
  codeOfConductPdfUrl,
  primaryPhone = "",
}: HeaderProps) {
  const pathname = usePathname() ?? "/";
  const isHome = pathname === "/";
  const isClient = useIsClient();
  const { totalCount, openDrawer } = useQuoteBasket();

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
  const mobileOpen = mobileMenuPath === pathname;

  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const visibleNavItems = useMemo(() => {
    const items = navMenu && navMenu.length > 0 ? navMenu : DEFAULT_NAV_MENU;
    return items.filter((item) => {
      if (!blogEnabled && (item.href === "/blog" || item.href.startsWith("/blog?"))) {
        return false;
      }
      return true;
    });
  }, [blogEnabled, navMenu]);

  const activeMegaItem = useMemo(
    () =>
      visibleNavItems.find(
        (m) => m.id === openMenuId && m.subItems && m.subItems.length > 0
      ) ?? null,
    [openMenuId, visibleNavItems]
  );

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
        setOpenMenuId(null);
        setMobileMenuPath(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearTimers();
    };
  }, []);

  const scheduleOpen = (menuId: string) => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (openMenuId === menuId) return;
    if (openTimerRef.current) clearTimeout(openTimerRef.current);
    openTimerRef.current = setTimeout(() => {
      setOpenMenuId(menuId);
    }, 100);
  };

  const scheduleClose = () => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setOpenMenuId(null);
    }, 180);
  };

  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const isActiveRoute = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/blog") return pathname.startsWith("/blog") || pathname.startsWith("/news");
    return pathname.startsWith(href.split("?")[0]);
  };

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

  const cleanPhone = primaryPhone.replace(/[^\d+]/g, "");
  const phoneHref = cleanPhone ? `tel:${cleanPhone}` : null;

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
        <Link
          href="/"
          data-hint="Go to Elab Chemicals homepage"
          className="flex min-h-11 items-center rounded-md pr-2"
          onClick={() => {
            setOpenMenuId(null);
            setMobileMenuPath(null);
          }}
        >
          <BrandLogo variant={isHome ? "light" : "dark"} logoUrl={logoUrl} />
        </Link>

        {/* Dynamic Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {visibleNavItems.map((item) => {
            const hasDropdown = Boolean(item.subItems && item.subItems.length > 0);
            const active =
              isActiveRoute(item.href) || (hasDropdown && openMenuId === item.id);

            return (
              <Link
                key={item.id}
                href={item.href}
                aria-expanded={hasDropdown ? openMenuId === item.id : undefined}
                aria-controls={hasDropdown ? `mega-menu-${item.id}` : undefined}
                data-hint={
                  hasDropdown
                    ? `Browse ${item.label}; hover for submenus`
                    : `Open ${item.label}`
                }
                onMouseEnter={() =>
                  hasDropdown ? scheduleOpen(item.id) : scheduleClose()
                }
                className={`relative flex min-h-11 items-center gap-1 rounded-md px-3.5 text-sm font-semibold transition-colors ${navItemClass(
                  active
                )}`}
              >
                <span>{item.label}</span>
                {hasDropdown && (
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      openMenuId === item.id ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                )}
                {active && (
                  <span className="absolute inset-x-3 -bottom-3.5 h-0.75 bg-(--color-primary)" />
                )}
              </Link>
            );
          })}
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

      {/* Flush Hover Mega Menu */}
      {activeMegaItem && (
        <MegaMenu
          key={activeMegaItem.id}
          menuItem={activeMegaItem}
          menuSpotlights={menuSpotlights}
          products={products}
          publishedArticles={publishedArticles}
          codeOfConductPdfUrl={codeOfConductPdfUrl}
          onNavigate={() => setOpenMenuId(null)}
          onMouseEnterPanel={cancelClose}
          onMouseLeavePanel={scheduleClose}
        />
      )}

      {/* Mobile Drawer (< 1024px) */}
      {mobileOpen && (
        <div className="fixed inset-x-0 top-18 bottom-0 z-50 overflow-y-auto bg-white p-4 text-(--color-text) lg:hidden">
          <div className="space-y-2">
            {visibleNavItems.map((item) => (
              <div key={item.id}>
                <Link
                  href={item.href}
                  onClick={() => setMobileMenuPath(null)}
                  className="flex min-h-12 items-center rounded-md px-3 text-base font-semibold hover:bg-(--color-surface)"
                >
                  {item.label}
                </Link>
                {item.subItems && item.subItems.length > 0 && (
                  <div className="mt-1 ml-3 space-y-1 rounded-md border border-(--color-border) p-2.5">
                    {item.subItems.map((sub) => (
                      <div key={sub.id}>
                        <Link
                          href={sub.href}
                          onClick={() => setMobileMenuPath(null)}
                          className="flex min-h-10 items-center rounded-md px-2 text-sm font-medium hover:bg-(--color-nav-active-bg)"
                        >
                          {sub.label}
                        </Link>
                        {sub.children && sub.children.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1.5 pl-2">
                            {sub.children.map((child) => (
                              <Link
                                key={child.id}
                                href={child.href}
                                onClick={() => setMobileMenuPath(null)}
                                className="rounded border border-(--color-border) bg-(--color-surface) px-2 py-0.5 text-xs text-(--color-brand-navy)"
                              >
                                {child.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-2.5 border-t border-(--color-border) pt-4">
            <Link
              href="/contact?topic=quote"
              onClick={() => setMobileMenuPath(null)}
              className="flex min-h-11 w-full items-center justify-center rounded-md bg-(--color-primary) text-sm font-bold text-white"
            >
              Request Quote
            </Link>
            <div className="grid grid-cols-2 gap-2">
              {phoneHref ? (
                <a
                  href={phoneHref}
                  data-hint="Call Elab Thika head office"
                  className="flex min-h-11 items-center justify-center gap-2 rounded-md border border-(--color-border) text-sm font-semibold text-(--color-brand-navy)"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call Office
                </a>
              ) : (
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuPath(null)}
                  className="flex min-h-11 items-center justify-center rounded-md border border-(--color-border) text-sm font-semibold text-(--color-brand-navy)"
                >
                  Contact Us
                </Link>
              )}
              <button
                type="button"
                data-hint="Open quote request basket"
                onClick={() => {
                  setMobileMenuPath(null);
                  openDrawer();
                }}
                className="flex min-h-11 items-center justify-center rounded-md border border-(--color-brand-blue) bg-(--color-nav-active-bg) text-sm font-semibold text-(--color-brand-navy)"
              >
                Quote Basket ({displayCount})
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}