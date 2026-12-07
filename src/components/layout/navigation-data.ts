export type MegaMenuKey = "solutions" | "industries";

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
    eyebrow: "HYGIENE & SANITATION",
    title: "Complete Chemical Programs",
    summary:
      "Formulated for food processors, dairy plants, hospitality, healthcare, and industrial water systems.",
    ctaLabel: "View all products",
    ctaHref: "/products",
    groups: [
      {
        heading: "HYGIENE & KITCHEN",
        items: [
          {
            id: "personal-hygiene",
            label: "Personal Hygiene",
            description: "Hand soaps, rubs & sanitizers",
            href: "/products?category=personal-hygiene",
            icon: "droplets",
            preview: {
              type: "product",
              badge: "FEATURED PRODUCT",
              title: "Alpur Hand Clean",
              codeOrMeta: "72001",
              summary: "Gentle antibacterial hand soap for food handling and clinical wash stations.",
              pills: ["0.5Ltrs", "5Ltrs", "20Ltrs"],
              href: "/products/alpur-hand-clean",
            },
          },
          {
            id: "warewashing",
            label: "Warewashing",
            description: "Dishwash detergents & rinse aids",
            href: "/products?category=warewashing",
            icon: "utensils",
            preview: {
              type: "product",
              badge: "FEATURED PRODUCT",
              title: "Pride Multiplus",
              codeOrMeta: "72006",
              summary: "Concentrated commercial dishwashing detergent for tunnel and hood machines.",
              pills: ["5Ltrs", "20Ltrs"],
              href: "/products/pride-multiplus",
            },
          },
          {
            id: "housekeeping",
            label: "Housekeeping",
            description: "Floor, glass & multi-surface care",
            href: "/products?category=housekeeping",
            icon: "sparkles",
            preview: {
              type: "product",
              badge: "FEATURED PRODUCT",
              title: "Drain-Max GC",
              codeOrMeta: "72019",
              summary: "Bio-enzymatic drain maintainer for commercial kitchens and processing floors.",
              pills: ["5Ltrs", "20Ltrs"],
              href: "/products/drain-max-gc",
            },
          },
          {
            id: "commercial-laundry",
            label: "Commercial Laundry",
            description: "Destainers, builders & softeners",
            href: "/products?category=commercial-laundry",
            icon: "shirt",
            preview: {
              type: "product",
              badge: "FEATURED PRODUCT",
              title: "Tidex Super 50",
              codeOrMeta: "72007",
              summary: "Built commercial laundry detergent safe for hospitality and hospital linen.",
              pills: ["20Ltrs", "20Kgs"],
              href: "/products/tidex-super-50",
            },
          },
        ],
      },
      {
        heading: "INDUSTRIAL & SPECIALTY",
        items: [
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
              summary: "Heavy-duty alkaline CIP detergent for dairy, brewery, and beverage lines.",
              pills: ["5Ltrs", "20Ltrs", "200Ltrs"],
              href: "/products/alkatex-g",
            },
          },
          {
            id: "foam-cleaning-cop",
            label: "Foam Cleaning (COP)",
            description: "High-cling foam detergents",
            href: "/products?category=foam-cleaning-cop",
            icon: "waves",
            preview: {
              type: "product",
              badge: "FEATURED PRODUCT",
              title: "Adox 19",
              codeOrMeta: "72013",
              summary: "Corrosion-inhibited alkaline foam detergent for tanks, conveyors, and walls.",
              pills: ["5Ltrs", "20Ltrs", "200Ltrs"],
              href: "/products/adox-19",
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
              summary: "Synthetic conveyor lubricant protecting PET, glass, and stainless chains.",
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
              summary: "Scale inhibitor and oxygen scavenger tailored to plant feedwater hardness.",
              pills: ["20Ltrs", "200Ltrs"],
              href: "/products/boilerguard-bg-63",
            },
          },
          {
            id: "drilling-additives",
            label: "Drilling Additives",
            description: "Industrial foamers & polymers",
            href: "/products?category=drilling-additives",
            icon: "drill",
            preview: {
              type: "product",
              badge: "FEATURED PRODUCT",
              title: "Drill Dex",
              codeOrMeta: "73001",
              summary: "High-stability drilling foamer engineered for borehole and geotechnical work.",
              pills: ["20Ltrs", "200Ltrs"],
              href: "/products/drill-dex",
            },
          },
          {
            id: "on-site-consultancy",
            label: "On-Site Consultancy",
            description: "Hygiene audits & dosing validation",
            href: "/contact?topic=audit",
            icon: "clipboardCheck",
            preview: {
              type: "article",
              badge: "TECHNICAL GUIDE",
              title: "Optimizing Dairy CIP Cycles",
              codeOrMeta: "GUIDE",
              summary: "Titration checks, CIP cycle validation, and cost-in-use benchmarking on site.",
              pills: ["Thika Lab", "Nationwide SLA"],
              href: "/blog/optimizing-dairy-cip-cycles",
            },
          },
        ],
      },
    ],
  },
  industries: {
    key: "industries",
    eyebrow: "INDUSTRIES WE SERVE",
    title: "Sector-Specific Compliance",
    summary:
      "ISO 22000, HACCP, and clinical infection-control chemistry backed by local stock SLAs.",
    ctaLabel: "Explore all sectors",
    ctaHref: "/products",
    groups: [
      {
        heading: "FOOD & INDUSTRIAL",
        items: [
          {
            id: "dairy-beverage",
            label: "Dairy & Beverage Processing",
            description: "CIP, PAA & conveyor lubrication",
            href: "/products?category=cip-sip-sanitizers",
            icon: "factory",
            preview: {
              type: "product",
              badge: "FEATURED PRODUCT",
              title: "Paraxyl LS",
              codeOrMeta: "72009",
              summary: "Peracetic acid terminal sanitizer for cold aseptic & pasteurizer circuits.",
              pills: ["5Ltrs", "20Ltrs", "200Ltrs"],
              href: "/products/paraxyl-ls",
            },
          },
          {
            id: "agriculture",
            label: "Meat, Poultry & Agri-Pack",
            description: "COP foam & bio-security",
            href: "/products?category=foam-cleaning-cop",
            icon: "tractor",
            preview: {
              type: "product",
              badge: "FEATURED PRODUCT",
              title: "Adox 19",
              codeOrMeta: "72013",
              summary: "Corrosion-inhibited alkaline foam cleaner for open-plant equipment.",
              pills: ["5Ltrs", "20Ltrs", "200Ltrs"],
              href: "/products/adox-19",
            },
          },
        ],
      },
      {
        heading: "INSTITUTIONAL & HEALTH",
        items: [
          {
            id: "hospitality",
            label: "Hotels, Catering & Institutions",
            description: "Kitchen, laundry & guest hygiene",
            href: "/products?category=warewashing",
            icon: "building2",
            preview: {
              type: "product",
              badge: "FEATURED PRODUCT",
              title: "Pride Multiplus",
              codeOrMeta: "72006",
              summary: "High-efficiency kitchen sanitation & low-cost-in-use laundry care.",
              pills: ["5Ltrs", "20Ltrs"],
              href: "/products/pride-multiplus",
            },
          },
          {
            id: "healthcare",
            label: "Hospitals & Clinics",
            description: "High-level disinfection & hand care",
            href: "/products?category=personal-hygiene",
            icon: "heartPulse",
            preview: {
              type: "product",
              badge: "FEATURED PRODUCT",
              title: "Alpur Hand Clean",
              codeOrMeta: "72001",
              summary: "Dermatologically tested clinical hand hygiene & ward surface disinfection.",
              pills: ["0.5Ltrs", "5Ltrs", "20Ltrs"],
              href: "/products/alpur-hand-clean",
            },
          },
        ],
      },
    ],
  },
};