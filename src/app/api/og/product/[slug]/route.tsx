import { ImageResponse } from "next/og";
import { getSiteConfig, listAdminProducts } from "@/features/admin/auth-store";
import { renderWatermarkedOgPng } from "@/features/og/watermark";

const CACHE_HEADER = "public, max-age=86400, s-maxage=86400";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const product = listAdminProducts().find((p) => p.slug === slug);
  const siteConfig = getSiteConfig();

  // If product has a photo, render 1200x630 PNG with 20% ELAB logo watermark
  const primaryImage = product?.imageUrls?.[0];
  if (primaryImage) {
    const png = await renderWatermarkedOgPng({
      imageUrl: primaryImage,
      logoUrl: siteConfig.logoUrl,
      watermarkOpacity: 0.2,
      containMode: true,
    });
    if (png) {
      return new Response(new Uint8Array(png), {
        headers: { "Content-Type": "image/png", "Cache-Control": CACHE_HEADER },
      });
    }
  }

  const title = product?.canonicalName ?? "Elab Chemicals Ltd";
  const code = product?.code ?? "2026 CATALOGUE";
  const category = product?.categoryLabel ?? "Industrial Hygiene & Water Treatment";
  const summary =
    product?.shortSummary ??
    "Effective, Economical & Environmentally Friendly Hygiene Solutions.";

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
              padding: "10px 20px",
              borderRadius: "8px",
              fontSize: "24px",
              fontWeight: 800,
            }}
          >
            ELAB CHEMICALS LTD
          </div>
          <div
            style={{
              backgroundColor: "#165B9C",
              padding: "10px 18px",
              borderRadius: "8px",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            {code} · {category}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ fontSize: "64px", fontWeight: 800, lineHeight: 1.1 }}>
            {title}
          </div>
          <div style={{ fontSize: "28px", color: "#E6F0FA", lineHeight: 1.4 }}>
            {summary}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "2px solid #165B9C",
            paddingTop: "24px",
            fontSize: "22px",
            color: "#93C5FD",
          }}
        >
          <span>Technical Data Sheet &amp; Pack Sizes</span>
          <span>
            Thika, Kenya · {siteConfig.primaryPhone}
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