import type { MetadataRoute } from "next";
import {
  getSiteConfig,
  listAdminProducts,
  listAllArticles,
  listDynamicPages,
} from "@/features/admin/auth-store";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://elabchemicals.com"
  ).replace(/\/+$/, "");
  const nowIso = new Date().toISOString();
  const siteConfig = getSiteConfig();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: nowIso, changeFrequency: "weekly", priority: 1 },
    {
      url: `${baseUrl}/products`,
      lastModified: nowIso,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: nowIso,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/code-of-conduct`,
      lastModified: nowIso,
      changeFrequency: "yearly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: nowIso,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  if (siteConfig.blogEnabled) {
    staticRoutes.push({
      url: `${baseUrl}/blog`,
      lastModified: nowIso,
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }

  const productRoutes: MetadataRoute.Sitemap = listAdminProducts().map(
    (product) => ({
      url: `${baseUrl}/products/${product.slug}`,
      lastModified: nowIso,
      changeFrequency: "monthly",
      priority: 0.85,
    })
  );

  const articleRoutes: MetadataRoute.Sitemap = siteConfig.blogEnabled
    ? listAllArticles()
        .filter((article) => article.status === "published")
        .map((article) => ({
          url: `${baseUrl}/news/${article.slug}`,
          lastModified: article.publishedAt ?? nowIso,
          changeFrequency: "monthly",
          priority: 0.75,
        }))
    : [];

  const dynamicPageRoutes: MetadataRoute.Sitemap = listDynamicPages()
    .filter((page) => page.status === "published")
    .map((page) => ({
      url: `${baseUrl}/${page.slug}`,
      lastModified: page.updatedAt ?? nowIso,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

  return [...staticRoutes, ...productRoutes, ...articleRoutes, ...dynamicPageRoutes];
}