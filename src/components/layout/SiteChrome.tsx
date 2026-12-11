"use client";

import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { QuoteBasketDrawer } from "@/components/rfq/QuoteBasketDrawer";
import { BackToTopButton } from "@/components/ui/BackToTopButton";
import { PageViewBeacon } from "@/components/ui/PageViewBeacon";
import { PrintBrandLayer } from "@/components/ui/PrintBrandLayer";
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
      <PageViewBeacon />
      <PrintBrandLayer
        logoUrl={siteConfig?.logoUrl}
        primaryPhone={siteConfig?.primaryPhone}
        primaryEmail={siteConfig?.primaryEmail}
      />
      <Suspense
        fallback={
          <div className="h-18 border-b border-(--color-border) bg-(--color-bg)" />
        }
      >
        <Header
          blogEnabled={blogEnabled}
          logoUrl={siteConfig?.logoUrl}
          navMenu={siteConfig?.navMenu}
          menuSpotlights={siteConfig?.menuSpotlights}
          products={products}
          publishedArticles={publishedArticles}
          codeOfConductPdfUrl={siteConfig?.codeOfConductPdfUrl}
          primaryPhone={siteConfig?.primaryPhone}
        />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer siteConfig={siteConfig} />
      <QuoteBasketDrawer
        whatsappNumber={siteConfig?.whatsappNumber}
        primaryEmail={siteConfig?.primaryEmail}
        primaryPhone={siteConfig?.primaryPhone}
      />
      <BackToTopButton />
    </>
  );
}