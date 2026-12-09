import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { SiteChrome } from "@/components/layout/SiteChrome";
import {
  getSiteConfig,
  listAdminProducts,
  listAllArticles,
} from "@/features/admin/auth-store";
import { QuoteBasketProvider } from "@/features/rfq/QuoteBasketContext";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://elabchemicals.com"
  ),
  title: "Elab Chemicals Ltd | Industrial Hygiene & Water Treatment",
  description:
    "Effective, economical & environmentally friendly CIP/SIP sanitizers, personal hygiene, conveyor lubricants, and process water treatment solutions in Kenya.",
  icons: {
    icon: "/icon.svg",
    apple: "/images/elab-logo.jpg",
  },
  openGraph: {
    title: "Elab Chemicals Ltd | Industrial Hygiene & Water Treatment",
    description:
      "Effective, economical & environmentally friendly hygiene solutions, CIP/SIP sanitation, and water treatment in Kenya.",
    type: "website",
    siteName: "Elab Chemicals Ltd",
    images: [
      {
        url: "/api/og/site",
        width: 1200,
        height: 630,
        alt: "Elab Chemicals Ltd — Industrial Hygiene & Water Treatment",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Elab Chemicals Ltd | Industrial Hygiene & Water Treatment",
    description:
      "Effective, economical & environmentally friendly hygiene solutions in Kenya.",
    images: ["/api/og/site"],
  },
};

async function SiteChromeLoader({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();

  const cookieStore = await cookies();
  const blogEnabled = cookieStore.get("elab_blog_enabled")?.value !== "false";
  const siteConfig = getSiteConfig();
  const products = listAdminProducts();
  const publishedArticles = listAllArticles().filter(
    (a) => a.status === "published"
  );

  return (
    <SiteChrome
      blogEnabled={blogEnabled}
      siteConfig={siteConfig}
      products={products}
      publishedArticles={publishedArticles}
    >
      {children}
    </SiteChrome>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <QuoteBasketProvider>
          <Suspense fallback={<main className="flex-1">{children}</main>}>
            <SiteChromeLoader>{children}</SiteChromeLoader>
          </Suspense>
        </QuoteBasketProvider>
      </body>
    </html>
  );
}