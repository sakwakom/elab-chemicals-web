import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/features/catalog/products-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://elabchemicals.com";
  const staticDate = "2026-12-04T00:00:00.000Z";

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: staticDate, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/products`, lastModified: staticDate, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/about`, lastModified: staticDate, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified: staticDate, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/blog`, lastModified: staticDate, changeFrequency: "weekly", priority: 0.6 },
  ];

  const productRoutes: MetadataRoute.Sitemap = PRODUCTS.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    lastModified: staticDate,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [...staticRoutes, ...productRoutes];
}