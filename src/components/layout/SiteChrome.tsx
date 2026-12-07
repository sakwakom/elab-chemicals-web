"use client";

import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { QuoteBasketDrawer } from "@/components/rfq/QuoteBasketDrawer";
import { Footer } from "./Footer";
import { Header } from "./Header";

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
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
        <Header blogEnabled={true} />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
      <QuoteBasketDrawer />
    </>
  );
}