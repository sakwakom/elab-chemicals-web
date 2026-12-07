import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { SiteChrome } from "@/components/layout/SiteChrome";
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
};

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
            <SiteChrome>{children}</SiteChrome>
          </Suspense>
        </QuoteBasketProvider>
      </body>
    </html>
  );
}