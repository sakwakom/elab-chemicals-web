import { HERO_SLIDES, type HeroSlide } from "@/components/home/home-data";
import { UNIFIED_CATEGORIES, type UnifiedCategory } from "@/features/catalog/taxonomy";

export interface BranchLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  googleMapEmbedUrl?: string;
}

export interface MegaMenuSpotlightRule {
  categorySlug: string;
  type: "product" | "article";
  targetSlug: string;
}

export interface NavSubSubItem {
  id: string;
  label: string;
  href: string;
}

export interface NavSubItem {
  id: string;
  label: string;
  description?: string;
  href: string;
  group?: string;
  icon?: string;
  children?: NavSubSubItem[];
}

export interface NavMenuItem {
  id: string;
  label: string;
  href: string;
  eyebrow?: string;
  summary?: string;
  ctaLabel?: string;
  ctaHref?: string;
  subItems?: NavSubItem[];
}

export interface SiteConfig {
  blogEnabled: boolean;
  logoUrl: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroSlides: HeroSlide[];
  homeAboutImageUrl: string;
  homeAboutImageAlt: string;
  aboutStory: string;
  aboutHeroImageUrl: string;
  aboutHeroImageAlt: string;
  aboutStoryImageUrl: string;
  aboutStoryImageAlt: string;
  codeOfConductPdfUrl: string | null;
  gaMeasurementId: string;
  primaryPhone: string;
  primaryEmail: string;
  whatsappNumber: string;
  branches: BranchLocation[];
  categories: UnifiedCategory[];
  menuSpotlights: MegaMenuSpotlightRule[];
  navMenu: NavMenuItem[];
}

export const DEFAULT_NAV_MENU: NavMenuItem[] = [
  { id: "home", label: "Home", href: "/" },
  {
    id: "products",
    label: "Products",
    href: "/products",
    eyebrow: "HYGIENE & SANITATION",
    summary:
      "Formulated for food processors, dairy plants, hospitality, healthcare, and industrial water systems.",
    ctaLabel: "View all products",
    ctaHref: "/products",
    subItems: [
      {
        id: "personal-hygiene",
        label: "Personal Hygiene & Housekeeping",
        description: "Hand soaps, rubs, warewashing & multi-surface care",
        href: "/products?category=personal-hygiene",
        group: "PRODUCT CATEGORIES",
        icon: "droplets",
        children: [
          { id: "sub-hand", label: "Personal Hygiene", href: "/products?category=personal-hygiene" },
          { id: "sub-warewash", label: "Warewashing", href: "/products?category=warewashing" },
          { id: "sub-housekeep", label: "Housekeeping", href: "/products?category=housekeeping" },
          { id: "sub-laundry", label: "Commercial Laundry", href: "/products?category=commercial-laundry" },
        ],
      },
      {
        id: "cip-sip-sanitizers",
        label: "CIP & SIP Sanitizers",
        description: "Alkaline, acid & PAA line cleaners",
        href: "/products?category=cip-sip-sanitizers",
        group: "PRODUCT CATEGORIES",
        icon: "shieldCheck",
        children: [
          { id: "sub-cop", label: "Foam Cleaning (COP)", href: "/products?category=foam-cleaning-cop" },
        ],
      },
      {
        id: "conveyor-lubricants",
        label: "Conveyor Lubricants",
        description: "Soap & silicone-free chain lubes",
        href: "/products?category=conveyor-lubricants",
        group: "PRODUCT CATEGORIES",
        icon: "cog",
      },
      {
        id: "process-water-treatment",
        label: "Process Water Treatment",
        description: "Boilers, steam & cooling towers",
        href: "/products?category=process-water-treatment",
        group: "PRODUCT CATEGORIES",
        icon: "flaskConical",
      },
      {
        id: "code-of-conduct",
        label: "Code of Conduct",
        description: "Elab 17 ethical & HSE principles",
        href: "/about#code-of-conduct",
        group: "COMPANY",
        icon: "clipboardCheck",
      },
    ],
  },
  { id: "about", label: "About Us", href: "/about" },
  { id: "blog", label: "Blog", href: "/blog" },
  { id: "contact", label: "Contact", href: "/contact" },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  blogEnabled: true,
  logoUrl: "/images/elab-logo.jpg",
  heroHeadline:
    "Effective, Economical & Environmentally Friendly Hygiene Solutions",
  heroSubheadline:
    "Tailor-made industrial chemicals, CIP/SIP sanitation, and on-site technical programs engineered for food & beverage, hospitality, and healthcare.",
  heroSlides: [...HERO_SLIDES],
  homeAboutImageUrl: "",
  homeAboutImageAlt: "Elab Chemicals Ltd manufacturing plant and analytical laboratory in Thika",
  aboutStory:
    "Elab Chemicals Ltd is a Manufacturing Company serving food industries and institutions with Cleaning, Sanitation, food safety and infection control, process water treatment products and Chemical application consultancy services.",
  aboutHeroImageUrl: "",
  aboutHeroImageAlt: "Elab Chemicals Ltd industrial hygiene and sustainable sanitation",
  aboutStoryImageUrl: "",
  aboutStoryImageAlt: "Elab Chemicals Ltd team and office in Thika, Munene Area",
  codeOfConductPdfUrl: null,
  gaMeasurementId: "",
  primaryPhone: "+254 (0) 705 789 408",
  primaryEmail: "info@elabchemicals.com",
  whatsappNumber: "254705789408",
  branches: [
    {
      id: "thika-hq",
      name: "Thika Head Office & Lab",
      address: "Kenyatta Avenue, Munene Area, P.O. Box 1068 - 01000",
      city: "Thika, Kenya",
      phone: "+254 (0) 705 789 408",
      email: "info@elabchemicals.com",
      googleMapEmbedUrl: "",
    },
  ],
  categories: [...UNIFIED_CATEGORIES],
  menuSpotlights: [
    { categorySlug: "cip-sip-sanitizers", type: "product", targetSlug: "alkatex-g" },
    { categorySlug: "personal-hygiene", type: "product", targetSlug: "alpur-hand-clean" },
    { categorySlug: "conveyor-lubricants", type: "product", targetSlug: "lubrasol-sp" },
    { categorySlug: "process-water-treatment", type: "product", targetSlug: "boilerguard-bg-63" },
  ],
  navMenu: structuredClone(DEFAULT_NAV_MENU),
};