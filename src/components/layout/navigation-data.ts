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

export interface MegaMenuLinkItem {
  id: string;
  label: string;
  description: string;
  href: string;
  icon: NavIconName;
  preview: {
    title: string;
    code: string;
    summary: string;
    packs: string[];
    href: string;
  };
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
              title: "Alpur Hand Clean",
              code: "71004",
              summary: "Gentle antibacterial hand soap for food handling and clinical wash stations.",
              packs: ["0.5Ltrs", "5Ltrs", "20Ltrs"],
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
              title: "Pride Multiplus",
              code: "71012",
              summary: "Concentrated commercial dishwashing detergent for tunnel and hood machines.",
              packs: ["5Ltrs", "20Ltrs"],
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
              title: "Drain-Max GC",
              code: "72022",
              summary: "Bio-enzymatic drain maintainer for commercial kitchens and processing floors.",
              packs: ["5Ltrs", "20Ltrs"],
              href: "/products/drain-max-gc",
            },
          },
          {
            id: "commercial-laundry",
            label: "Commercial Laundry",
            description: "Destainers, builders & softeners",
            href: "/products?category=laundry",
            icon: "shirt",
            preview: {
              title: "Adox Destainer",
              code: "71028",
              summary: "Oxygenated fabric brightener safe for hospitality linen and hospital textiles.",
              packs: ["20Ltrs", "20Kgs"],
              href: "/products/adox-destainer",
            },
          },
        ],
      },
      {
        heading: "INDUSTRIAL & SPECIALTY",
        items: [
          {
            id: "cip-sip",
            label: "CIP & SIP Sanitizers",
            description: "Alkaline, acid & PAA line cleaners",
            href: "/products?category=cip-sip",
            icon: "shieldCheck",
            preview: {
              title: "Alkatex G",
              code: "72003",
              summary: "Heavy-duty alkaline CIP detergent for dairy, brewery, and beverage lines.",
              packs: ["5Ltrs", "20Ltrs", "200Ltrs"],
              href: "/products/alkatex-g",
            },
          },
          {
            id: "foam-cleaning",
            label: "Foam Cleaning (COP)",
            description: "High-cling foam detergents",
            href: "/products?category=foam-cop",
            icon: "waves",
            preview: {
              title: "HC Duo",
              code: "72011",
              summary: "Chlorinated high-foam alkaline cleaner for slaughterhouses and open plant.",
              packs: ["5Ltrs", "20Ltrs"],
              href: "/products/hc-duo",
            },
          },
          {
            id: "conveyor-lubes",
            label: "Conveyor Lubricants",
            description: "Soap & silicone-free chain lubes",
            href: "/products?category=conveyor-lubricants",
            icon: "cog",
            preview: {
              title: "Lubrasol SP",
              code: "72031",
              summary: "Synthetic conveyor lubricant protecting PET, glass, and stainless chains.",
              packs: ["20Ltrs", "200Ltrs"],
              href: "/products/lubrasol-sp",
            },
          },
          {
            id: "water-treatment",
            label: "Process Water Treatment",
            description: "Boilers, steam & cooling towers",
            href: "/products?category=water-treatment",
            icon: "flaskConical",
            preview: {
              title: "Boilerguard BG 63",
              code: "72041",
              summary: "Scale inhibitor and oxygen scavenger tailored to plant feedwater hardness.",
              packs: ["20Ltrs", "Custom"],
              href: "/products/boilerguard-bg-63",
            },
          },
          {
            id: "drilling-additives",
            label: "Drilling Additives",
            description: "Industrial foamers & polymers",
            href: "/products?category=drilling",
            icon: "drill",
            preview: {
              title: "Elab BoreFoam",
              code: "73002",
              summary: "High-stability drilling foamer engineered for borehole and geotechnical work.",
              packs: ["20Ltrs", "200Ltrs"],
              href: "/products/elab-borefoam",
            },
          },
          {
            id: "consultancy",
            label: "On-Site Consultancy",
            description: "Hygiene audits & dosing validation",
            href: "/contact?topic=audit",
            icon: "clipboardCheck",
            preview: {
              title: "Free Site Hygiene Audit",
              code: "SLA-3E",
              summary: "Titration checks, CIP cycle validation, and cost-in-use benchmarking on site.",
              packs: ["Thika", "Nationwide"],
              href: "/contact?topic=audit",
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
            href: "/products?industry=dairy-beverage",
            icon: "factory",
            preview: {
              title: "Paraxyl LS",
              code: "72019",
              summary: "Peracetic acid terminal sanitizer for cold aseptic & pasteurizer circuits.",
              packs: ["5Ltrs", "20Ltrs", "200Ltrs"],
              href: "/products/paraxyl-ls",
            },
          },
          {
            id: "agriculture",
            label: "Meat, Poultry & Agri-Pack",
            description: "COP foam & bio-security",
            href: "/products?industry=agri-pack",
            icon: "tractor",
            preview: {
              title: "DryTexx SP10",
              code: "72014",
              summary: "Fast-evaporating sanitizer for low-moisture processing and dry packing zones.",
              packs: ["5Ltrs", "20Ltrs"],
              href: "/products/drytexx-sp10",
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
            href: "/products?industry=hospitality",
            icon: "building2",
            preview: {
              title: "Pride Multiplus",
              code: "71012",
              summary: "High-efficiency kitchen sanitation & low-cost-in-use laundry care.",
              packs: ["5Ltrs", "20Ltrs"],
              href: "/products/pride-multiplus",
            },
          },
          {
            id: "healthcare",
            label: "Hospitals & Clinics",
            description: "High-level disinfection & hand care",
            href: "/products?industry=healthcare",
            icon: "heartPulse",
            preview: {
              title: "Alpur Hand Clean",
              code: "71004",
              summary: "Dermatologically tested clinical hand hygiene & ward surface disinfection.",
              packs: ["0.5Ltrs", "5Ltrs", "20Ltrs"],
              href: "/products/alpur-hand-clean",
            },
          },
        ],
      },
    ],
  },
};