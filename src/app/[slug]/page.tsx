import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { DynamicPageRenderer } from "@/components/pages/DynamicPageRenderer";
import { PageShellSkeleton } from "@/components/ui/Skeleton";
import {
  getDynamicPageBySlug,
  listAdminProducts,
} from "@/features/admin/auth-store";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getDynamicPageBySlug(slug);
  if (!page || page.status !== "published") {
    return { title: "Page Not Found | Elab Chemicals Ltd" };
  }

  return {
    title: `${page.title} | Elab Chemicals Ltd`,
    description: page.metaDescription || page.heroSubtitle,
    openGraph: {
      title: `${page.title} | Elab Chemicals Ltd`,
      description: page.metaDescription || page.heroSubtitle,
      type: "website",
      siteName: "Elab Chemicals Ltd",
      images: [{ url: "/api/og/site", width: 1200, height: 630, alt: page.title }],
    },
  };
}

async function DynamicPageContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const page = getDynamicPageBySlug(slug);

  if (!page || page.status !== "published") {
    notFound();
  }

  const products = listAdminProducts();
  return <DynamicPageRenderer page={page} products={products} />;
}

export default function DynamicCustomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <DynamicPageContent params={params} />
    </Suspense>
  );
}