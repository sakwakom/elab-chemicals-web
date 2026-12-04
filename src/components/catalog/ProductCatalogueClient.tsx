"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Filter, Search, ShieldCheck, ShoppingBag, X } from "lucide-react";
import {
  CATEGORY_VALUES,
  PACK_SIZE_VALUES,
  SURFACE_VALUES,
  type PackSize,
  type ProductFactSheet,
  type SurfaceMaterial,
} from "@/features/catalog/schema";
import { filterProducts } from "@/features/catalog/search";
import { useQuoteBasket } from "@/features/rfq/QuoteBasketContext";
import { debounce } from "@/lib/debounce";

interface ProductCatalogueClientProps {
  products: ProductFactSheet[];
}

export function ProductCatalogueClient({ products }: ProductCatalogueClientProps) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") ?? "";
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const { addItem } = useQuoteBasket();

  const [rawQuery, setRawQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSurfaces, setSelectedSurfaces] = useState<SurfaceMaterial[]>([]);
  const [selectedPack, setSelectedPack] = useState<PackSize | "">("");
  const [cardPackChoices, setCardPackChoices] = useState<Record<string, PackSize>>({});

  const updateDebouncedQuery = useMemo(
    () => debounce((next: string) => setDebouncedQuery(next), 250),
    []
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      updateDebouncedQuery.cancel();
    };
  }, [updateDebouncedQuery]);

  const handleQueryChange = (value: string) => {
    setRawQuery(value);
    updateDebouncedQuery(value);
  };

  const toggleSurface = (surface: SurfaceMaterial) => {
    setSelectedSurfaces((prev) =>
      prev.includes(surface)
        ? prev.filter((item) => item !== surface)
        : [...prev, surface]
    );
  };

  const clearAll = () => {
    setRawQuery("");
    setDebouncedQuery("");
    setSelectedCategory("");
    setSelectedSurfaces([]);
    setSelectedPack("");
  };

  const filtered = useMemo(
    () =>
      filterProducts(products, {
        query: debouncedQuery,
        category: selectedCategory,
        surfaces: selectedSurfaces,
        packSize: selectedPack,
      }),
    [products, debouncedQuery, selectedCategory, selectedSurfaces, selectedPack]
  );

  return (
    <div className="bg-[var(--color-surface)] pb-16">
      <section className="border-b border-[var(--color-border)] bg-white py-8">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text)] sm:text-4xl">
              2026 Chemical Product Catalogue
            </h1>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Showing {filtered.length} of {products.length} standardized formulations ·
              Matches container labels &amp; catalogue aliases
            </p>
          </div>

          <div className="relative w-full lg:max-w-md">
            <Search
              className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[var(--color-muted)]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={rawQuery}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search label, alias, or code (e.g. DryTexx SP10, Alkatex, Adox 19)..."
              aria-label="Search chemical products"
              className="min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] pr-16 pl-10 text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
            />
            <kbd className="pointer-events-none absolute top-2.5 right-3 rounded border border-[var(--color-border)] bg-white px-1.5 py-0.5 font-mono text-[11px] text-[var(--color-muted)]">
              Ctrl+K
            </kbd>
          </div>
        </div>
      </section>

      <div className="mx-auto mt-8 grid max-w-[1440px] gap-6 px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Filter Sidebar */}
        <aside className="rounded-[12px] border border-[var(--color-border)] bg-white p-5 lg:col-span-3 lg:self-start">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-[var(--color-text)]">
              <Filter className="h-4 w-4 text-[var(--color-brand-blue)]" aria-hidden="true" />
              Filter Catalogue
            </h2>
            {(selectedCategory || selectedSurfaces.length > 0 || selectedPack || rawQuery) && (
              <button
                type="button"
                onClick={clearAll}
                data-hint="Reset all catalogue search filters"
                className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="mt-6">
            <p className="text-xs font-bold tracking-wider text-[var(--color-muted)] uppercase">
              Product Category
            </p>
            <div className="mt-2 space-y-1">
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                className={`flex min-h-[40px] w-full items-center rounded-[6px] px-2.5 text-left text-sm ${
                  selectedCategory === ""
                    ? "bg-[var(--color-nav-active-bg)] font-bold text-[var(--color-nav-active-ink)]"
                    : "text-[var(--color-text)] hover:bg-[var(--color-surface)]"
                }`}
              >
                All Categories
              </button>
              {CATEGORY_VALUES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex min-h-[40px] w-full items-center rounded-[6px] px-2.5 text-left text-sm ${
                    selectedCategory === cat.id
                      ? "bg-[var(--color-nav-active-bg)] font-bold text-[var(--color-nav-active-ink)]"
                      : "text-[var(--color-text)] hover:bg-[var(--color-surface)]"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t border-[var(--color-surface-alt)] pt-5">
            <p className="text-xs font-bold tracking-wider text-[var(--color-muted)] uppercase">
              Safe Surface Compatibility
            </p>
            <div className="mt-2.5 space-y-1.5">
              {SURFACE_VALUES.map((surface) => {
                const active = selectedSurfaces.includes(surface);
                return (
                  <button
                    key={surface}
                    type="button"
                    onClick={() => toggleSurface(surface)}
                    className={`flex min-h-[40px] w-full items-center gap-2.5 rounded-[6px] px-2 text-left text-sm ${
                      active
                        ? "bg-[var(--color-nav-active-bg)] font-semibold text-[var(--color-brand-navy)]"
                        : "text-[var(--color-text)] hover:bg-[var(--color-surface)]"
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        active
                          ? "border-[var(--color-eco)] bg-[var(--color-eco)] text-white"
                          : "border-[var(--color-border)] bg-white"
                      }`}
                    >
                      {active && <Check className="h-3 w-3" aria-hidden="true" />}
                    </span>
                    {surface}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 border-t border-[var(--color-surface-alt)] pt-5">
            <p className="text-xs font-bold tracking-wider text-[var(--color-muted)] uppercase">
              Standardized Pack Size
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {PACK_SIZE_VALUES.map((pack) => {
                const active = selectedPack === pack;
                return (
                  <button
                    key={pack}
                    type="button"
                    onClick={() => setSelectedPack(active ? "" : pack)}
                    className={`min-h-[36px] rounded-[6px] border px-2.5 font-mono text-xs tabular-nums ${
                      active
                        ? "border-[var(--color-brand-blue)] bg-[var(--color-nav-active-bg)] font-bold text-[var(--color-brand-navy)]"
                        : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
                    }`}
                  >
                    {pack}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Product Results Grid */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-10 text-center">
              <p className="text-base font-bold text-[var(--color-text)]">
                No chemical products matched &ldquo;{rawQuery || "your filters"}&rdquo;.
              </p>
              <p className="mt-2 text-sm text-[var(--color-muted)]">
                Try clearing filters or ask our technical team for a custom formulation.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={clearAll}
                  data-hint="Clear active search and filters"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[6px] border border-[var(--color-border)] px-4 text-sm font-semibold text-[var(--color-text)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  Clear Filters
                </button>
                <Link
                  href="/contact?topic=custom"
                  data-hint="Ask Elab for custom chemical blend"
                  className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[var(--color-primary)] px-4 text-sm font-semibold text-white"
                >
                  Ask a Specialist
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => {
                const activePack = cardPackChoices[product.slug] ?? product.packSizes[0];
                return (
                  <article
                    key={product.slug}
                    className="flex flex-col justify-between rounded-[12px] border border-[var(--color-border)] bg-white p-5"
                    style={{ boxShadow: "var(--shadow-sm)" }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[var(--color-brand-blue)]">
                          {product.code}
                        </span>
                        <span className="rounded-[4px] bg-[var(--color-surface-alt)] px-2 py-0.5 text-xs font-semibold text-[var(--color-brand-navy)]">
                          {product.categoryLabel}
                        </span>
                      </div>

                      <h2 className="mt-3 text-base font-bold text-[var(--color-text)]">
                        {product.canonicalName}
                      </h2>
                      {product.searchAliases.length > 0 && (
                        <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                          Alias: {product.searchAliases.join(", ")}
                        </p>
                      )}

                      <p className="mt-2.5 text-sm text-[var(--color-muted)]">
                        {product.shortSummary}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {product.safeSurfaces.slice(0, 2).map((surface) => (
                          <span
                            key={surface}
                            className="inline-flex items-center gap-1 rounded-[4px] bg-[var(--color-nav-active-bg)] px-2 py-0.5 text-xs font-semibold text-[var(--color-eco)]"
                          >
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            {surface}
                          </span>
                        ))}
                      </div>

                      {/* Clickable Pack Selector */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {product.packSizes.map((pack) => {
                          const selected = pack === activePack;
                          return (
                            <button
                              key={pack}
                              type="button"
                              onClick={() =>
                                setCardPackChoices((prev) => ({
                                  ...prev,
                                  [product.slug]: pack,
                                }))
                              }
                              data-hint={`Select ${pack} container size`}
                              className={`rounded-[4px] border px-2 py-1 font-mono text-xs tabular-nums ${
                                selected
                                  ? "border-[var(--color-brand-blue)] bg-[var(--color-nav-active-bg)] font-bold text-[var(--color-brand-navy)]"
                                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
                              }`}
                            >
                              {pack}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          addItem({
                            slug: product.slug,
                            code: product.code,
                            canonicalName: product.canonicalName,
                            packSize: activePack,
                            quantity: 1,
                          })
                        }
                        data-hint={`Add ${activePack} to quote basket`}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[6px] bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
                      >
                        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        Add to Quote Basket
                      </button>
                      <Link
                        href={`/products/${product.slug}`}
                        data-hint="Open full specs and data sheet"
                        className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-white px-4 text-sm font-semibold text-[var(--color-brand-navy)] hover:border-[var(--color-brand-blue)]"
                      >
                        View Fact Sheet
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}