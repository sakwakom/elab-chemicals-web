export type MegaMenuKey = "solutions";

export type NavIconName =
  | "droplets"
  | "utensils"
  | "sparkles"
  | "shirt"
  | "shieldCheck"
  | "waves"
  | "cog"
  | "flaskConical"
  | "drill"
  | "clipboardCheck"
  | "factory"
  | "building2"
  | "heartPulse"
  | "tractor";

export interface MegaMenuSpotlight {
  type: "product" | "article";
  badge: string;
  title: string;
  codeOrMeta: string;
  summary: string;
  pills: string[];
  href: string;
}

export interface MegaMenuLinkItem {
  id: string;
  label: string;
  description: string;
  href: string;
  icon: NavIconName;
  preview: MegaMenuSpotlight;
}

export interface MegaMenuConfig {
  key: MegaMenuKey;
  eyebrow: string;
  title: string;
  summary: string;
  ctaLabel: string;
  ctaHref: string;
  groups: {
    heading: string;
    items: MegaMenuLinkItem[];
  }[];
}

export const MEGA_MENUS: Record<MegaMenuKey, MegaMenuConfig> = {
  solutions: {
    key: "solutions",
    eyebrow: "PRODUCT CATALOGUE",
    title: "Explore Product Categories",
    summary:
      "Formulated for food processors, dairy plants, hospitality, healthcare, and industrial water systems.",
    ctaLabel: "View all products",
    ctaHref: "/products",
    groups: [
      {
        heading: "PRODUCT CATEGORIES",
        items: [
          {
            id: "personal-hygiene",
            label: "Personal Hygiene & Housekeeping",
            description: "Hand soaps, rubs, sanitizers & surface care",
            href: "/products?category=personal-hygiene",
            icon: "droplets",
            preview: {
              type: "product",
              badge: "FEATURED PRODUCT",
              title: "Alpur Hand Clean",
              codeOrMeta: "72001",
              summary:
                "Gentle antibacterial hand soap for food handling and clinical wash stations.",
              pills: ["0.5Ltrs", "5Ltrs", "20Ltrs"],
              href: "/products/alpur-hand-clean",
            },
          },
          {
            id: "cip-sip-sanitizers",
            label: "CIP & SIP Sanitizers",
            description: "Alkaline, acid & PAA line cleaners",
            href: "/products?category=cip-sip-sanitizers",
            icon: "shieldCheck",
            preview: {
              type: "product",
              badge: "FEATURED PRODUCT",
              title: "Alkatex G",
              codeOrMeta: "72003",
              summary:
                "Heavy-duty alkaline CIP detergent for dairy, brewery, and beverage lines.",
              pills: ["5Ltrs", "20Ltrs", "200Ltrs"],
              href: "/products/alkatex-g",
            },
          },
          {
            id: "conveyor-lubricants",
            label: "Conveyor Lubricants",
            description: "Soap & silicone-free chain lubes",
            href: "/products?category=conveyor-lubricants",
            icon: "cog",
            preview: {
              type: "product",
              badge: "FEATURED PRODUCT",
              title: "Lubrasol SP",
              codeOrMeta: "72005",
              summary:
                "Synthetic conveyor lubricant protecting PET, glass, and stainless chains.",
              pills: ["20Ltrs", "200Ltrs"],
              href: "/products/lubrasol-sp",
            },
          },
          {
            id: "process-water-treatment",
            label: "Process Water Treatment",
            description: "Boilers, steam & cooling towers",
            href: "/products?category=process-water-treatment",
            icon: "flaskConical",
            preview: {
              type: "product",
              badge: "FEATURED PRODUCT",
              title: "Boilerguard BG 63",
              codeOrMeta: "72041",
              summary:
                "Scale inhibitor and oxygen scavenger tailored to plant feedwater hardness.",
              pills: ["20Ltrs", "200Ltrs"],
              href: "/products/boilerguard-bg-63",
            },
          },
        ],
      },
      {
        heading: "COMPANY",
        items: [
          {
            id: "code-of-conduct",
            label: "Code of Conduct",
            description: "Our principles & commitments",
            href: "/about#code-of-conduct",
            icon: "clipboardCheck",
            preview: {
              type: "article",
              badge: "COMPANY",
              title: "Elab Code of Conduct",
              codeOrMeta: "VALUES",
              summary:
                "Our principles on safety, environment, and ethical operations.",
              pills: ["Safety", "Environment"],
              href: "/about#code-of-conduct",
            },
          },
        ],
      },
    ],
  },
};