"use client";

import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { QuoteBasketDrawer } from "@/components/rfq/QuoteBasketDrawer";
import type { SiteConfig } from "@/features/admin/auth-store";
import type { EditorialArticle } from "@/features/admin/editorial";
import type { ProductFactSheet } from "@/features/catalog/schema";
import { Footer } from "./Footer";
import { Header } from "./Header";

interface SiteChromeProps {
  children: ReactNode;
  blogEnabled?: boolean;
  siteConfig?: SiteConfig;
  products?: ProductFactSheet[];
  publishedArticles?: EditorialArticle[];
}

export function SiteChrome({
  children,
  blogEnabled = true,
  siteConfig,
  products,
  publishedArticles,
}: SiteChromeProps) {
  const pathname = usePathname() ?? "/";
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return <main className="flex-1">{children}</main>;
  }

  return (
    <>
      <Suspense
        fallback={
          <div className="h-18 border-b border-(--color-border) bg-(--color-bg)" />
        }
      >
        <Header
          blogEnabled={blogEnabled}
          categories={siteConfig?.categories}
          menuSpotlights={siteConfig?.menuSpotlights}
          products={products}
          publishedArticles={publishedArticles}
          primaryPhone={siteConfig?.primaryPhone}
        />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer siteConfig={siteConfig} />
      <QuoteBasketDrawer />
    </>
  );
}