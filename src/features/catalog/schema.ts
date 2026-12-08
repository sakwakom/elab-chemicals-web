import { z } from "zod";
import { UNIFIED_CATEGORIES } from "./taxonomy";

export const PACK_SIZE_VALUES = [
  "0.5Ltrs",
  "2Ltrs",
  "5Ltrs",
  "20Ltrs",
  "200Ltrs",
  "10Kgs",
  "15Kgs",
  "20Kgs",
  "Bulk / IBC",
  "Custom Dosage Program",
] as const;

export const SURFACE_VALUES = [
  "Stainless Steel",
  "Aluminum",
  "Mild Steel",
  "PET / Glass / Cans",
  "PE-Cotton",
  "Ceramic & Porcelain",
  "PVC / Drains",
] as const;

export const CATEGORY_VALUES = UNIFIED_CATEGORIES.map((c) => ({
  id: c.slug,
  label: c.name,
}));

export const VerifiedDosingRowSchema = z.object({
  application: z.string(),
  ratioOrRange: z.string(),
  notes: z.string().optional(),
});

export const ProductFactSheetSchema = z.object({
  slug: z.string(),
  code: z.string(),
  canonicalName: z.string(),
  searchAliases: z.array(z.string()),
  categoryId: z.string(),
  categoryLabel: z.string(),
  tags: z.array(z.string()).default([]),
  featuredForMenu: z.boolean().optional(),
  shortSummary: z.string(),
  activeChemistry: z.string(),
  applicationMode: z.enum([
    "Concentrate (On-Site Dosing Validation)",
    "Undiluted Application (Ready-to-Use)",
    "Custom Water Treatment Program",
  ]),
  keyBenefits: z.array(z.string()),
  applications: z.array(
    z.object({
      area: z.string(),
      targetSoilOrPurpose: z.string(),
      method: z.string(),
    })
  ),
  safeSurfaces: z.array(z.enum(SURFACE_VALUES)),
  avoidSurfaces: z.array(z.string()),
  packSizes: z.array(z.enum(PACK_SIZE_VALUES)),
  ppeSummary: z.string(),
  storageNote: z.string(),
  imageUrls: z.array(z.string()).optional(),
  imageAlt: z.string().optional(),
  sdsUrl: z.string().nullable(),
  tdsPdfUrl: z.string().nullable().optional(),
  productSpecs: z
    .object({
      appearance: z.string(),
      solubility: z.string(),
      density: z.string().optional(),
      ph: z.string(),
    })
    .optional(),
  firstAid: z
    .object({
      external: z.string(),
      eyes: z.string(),
      internal: z.string(),
    })
    .optional(),
  verifiedDosingSpecs: z.array(VerifiedDosingRowSchema).optional(),
});

export type PackSize = (typeof PACK_SIZE_VALUES)[number];
export type SurfaceMaterial = (typeof SURFACE_VALUES)[number];
export type ProductFactSheet = z.infer<typeof ProductFactSheetSchema>;