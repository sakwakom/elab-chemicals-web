import type { PackSize, ProductFactSheet, SurfaceMaterial } from "./schema";

export interface CatalogFilterInput {
  query?: string;
  category?: string;
  surfaces?: SurfaceMaterial[];
  packSize?: PackSize | "";
}

export function filterProducts(
  products: ProductFactSheet[],
  filters: CatalogFilterInput
): ProductFactSheet[] {
  const q = (filters.query ?? "").trim().toLowerCase();

  return products.filter((product) => {
    if (filters.category && product.categoryId !== filters.category) {
      return false;
    }

    if (filters.packSize && !product.packSizes.includes(filters.packSize)) {
      return false;
    }

    if (filters.surfaces && filters.surfaces.length > 0) {
      const supportsAll = filters.surfaces.every((s) =>
        product.safeSurfaces.includes(s)
      );
      if (!supportsAll) return false;
    }

    if (!q) return true;

    const haystacks = [
      product.canonicalName,
      product.code,
      product.categoryLabel,
      product.shortSummary,
      product.activeChemistry,
      ...product.searchAliases,
    ].map((value) => value.toLowerCase());

    return haystacks.some((text) => text.includes(q));
  });
}