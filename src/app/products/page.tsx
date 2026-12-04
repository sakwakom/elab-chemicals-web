import { Suspense } from "react";
import { ProductCatalogueClient } from "@/components/catalog/ProductCatalogueClient";
import { PRODUCTS } from "@/features/catalog/products-data";

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-6 py-12 text-sm text-[var(--color-muted)]">
          Loading 2026 chemical product catalogue...
        </div>
      }
    >
      <ProductCatalogueClient products={PRODUCTS} />
    </Suspense>
  );
}