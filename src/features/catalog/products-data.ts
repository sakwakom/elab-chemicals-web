import { ProductFactSheetSchema, type ProductFactSheet } from "./schema";
import { HYGIENE_HOUSEKEEPING_PRODUCTS } from "./data/hygiene-housekeeping";
import { INDUSTRIAL_LAUNDRY_PRODUCTS } from "./data/industrial-laundry";

const RAW_PRODUCTS = [
  ...HYGIENE_HOUSEKEEPING_PRODUCTS,
  ...INDUSTRIAL_LAUNDRY_PRODUCTS,
];

export const PRODUCTS: ProductFactSheet[] = RAW_PRODUCTS.map((p) =>
  ProductFactSheetSchema.parse(p)
);

export function getProductBySlug(slug: string): ProductFactSheet | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}