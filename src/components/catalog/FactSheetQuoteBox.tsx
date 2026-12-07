"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import type { PackSize, ProductFactSheet } from "@/features/catalog/schema";
import { useQuoteBasket } from "@/features/rfq/QuoteBasketContext";
import { CurrentYear } from "@/components/ui/CurrentYear";

export function FactSheetQuoteBox({ product }: { product: ProductFactSheet }) {
  const { addItem } = useQuoteBasket();
  const [selectedPack, setSelectedPack] = useState<PackSize>(product.packSizes[0]);
  const [quantity, setQuantity] = useState(1);

  const handleAdd = () => {
    addItem({
      slug: product.slug,
      code: product.code,
      canonicalName: product.canonicalName,
      packSize: selectedPack,
      quantity,
    });
  };

  return (
    <div
      id="pack-sizes"
      className="rounded-[12px] border border-[var(--color-border)] bg-white p-6"
    >
      <h2 className="text-base font-bold text-[var(--color-text)]">
        Select <CurrentYear /> Pack Size
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {product.packSizes.map((pack) => {
          const active = pack === selectedPack;
          return (
            <button
              key={pack}
              type="button"
              onClick={() => setSelectedPack(pack)}
              className={`min-h-[44px] rounded-[6px] border px-3 font-mono text-sm font-bold tabular-nums transition-colors ${
                active
                  ? "border-[var(--color-brand-blue)] bg-[var(--color-nav-active-bg)] text-[var(--color-brand-navy)]"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-brand-blue)]"
              }`}
            >
              {pack}
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        <p className="text-xs font-semibold text-[var(--color-muted)]">Quantity</p>
        <div className="mt-1.5 inline-flex items-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)]">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex h-11 w-11 items-center justify-center text-[var(--color-brand-navy)]"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="w-12 text-center font-mono text-sm font-bold tabular-nums">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQuantity((q) => q + 1)}
            className="flex h-11 w-11 items-center justify-center text-[var(--color-brand-navy)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="no-print mt-6 space-y-3">
        <button
          type="button"
          onClick={handleAdd}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--color-primary)] px-4 text-base font-semibold text-white hover:bg-[var(--color-primary-hover)]"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          Get Custom Quote for {product.canonicalName}
        </button>

        <a
          href={`https://wa.me/254705789408?text=${encodeURIComponent(
            `Hello Elab Chemicals, please send pricing and technical details for ${product.canonicalName} (${product.code}) — ${selectedPack} × ${quantity}.`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] w-full items-center justify-center rounded-[6px] border border-[var(--color-eco)] bg-white px-4 text-sm font-semibold text-[var(--color-eco)] hover:bg-[var(--color-surface)]"
        >
          Quick Inquiry via WhatsApp
        </a>
      </div>
    </div>
  );
}