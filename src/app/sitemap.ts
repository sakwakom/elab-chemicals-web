import type { MetadataRoute } from "next";
import {
  listAdminProducts,
  listAllArticles,
} from "@/features/admin/auth-store";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://elabchemicals.com";
  const staticDate = "2026-12-07T00:00:00.000Z";

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: staticDate,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/products`,
      lastModified: staticDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: staticDate,
      changeFrequency: "weekly",
      priority: 0.6,
    },
  ];

  const productRoutes: MetadataRoute.Sitemap = listAdminProducts().map(
    (product) => ({
      url: `${baseUrl}/products/${product.slug}`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.85,
    })
  );

  const articleRoutes: MetadataRoute.Sitemap = listAllArticles()
    .filter((article) => article.status === "published")
    .map((article) => ({
      url: `${baseUrl}/news/${article.slug}`,
      lastModified: article.publishedAt ?? staticDate,
      changeFrequency: "monthly",
      priority: 0.75,
    }));

  return [...staticRoutes, ...productRoutes, ...articleRoutes];
}