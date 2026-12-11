import { z } from "zod";
import { isSafeMediaUrl } from "./editorial";

export type PageTemplateId =
  | "about-split"
  | "solutions-grid"
  | "compliance-accordion"
  | "campaign-landing";

export const RESERVED_PAGE_SLUGS = new Set([
  "about",
  "admin",
  "api",
  "blog",
  "code-of-conduct",
  "contact",
  "news",
  "products",
  "robots.txt",
  "sitemap.xml",
  "healthz",
  "readyz",
]);

const safeUrlOrEmpty = z
  .string()
  .trim()
  .refine((v) => v === "" || isSafeMediaUrl(v), {
    message: "Media URL must start with / or https://.",
  });

export const DynamicPageBlockSchema = z.discriminatedUnion("type", [
  z.object({
    id: z.string().min(1),
    type: z.literal("richtext"),
    heading: z.string().trim().max(200),
    body: z.string().trim().max(10000),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("split-media"),
    eyebrow: z.string().trim().max(80),
    heading: z.string().trim().max(200),
    body: z.string().trim().max(4000),
    imageUrl: safeUrlOrEmpty,
    imageAlt: z.string().trim().max(200),
    imagePosition: z.enum(["left", "right"]),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("features-grid"),
    heading: z.string().trim().max(200),
    items: z
      .array(
        z.object({
          title: z.string().trim().min(1).max(120),
          description: z.string().trim().max(400),
          badge: z.string().trim().max(30),
        })
      )
      .max(12),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("faq-list"),
    heading: z.string().trim().max(200),
    items: z
      .array(
        z.object({
          question: z.string().trim().min(1).max(240),
          answer: z.string().trim().min(1).max(2000),
        })
      )
      .max(20),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("cta-banner"),
    heading: z.string().trim().min(1).max(200),
    subtitle: z.string().trim().max(400),
    buttonLabel: z.string().trim().min(1).max(80),
    buttonHref: z.string().trim().min(1).max(200),
    tone: z.enum(["eco", "navy", "crimson"]),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("product-showcase"),
    heading: z.string().trim().max(200),
    productSlugs: z.array(z.string().trim().min(1)).max(8),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("pdf-viewer"),
    heading: z.string().trim().max(200),
    pdfUrl: safeUrlOrEmpty,
    viewOnly: z.boolean().default(true),
  }),
]);

export const DynamicPageSchema = z.object({
  id: z.string().min(1),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens.")
    .refine((s) => !RESERVED_PAGE_SLUGS.has(s), {
      message: "That URL slug is reserved by a built-in page.",
    }),
  title: z.string().trim().min(2).max(160),
  metaDescription: z.string().trim().max(200),
  templateId: z.enum([
    "about-split",
    "solutions-grid",
    "compliance-accordion",
    "campaign-landing",
  ]),
  heroBadge: z.string().trim().max(80),
  heroTitle: z.string().trim().min(2).max(200),
  heroSubtitle: z.string().trim().max(400),
  heroImageUrl: safeUrlOrEmpty,
  status: z.enum(["draft", "published"]),
  blocks: z.array(DynamicPageBlockSchema),
  updatedAt: z.string().optional(),
});

export type DynamicPageBlock = z.infer<typeof DynamicPageBlockSchema>;
export type DynamicPage = z.infer<typeof DynamicPageSchema>;

export const PAGE_TEMPLATES: Array<{
  id: PageTemplateId;
  name: string;
  description: string;
}> = [
  {
    id: "about-split",
    name: "About / Story Split",
    description: "Navy hero + left/right photo split + key value cards + CTA banner.",
  },
  {
    id: "solutions-grid",
    name: "Solutions / Services Grid",
    description: "Hero banner + multi-card capability grid + featured product showcase.",
  },
  {
    id: "compliance-accordion",
    name: "Compliance & Policy Guide",
    description: "Hover/click expandable principles/FAQs + optional read-only PDF viewer.",
  },
  {
    id: "campaign-landing",
    name: "Campaign / Industry Landing",
    description: "High-conversion hero + featured products + direct audit CTA banner.",
  },
];

export function buildPageFromTemplate(
  templateId: PageTemplateId,
  title = "New Elab Page",
  slug = "new-page"
): DynamicPage {
  const id = `pg-${crypto.randomUUID().slice(0, 8)}`;

  switch (templateId) {
    case "about-split":
      return {
        id,
        slug,
        title,
        metaDescription: `${title} — Elab Chemicals Ltd`,
        templateId,
        heroBadge: "ELAB CHEMICALS LTD",
        heroTitle: title,
        heroSubtitle:
          "Effective, Economical & Environmentally Friendly industrial hygiene programs tailored to East African operations.",
        heroImageUrl: "",
        status: "draft",
        blocks: [
          {
            id: `blk-${crypto.randomUUID().slice(0, 6)}`,
            type: "split-media",
            eyebrow: "OVERVIEW",
            heading: "Precision Chemistry & Technical Partnership",
            body: "Add your narrative copy here describing your department, certification, or partnership program.",
            imageUrl:
              "/images/hero/elab-chemicals-industrial-hygiene-sanitation-kenya-v2.webp",
            imageAlt: title,
            imagePosition: "right",
          },
          {
            id: `blk-${crypto.randomUUID().slice(0, 6)}`,
            type: "features-grid",
            heading: "Key Highlights",
            items: [
              {
                badge: "01",
                title: "ISO 22000 & HACCP Aligned",
                description: "Formulated to pass stringent food & clinical hygiene audits.",
              },
              {
                badge: "02",
                title: "On-Site Validation",
                description: "Supported by our Thika laboratory and technical field engineers.",
              },
            ],
          },
        ],
      };

    case "solutions-grid":
      return {
        id,
        slug,
        title,
        metaDescription: `${title} — Solutions by Elab Chemicals Ltd`,
        templateId,
        heroBadge: "INDUSTRIAL SOLUTIONS",
        heroTitle: title,
        heroSubtitle:
          "Standardized chemical programs with validated dosing and safe surface compatibility.",
        heroImageUrl: "",
        status: "draft",
        blocks: [
          {
            id: `blk-${crypto.randomUUID().slice(0, 6)}`,
            type: "features-grid",
            heading: "Program Capabilities",
            items: [
              {
                badge: "CIP",
                title: "Closed-Line Sanitation",
                description: "Hard-water tolerant alkaline, acid, and PAA sanitizers.",
              },
              {
                badge: "COP",
                title: "Open-Plant Foam",
                description: "Corrosion-inhibited foam detergents for walls and conveyors.",
              },
              {
                badge: "H2O",
                title: "Water Conditioning",
                description: "Scale, corrosion, and biological control for boilers & towers.",
              },
            ],
          },
          {
            id: `blk-${crypto.randomUUID().slice(0, 6)}`,
            type: "product-showcase",
            heading: "Recommended Formulations",
            productSlugs: ["alkatex-g", "paraxyl-ls", "adox-19"],
          },
        ],
      };

    case "compliance-accordion":
      return {
        id,
        slug,
        title,
        metaDescription: `${title} — Compliance & Technical Standards`,
        templateId,
        heroBadge: "COMPLIANCE & STANDARDS",
        heroTitle: title,
        heroSubtitle:
          "Structured guidelines, safety protocols, and official documentation.",
        heroImageUrl: "",
        status: "draft",
        blocks: [
          {
            id: `blk-${crypto.randomUUID().slice(0, 6)}`,
            type: "faq-list",
            heading: "Key Standards & Guidelines",
            items: [
              {
                question: "01. Workplace Health, Safety & PPE Compliance",
                answer:
                  "All personnel handling concentrated detergents or sanitizers must wear appropriate chemical goggles, gloves, and protective footwear per the product SDS.",
              },
              {
                question: "02. Audit & Titration Documentation",
                answer:
                  "Our field team maintains scheduled titration logs to verify working solution concentrations during every CIP and sanitation shift.",
              },
            ],
          },
          {
            id: `blk-${crypto.randomUUID().slice(0, 6)}`,
            type: "pdf-viewer",
            heading: "Official Policy / Certificate Document",
            pdfUrl: "",
            viewOnly: true,
          },
        ],
      };

    case "campaign-landing":
      return {
        id,
        slug,
        title,
        metaDescription: `${title} — Elab Chemicals Ltd`,
        templateId,
        heroBadge: "FEATURED PROGRAM",
        heroTitle: title,
        heroSubtitle:
          "Lower your facility's water, energy, and chemical cost-in-use with an on-site Elab walkthrough.",
        heroImageUrl: "",
        status: "draft",
        blocks: [
          {
            id: `blk-${crypto.randomUUID().slice(0, 6)}`,
            type: "product-showcase",
            heading: "Featured Products in This Program",
            productSlugs: ["alkatex-g", "lubrasol-sp", "boilerguard-bg-63"],
          },
          {
            id: `blk-${crypto.randomUUID().slice(0, 6)}`,
            type: "cta-banner",
            heading: "Book a Free On-Site Technical Walkthrough",
            subtitle:
              "Our Thika laboratory engineers will benchmark your current dosing and deliver a cost-saving plan.",
            buttonLabel: "Book Site Audit",
            buttonHref: "/contact?topic=audit",
            tone: "eco",
          },
        ],
      };
  }
}