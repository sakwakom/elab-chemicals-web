"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { CurrentYear } from "@/components/ui/CurrentYear";
import type { PackSize, ProductFactSheet } from "@/features/catalog/schema";
import { useQuoteBasket } from "@/features/rfq/QuoteBasketContext";

export function FactSheetQuoteBox({
  product,
  whatsappNumber = "",
}: {
  product: ProductFactSheet;
  whatsappNumber?: string;
}) {
  const { addItem } = useQuoteBasket();
  const [selectedPack, setSelectedPack] = useState<PackSize>(product.packSizes[0]);
  const [quantity, setQuantity] = useState(1);

  const waDigits = whatsappNumber.replace(/\D/g, "");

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
      className="rounded-xl border border-(--color-border) bg-white p-6"
    >
      <h2 className="text-base font-bold text-(--color-text)">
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
              className={`min-h-11 rounded-[6px] border px-3 font-mono text-sm font-bold tabular-nums transition-colors ${
                active
                  ? "border-(--color-brand-blue) bg-(--color-nav-active-bg) text-(--color-brand-navy)"
                  : "border-(--color-border) bg-(--color-surface) text-(--color-text) hover:border-(--color-brand-blue)"
              }`}
            >
              {pack}
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        <p className="text-xs font-semibold text-(--color-muted)">Quantity</p>
        <div className="mt-1.5 inline-flex items-center rounded-[6px] border border-(--color-border) bg-(--color-surface)">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex h-11 w-11 items-center justify-center text-(--color-brand-navy)"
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
            className="flex h-11 w-11 items-center justify-center text-(--color-brand-navy)"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="no-print mt-6 space-y-3">
        <button
          type="button"
          onClick={handleAdd}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-[6px] bg-(--color-primary) px-4 text-base font-semibold text-white hover:bg-(--color-primary-hover)"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          Get Custom Quote for {product.canonicalName}
        </button>

        {waDigits.length >= 7 ? (
          <a
            href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
              `Hello Elab Chemicals, please send pricing and technical details for ${product.canonicalName} (${product.code}) — ${selectedPack} × ${quantity}.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 w-full items-center justify-center rounded-[6px] border border-(--color-eco) bg-white px-4 text-sm font-semibold text-(--color-eco) hover:bg-(--color-surface)"
          >
            Quick Inquiry via WhatsApp
          </a>
        ) : (
          <p className="text-center text-xs text-(--color-muted)">
            WhatsApp desk temporarily unavailable — use the quote basket above.
          </p>
        )}
      </div>
    </div>
  );
}