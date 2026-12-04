import { ImageResponse } from "next/og";
import { getProductBySlug } from "@/features/catalog/products-data";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const product = getProductBySlug(slug);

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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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
          <div style={{ fontSize: "64px", fontWeight: 800, lineHeight: 1.1 }}>{title}</div>
          <div style={{ fontSize: "28px", color: "#E6F0FA", lineHeight: 1.4 }}>{summary}</div>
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
          <span>Thika, Kenya · +254 705 789 408</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}