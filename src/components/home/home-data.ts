export interface HeroSlide {
  id: string;
  badge: string;
  headline: string;
  subheadline: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  visualTag: string;
}

export interface ProductCategoryCard {
  id: string;
  title: string;
  description: string;
  href: string;
  badge: string;
  tone: "blue" | "navy" | "green" | "amber";
}

export interface ValuePillar {
  title: string;
  description: string;
  tag: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-3es",
    badge: "30+ YEARS INDUSTRIAL HYGIENE",
    headline: "Effective, Economical & Environmentally Friendly Hygiene Solutions",
    subheadline:
      "Tailor-made industrial chemicals, CIP/SIP sanitation, and on-site technical programs engineered for food & beverage, hospitality, and healthcare.",
    primaryCtaLabel: "Explore Product Catalogue",
    primaryCtaHref: "/products",
    secondaryCtaLabel: "Book a Free Site Audit",
    secondaryCtaHref: "/contact?topic=audit",
    visualTag: "CIP / SIP · ISO 22000",
  },
  {
    id: "slide-cip",
    badge: "DAIRY, BREWERY & BEVERAGE CIP",
    headline: "Precision CIP & Peracetic Acid Sanitation With Lower Cost-in-Use",
    subheadline:
      "Hard-water tolerant alkaline cleaners (Alkatex G) and terminal PAA sanitizers (Paraxyl LS) validated by on-site titration audits.",
    primaryCtaLabel: "View CIP & SIP Range",
    primaryCtaHref: "/products?category=cip-sip-sanitizers",
   secondaryCtaLabel: "View Alkatex G Specs",
    secondaryCtaHref: "/products/alkatex-g",
    visualTag: "ALKATEX G · PARAXYL LS",
  },
  {
    id: "slide-water",
    badge: "PROCESS WATER TREATMENT",
    headline: "Protect Boilers, Steam Lines & Cooling Towers From Scale & Corrosion",
    subheadline:
      "Custom dosage programs with Boilerguard BG 63, Steamguard 301, and Biotreat biocides backed by lab water analysis.",
    primaryCtaLabel: "Explore Water Treatment",
    primaryCtaHref: "/products?category=process-water-treatment",
    secondaryCtaLabel: "Book Water Assessment",
    secondaryCtaHref: "/contact?topic=water-audit",
    visualTag: "BOILERGUARD · BIOTREAT",
  },
];

export const CATEGORY_CARDS: ProductCategoryCard[] = [
  {
    id: "personal-hygiene",
    title: "Personal Hygiene & Housekeeping",
    description:
      "Antibacterial hand soaps, alcohol rubs, and food-safe surface cleaners.",
    href: "/products?category=personal-hygiene",
    badge: "Alpur · Handsant",
    tone: "blue",
  },
  {
    id: "warewashing",
    title: "Warewashing & Kitchen Care",
    description:
      "Concentrated machine dishwash detergents, rinse aids, and drain maintainers.",
    href: "/products?category=warewashing",
    badge: "Pride Multiplus · Drain-Max GC",
    tone: "navy",
  },
  {
    id: "cip-sip",
    title: "CIP & SIP Sanitizers",
    description:
      "Caustic alkaline, acid descalers, and peracetic acid closed-line sanitizers.",
    href: "/products?category=cip-sip-sanitizers",
    badge: "Alkatex G · Supacid PN",
    tone: "blue",
  },
  {
    id: "conveyor-lubricants",
    title: "Conveyor Lubricants",
    description:
      "Soap and silicone-free synthetic lubrication for PET, glass, and crate lines.",
    href: "/products?category=conveyor-lubricants",
    badge: "Lubrasol SP",
    tone: "amber",
  },
  {
    id: "water-treatment",
    title: "Process Water Treatment",
    description:
      "Boiler scale/oxygen scavengers, condensate protection, and cooling biocides.",
    href: "/products?category=process-water-treatment",
    badge: "Boilerguard · Biotreat",
    tone: "green",
  },
  {
    id: "laundry",
    title: "Commercial Laundry",
    description:
      "Oxygenated destainers, mainwash builders, and fabric softeners for hospitality.",
    href: "/products?category=commercial-laundry",
    badge: "Adox · Alkali Boost",
    tone: "navy",
  },
];

export const WHY_CHOOSE_ELAB: ValuePillar[] = [
  {
    tag: "30+",
    title: "30+ Years Scientific Expertise",
    description:
      "Validated hygiene protocols supporting HACCP, ISO 22000, and clinical audits.",
  },
  {
    tag: "LAB",
    title: "Tailor-Made Formulations",
    description:
      "Blended for local water hardness, soil loads, and stainless/PET surface safety.",
  },
  {
    tag: "SLA",
    title: "On-Site Service & Stock SLAs",
    description:
      "Scheduled technician visits, dosing calibration, and reliable Thika dispatch.",
  },
  {
    tag: "3Es",
    title: "Water & Energy Savings",
    description:
      "Optimal water-to-product ratios that reduce rinse cycles and lower cost-in-use.",
  },
];

export const BLOG_POSTS = {
  featured: {
    tag: "FEATURED · DEC 2026",
    title: "Optimizing Dairy CIP Cycles to Cut Water & Energy Costs by 22%",
    excerpt:
      "How automated conductivity dosing and Alkatex G titration checks cut thermal rinse loss in East African milk plants.",
    href: "/blog/optimizing-dairy-cip-cycles",
  },
  recent: [
    {
      meta: "NOV 2026 · SANITIZERS",
      title: "Safe Quat vs. Peracetic Acid Terminal Sanitization",
      href: "/blog/quat-vs-paa-sanitization",
    },
    {
      meta: "OCT 2026 · WATER TREATMENT",
      title: "Preventing Boiler Scale & Oxygen Pitting in Steam Plants",
      href: "/blog/preventing-boiler-scale",
    },
  ],
  trending: [
    { label: "5-Step CIP Validation Checklist", href: "/blog/cip-validation" },
    { label: "Boiler Scale & Steam Purity Guide", href: "/blog/boiler-scale-guide" },
    { label: "Food-Grade Hand Hygiene Protocols", href: "/blog/hand-hygiene-protocols" },
  ],
};