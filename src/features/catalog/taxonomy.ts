export interface UnifiedCategory {
  id: string;
  slug: string;
  name: string;
  group: "HYGIENE & KITCHEN" | "INDUSTRIAL & SPECIALTY";
  division: string;
  description: string;
  imageUrl?: string;
  imageAlt?: string;
}

export const UNIFIED_CATEGORIES: UnifiedCategory[] = [
  {
    id: "personal-hygiene",
    slug: "personal-hygiene",
    name: "Personal Hygiene",
    group: "HYGIENE & KITCHEN",
    division: "A] Personal Hygiene & House-keeping",
    description: "Hand soaps, rubs & sanitizers",
    imageUrl:
      "/images/categories/antibacterial-hand-soap-sanitizer-personal-hygiene.webp",
    imageAlt: "Hygienic antibacterial hand sanitizer and liquid soap dispenser",
  },
  {
    id: "warewashing",
    slug: "warewashing",
    name: "Warewashing",
    group: "HYGIENE & KITCHEN",
    division: "A] Personal Hygiene & House-keeping",
    description: "Dishwash detergents & rinse aids",
    imageUrl:
      "/images/categories/commercial-kitchen-warewashing-detergent-kenya.webp",
    imageAlt: "Commercial kitchen warewashing and glassware sanitation",
  },
  {
    id: "housekeeping",
    slug: "housekeeping",
    name: "Housekeeping",
    group: "HYGIENE & KITCHEN",
    division: "A] Personal Hygiene & House-keeping",
    description: "Floor, glass & multi-surface care",
    imageUrl:
      "/images/categories/commercial-floor-carpet-housekeeping-cleaner.webp",
    imageAlt: "Commercial floor and carpet housekeeping cleaning equipment",
  },
  {
    id: "commercial-laundry",
    slug: "commercial-laundry",
    name: "Commercial Laundry",
    group: "HYGIENE & KITCHEN",
    division: "F] Laundry",
    description: "Destainers, builders & softeners",
    imageUrl:
      "/images/categories/commercial-hospitality-laundry-detergents.webp",
    imageAlt: "Commercial front-loading hospitality and hospital laundry washers",
  },
  {
    id: "cip-sip-sanitizers",
    slug: "cip-sip-sanitizers",
    name: "CIP & SIP Sanitizers",
    group: "INDUSTRIAL & SPECIALTY",
    division: "B] Cleaning-In-Place & Sterilization-In-Place",
    description: "Alkaline, acid & PAA line cleaners",
    imageUrl:
      "/images/categories/dairy-brewery-cip-sip-stainless-tanks-sanitizer.webp",
    imageAlt: "Stainless steel dairy and brewery CIP processing tanks",
  },
  {
    id: "foam-cleaning-cop",
    slug: "foam-cleaning-cop",
    name: "Foam Cleaning (COP)",
    group: "INDUSTRIAL & SPECIALTY",
    division: "D] Foam Cleaning - Cleaning Out Of Place",
    description: "High-cling foam detergents",
  },
  {
    id: "conveyor-lubricants",
    slug: "conveyor-lubricants",
    name: "Conveyor Lubricants",
    group: "INDUSTRIAL & SPECIALTY",
    division: "C] Conveyor Lubricants",
    description: "Soap & silicone-free chain lubes",
    imageUrl:
      "/images/categories/food-grade-conveyor-chain-lubricants-kenya.webp",
    imageAlt: "Industrial conveyor chain lubrication application",
  },
  {
    id: "process-water-treatment",
    slug: "process-water-treatment",
    name: "Process Water Treatment",
    group: "INDUSTRIAL & SPECIALTY",
    division: "G] Process Water Treatment Products",
    description: "Boilers, steam & cooling towers",
    imageUrl:
      "/images/categories/industrial-boiler-cooling-water-treatment-lab.webp",
    imageAlt: "Laboratory feedwater testing beaker and titration station",
  },
  {
    id: "drilling-additives",
    slug: "drilling-additives",
    name: "Drilling Additives",
    group: "INDUSTRIAL & SPECIALTY",
    division: "E] Drilling Industry",
    description: "Industrial drilling foamers & polymers",
  },
  {
    id: "on-site-consultancy",
    slug: "on-site-consultancy",
    name: "On-Site Consultancy",
    group: "INDUSTRIAL & SPECIALTY",
    division: "H] Chemical Application Consultancy",
    description: "Hygiene audits & dosing validation",
  },
];

export const UNIFIED_TAGS = [
  "dairy",
  "brewery",
  "stainless-steel",
  "biofilm",
  "scale-removal",
  "food-safety",
  "cost-optimization",
  "hospitality",
  "water-treatment",
] as const;