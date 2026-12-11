import { ImageResponse } from "next/og";
import {
  getArticleBySlugOrLegacy,
  getSiteConfig,
} from "@/features/admin/auth-store";
import { renderWatermarkedOgPng } from "@/features/og/watermark";

const CACHE_HEADER = "public, max-age=86400, s-maxage=86400";

const TOPIC_COPY: Record<
  string,
  { badge: string; title: string; subtitle: string }
> = {
  site: {
    badge: "30+ YEARS INDUSTRIAL HYGIENE",
    title: "Effective, Economical & Environmentally Friendly Hygiene Solutions",
    subtitle:
      "CIP/SIP sanitizers, personal hygiene, warewashing, laundry, conveyor lubricants, and process water treatment.",
  },
  about: {
    badge: "ABOUT ELAB CHEMICALS LTD",
    title: "Precision Chemistry, Trusted Expertise Since 1995",
    subtitle:
      "Serving food & beverage processors, hospitality, healthcare, drilling, and institutions across East Africa.",
  },
  catalogue: {
    badge: "2026 PRODUCT CATALOGUE",
    title: "Standardized Formulations & Technical Fact Sheets",
    subtitle:
      "Explore 46 industrial hygiene & water treatment SKUs with surface compatibility, pack sizes, and SDS/TDS.",
  },
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const topicKey = searchParams.get("topic") ?? "site";
  const slug = searchParams.get("slug") ?? "";
  const siteConfig = getSiteConfig();

  // 1. Default site ("WHO WE ARE" image + 30% ELAB logo watermark)
  if (topicKey === "site") {
    const targetImg =
      siteConfig.homeAboutImageUrl ||
      "/images/hero/elab-chemicals-industrial-hygiene-sanitation-kenya-v2.webp";
    const png = await renderWatermarkedOgPng({
      imageUrl: targetImg,
      logoUrl: siteConfig.logoUrl,
      watermarkOpacity: 0.3,
    });
    if (png) {
      return new Response(new Uint8Array(png), {
        headers: { "Content-Type": "image/png", "Cache-Control": CACHE_HEADER },
      });
    }
  }

  // 2. About Us (About page image + 20% ELAB logo watermark)
  if (topicKey === "about") {
    const aboutImg =
      siteConfig.aboutStoryImageUrl ||
      siteConfig.aboutHeroImageUrl ||
      siteConfig.homeAboutImageUrl ||
      "/images/hero/elab-chemicals-industrial-hygiene-sanitation-kenya-v2.webp";
    const png = await renderWatermarkedOgPng({
      imageUrl: aboutImg,
      logoUrl: siteConfig.logoUrl,
      watermarkOpacity: 0.2,
    });
    if (png) {
      return new Response(new Uint8Array(png), {
        headers: { "Content-Type": "image/png", "Cache-Control": CACHE_HEADER },
      });
    }
  }

  // 3. Blog Article (Article's own heroImageUrl converted cleanly to 1200x630 PNG)
  if (topicKey === "article" && slug) {
    const match = getArticleBySlugOrLegacy(slug);
    const article = match?.article;
    if (article && article.heroImageUrl) {
      const png = await renderWatermarkedOgPng({
        imageUrl: article.heroImageUrl,
        logoUrl: siteConfig.logoUrl,
        watermarkOpacity: 0,
      });
      if (png) {
        return new Response(new Uint8Array(png), {
          headers: { "Content-Type": "image/png", "Cache-Control": CACHE_HEADER },
        });
      }
    }
  }

  // 4. Code of Conduct Page 1 Cover Sheet
  if (topicKey === "conduct") {
    return new ImageResponse(
      (
        <div
          style={{
            width: "1200px",
            height: "630px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#0F3D68",
            padding: "40px",
            fontFamily: "sans-serif",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: "#FFFFFF",
              borderRadius: "14px",
              padding: "44px 64px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              border: "2px solid #D1D5DB",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  fontSize: "26px",
                  fontWeight: 800,
                  color: "#0F3D68",
                  letterSpacing: "1px",
                }}
              >
                ELAB
              </div>
              <div
                style={{
                  fontSize: "24px",
                  fontWeight: 700,
                  color: "#165B9C",
                }}
              >
                Code of Conduct
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: "16px",
                borderTop: "3px solid #165B9C",
                borderBottom: "3px solid #165B9C",
                padding: "36px 20px",
              }}
            >
              <div style={{ fontSize: "34px", fontWeight: 800, color: "#0F3D68" }}>
                CODE OF CONDUCT POLICY
              </div>
              <div style={{ fontSize: "28px", fontWeight: 700, color: "#165B9C" }}>
                FOR ELAB CHEMICALS LIMITED
              </div>
              <div style={{ fontSize: "22px", color: "#111827" }}>
                Email: {siteConfig.primaryEmail}
              </div>
              <div style={{ fontSize: "22px", fontWeight: 700, color: "#157347" }}>
                Version 1: 30th July 2022 · 17 Principles
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "18px",
                color: "#4B5563",
              }}
            >
              <span>Official Governance &amp; Compliance Standard</span>
              <span>pg. 1</span>
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        headers: { "Cache-Control": CACHE_HEADER },
      }
    );
  }

  // Fallback Branded Card
  const copy = TOPIC_COPY[topicKey] ?? TOPIC_COPY.site;
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0F3D68",
          color: "#FFFFFF",
          padding: "56px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "#FFFFFF",
              color: "#0F3D68",
              padding: "10px 22px",
              borderRadius: "8px",
              fontSize: "24px",
              fontWeight: 800,
            }}
          >
            ELAB CHEMICALS LTD
          </div>
          <div
            style={{
              backgroundColor: "#157347",
              color: "#FFFFFF",
              padding: "10px 20px",
              borderRadius: "8px",
              fontSize: "19px",
              fontWeight: 700,
            }}
          >
            {copy.badge}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "52px", fontWeight: 800, lineHeight: 1.15 }}>
            {copy.title}
          </div>
          <div style={{ fontSize: "26px", color: "#E6F0FA", lineHeight: 1.4 }}>
            {copy.subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "3px solid #C81E2B",
            paddingTop: "22px",
            fontSize: "22px",
            color: "#93C5FD",
          }}
        >
          <span>Thika, Kenya · Munene Area</span>
          <span>
            {siteConfig.primaryPhone} · {siteConfig.primaryEmail}
          </span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": CACHE_HEADER },
    }
  );
}