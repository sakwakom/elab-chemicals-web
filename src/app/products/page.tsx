import { Suspense } from "react";
import { connection } from "next/server";
import { ProductCatalogueClient } from "@/components/catalog/ProductCatalogueClient";
import { PageShellSkeleton } from "@/components/ui/Skeleton";
import { getSiteConfig, listAdminProducts } from "@/features/admin/auth-store";

async function ProductsPageContent() {
  await connection();
  const products = listAdminProducts();
  const siteConfig = getSiteConfig();

  return (
    <ProductCatalogueClient
      products={products}
      categories={siteConfig.categories}
    />
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <ProductsPageContent />
    </Suspense>
  );
}