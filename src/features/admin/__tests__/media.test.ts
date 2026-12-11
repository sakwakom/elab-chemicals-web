import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  mergeArticleLegacySlugs,
  resolveArticleBySlugOrLegacy,
  type EditorialArticle,
} from "../editorial";
import {
  buildPageFromTemplate,
  DynamicPageSchema,
  RESERVED_PAGE_SLUGS,
} from "../pages";
import {
  detectImageFormat,
  extractGoogleMapEmbedUrl,
  isValidPdfSignature,
  normalizeDocFolder,
  normalizeImageFolder,
  sanitizeMediaSlug,
} from "../../media/validation";

describe("Media, Map Embed, Page Builder & Permalink Property Invariants (fast-check)", () => {
  it("Property M1: Magic-byte image & PDF detectors accept valid headers and reject SVG/HTML", () => {
    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const jpgBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const webpBytes = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
    ]);
    const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
    const svgBytes = new TextEncoder().encode("<svg><script>alert(1)</script></svg>");

    expect(detectImageFormat(pngBytes)).toBe("png");
    expect(detectImageFormat(jpgBytes)).toBe("jpeg");
    expect(detectImageFormat(webpBytes)).toBe("webp");
    expect(detectImageFormat(svgBytes)).toBeNull();
    expect(isValidPdfSignature(pdfBytes)).toBe(true);
    expect(isValidPdfSignature(svgBytes)).toBe(false);
  });

  it("Property M2: Path traversal & filename sanitizer never emits slashes or dots", () => {
    fc.assert(
      fc.property(fc.string({ minLength: 0, maxLength: 120 }), (raw) => {
        const slug = sanitizeMediaSlug(raw);
        expect(slug.length).toBeGreaterThan(0);
        expect(slug).not.toMatch(/[/\\.]|\.\./);

        const imgFolder = normalizeImageFolder(raw);
        expect(["hero", "categories", "products", "about", "articles", "uploads"]).toContain(
          imgFolder
        );

        const docFolder = normalizeDocFolder(raw);
        expect(["sds", "tds", "conduct", "uploads"]).toContain(docFolder);
      })
    );
  });

  it("Property M3: Google Maps embed parser extracts valid iframe src and blocks unsafe hosts", () => {
    const iframeHtml =
      '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3854.0993854613744!2d37.10056187480354!3d-1.0497470989401598!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x182f4f287ec8883f%3A0x5a14c56f156c15f0!2sKel%20Chemicals%20Limited!5e1!3m2!1sen!2ske!4v1796712196975!5m2!1sen!2ske" width="600" height="450"></iframe>';

    const extracted = extractGoogleMapEmbedUrl(iframeHtml);
    expect(extracted).toMatch(/^https:\/\/www\.google\.com\/maps\/embed\?/);

    expect(extractGoogleMapEmbedUrl("javascript:alert(1)")).toBeNull();
    expect(extractGoogleMapEmbedUrl("https://evil.example.com/maps/embed?pb=1")).toBeNull();
    expect(extractGoogleMapEmbedUrl("http://www.google.com/maps/embed?pb=1")).toBeNull();
  });

  it("Property M4: Article permalink legacySlugs prevent 404s across arbitrary slug renames", () => {
    const base: EditorialArticle = {
      id: "art-101",
      title: "Original Guide",
      slug: "original-slug",
      legacySlugs: [],
      excerpt: "Test excerpt",
      heroImageUrl: "/images/elab-logo.jpg",
      categorySlug: "cip-sip-sanitizers",
      tags: ["dairy"],
      relatedProductSlugs: [],
      blocks: [],
      status: "published",
      isFeatured: false,
      featuredForMenu: false,
      authorEmail: "admin@elabchemicals.com",
      authorName: "Admin",
      approvedByEmail: "admin@elabchemicals.com",
      publishedAt: "2026-12-09T08:00:00.000Z",
      socialPublishedAt: "2026-12-09T08:00:00.000Z",
      viewCountTotal: 0,
    };

    const renamed = mergeArticleLegacySlugs(base, {
      ...base,
      title: "Updated Guide Title",
      slug: "renamed-slug",
    });

    const viaOld = resolveArticleBySlugOrLegacy([renamed], "original-slug");
    expect(viaOld?.article.slug).toBe("renamed-slug");
    expect(viaOld?.isLegacyRedirect).toBe(true);

    const viaNew = resolveArticleBySlugOrLegacy([renamed], "renamed-slug");
    expect(viaNew?.article.id).toBe("art-101");
    expect(viaNew?.isLegacyRedirect).toBe(false);
  });

  it("Property M5: Dynamic Page Builder rejects all reserved core slugs and validates starter templates", () => {
    for (const reserved of RESERVED_PAGE_SLUGS) {
      const candidate = buildPageFromTemplate("about-split", "Reserved Test", reserved);
      expect(DynamicPageSchema.safeParse(candidate).success).toBe(false);
    }

    for (const tpl of [
      "about-split",
      "solutions-grid",
      "compliance-accordion",
      "campaign-landing",
    ] as const) {
      const page = buildPageFromTemplate(tpl, "Valid Page", `custom-${tpl}`);
      expect(DynamicPageSchema.safeParse(page).success).toBe(true);
    }
  });
});