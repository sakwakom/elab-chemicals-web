import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  Award,
  Check,
  Droplets,
  FlaskConical,
  GraduationCap,
  ShieldCheck,
  TrendingDown,
  Zap,
} from "lucide-react";
import { CodeOfConductReader } from "@/components/about/CodeOfConductReader";
import { PageShellSkeleton } from "@/components/ui/Skeleton";
import { getSiteConfig } from "@/features/admin/auth-store";

export async function generateMetadata(): Promise<Metadata> {
  const siteConfig = getSiteConfig();
  const ogImg =
    siteConfig.aboutStoryImageUrl ||
    siteConfig.aboutHeroImageUrl ||
    siteConfig.homeAboutImageUrl ||
    "/api/og/site?topic=about";

  return {
    title: "About Us & Code of Conduct | Elab Chemicals Ltd",
    description:
      "Over 30 years serving food & beverage processors, hospitality, healthcare, drilling, and institutions with Effective, Economical & Environmentally Friendly hygiene solutions.",
    openGraph: {
      title: "About Elab Chemicals Ltd — Precision Chemistry & 3Es",
      description:
        "Purpose, Vision, 7 Core Principles, WHY ELAB, and our 17-Principle Code of Conduct.",
      type: "website",
      siteName: "Elab Chemicals Ltd",
      images: [
        {
          url: ogImg,
          alt: siteConfig.aboutStoryImageAlt || "About Elab Chemicals Ltd",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "About Elab Chemicals Ltd — Precision Chemistry & 3Es",
      description:
        "Purpose, Vision, 7 Core Principles, and our 17-Principle Code of Conduct.",
      images: [ogImg],
    },
  };
}

const SEVEN_PRINCIPLES = [
  "We manage our operations with care to ensure good health of our people, their safety and developments",
  "We continuously improve outcomes to build bright future for generations to come",
  "We drive economic growth for our customers, employees, shareholders and communities by providing customers with quality products and services that create value and protects capital assets thereby delivering superior value.",
  "We strive to make the world Cleaner, Safer and protects the limited natural resources.",
  "We maintain safe processes that protects all stakeholders",
  "Socially, we advance social wellbeing of people",
  "We deliver all above Efficiently, Economically, and environmentally friendly manner (3Es).",
];

const OUTCOME_PILLARS = [
  { label: "Brand Protection", icon: "shield" },
  { label: "Water Savings", icon: "water" },
  { label: "Operational Excellence", icon: "award" },
  { label: "Staff Training", icon: "training" },
  { label: "Energy Savings", icon: "energy" },
  { label: "Cost Reduction", icon: "cost" },
] as const;

function OutcomeIcon({ kind }: { kind: (typeof OUTCOME_PILLARS)[number]["icon"] }) {
  const cls = "h-4 w-4 shrink-0 text-(--color-eco)";
  switch (kind) {
    case "shield":
      return <ShieldCheck className={cls} aria-hidden="true" />;
    case "water":
      return <Droplets className="h-4 w-4 shrink-0 text-(--color-brand-blue)" aria-hidden="true" />;
    case "award":
      return <Award className="h-4 w-4 shrink-0 text-(--color-primary)" aria-hidden="true" />;
    case "training":
      return <GraduationCap className="h-4 w-4 shrink-0 text-(--color-brand-navy)" aria-hidden="true" />;
    case "energy":
      return <Zap className={cls} aria-hidden="true" />;
    case "cost":
      return <TrendingDown className="h-4 w-4 shrink-0 text-(--color-primary)" aria-hidden="true" />;
  }
}

async function AboutPageContent() {
  await connection();
  const siteConfig = getSiteConfig();

  return (
    <div>
      {/* 1. WHO WE ARE — Blue Background Section */}
      <section className="bg-(--color-brand-navy) text-white">
        <div className="mx-auto grid max-w-360 items-center gap-8 px-6 py-12 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold tracking-wider text-[#93c5fd] uppercase">
              ABOUT ELAB CHEMICALS LTD · WHO WE ARE
            </p>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-4xl">
              Your Ideal Partner in Cleaning, Sanitation &amp; Hygiene
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#e6f0fa]">
              {siteConfig.aboutStory}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#cbd5e1]">
              We deliver comprehensive programs and services to the food and
              beverage processors, hospitality, healthcare, government and
              schools, commercial facilities, drilling fields and vehicle cleaning
              industries. For the clients, we customize products, advise them on
              chemical applications best practices, application equipment and
              programs to ensure they are satisfied with the cleaning and
              sanitation needs.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/products"
                data-hint="Explore 2026 chemical catalogue"
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-(--color-primary) px-5 text-sm font-semibold text-white hover:bg-(--color-primary-hover)"
              >
                Explore 2026 Catalogue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#code-of-conduct"
                data-hint="Read Elab 17-principle Code of Conduct"
                className="inline-flex min-h-11 items-center rounded-md border border-white/70 px-5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Read Code of Conduct
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            {siteConfig.aboutStoryImageUrl ? (
              <div className="relative h-72 overflow-hidden rounded-xl border border-white/20 bg-[#0b2e4f] shadow-lg">
                <Image
                  src={siteConfig.aboutStoryImageUrl}
                  alt={siteConfig.aboutStoryImageAlt || "Elab Chemicals team and office in Thika"}
                  fill
                  unoptimized={siteConfig.aboutStoryImageUrl.startsWith("https://")}
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-72 flex-col items-center justify-center rounded-xl border border-white/20 bg-white/10 p-6 text-center backdrop-blur-xs">
                <span className="rounded-md bg-(--color-eco) px-3 py-1 font-mono text-xs font-bold text-white">
                  THIKA PLANT &amp; HEAD OFFICE
                </span>
                <p className="mt-4 text-lg font-bold text-white">
                  Kenyatta Avenue, Munene Area
                </p>
                <p className="mt-1 text-sm text-[#e6f0fa]">
                  P.O. Box 1068 - 01000, Thika · Nationwide Field Specialists
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Purpose & Values + Vision + All 7 Principles */}
      <section className="mx-auto max-w-360 px-6 py-12 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-(--color-border) bg-(--color-surface) p-6">
            <p className="text-xs font-bold tracking-wider text-(--color-brand-blue) uppercase">
              PURPOSE &amp; VALUES
            </p>
            <h2 className="mt-2 text-xl font-bold text-(--color-text)">
              Clean, Safe &amp; Healthy Environment
            </h2>
            <p className="mt-3 text-base leading-relaxed text-(--color-muted)">
              Making our environment Clean, Safe and Healthy by providing highly
              formulated cleaning hygiene products and solutions that are
              Effective, Economical and Friendly to people and Environment.
            </p>
          </div>

          <div className="rounded-xl border border-(--color-border) bg-(--color-surface) p-6">
            <p className="text-xs font-bold tracking-wider text-(--color-eco) uppercase">
              VISION
            </p>
            <h2 className="mt-2 text-xl font-bold text-(--color-text)">
              World Class Quality &amp; Hygiene Leadership
            </h2>
            <p className="mt-3 text-base leading-relaxed text-(--color-muted)">
              To be a Global Brand by providing World Class Quality Products and
              Hygiene solutions that are economical, effective and friendly to
              the environment.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-(--color-border) bg-white p-6 sm:p-8">
          <p className="text-xs font-bold tracking-wider text-(--color-brand-navy) uppercase">
            OUR 7 CORE PRINCIPLES
          </p>
          <h2 className="mt-1 text-2xl font-bold text-(--color-text)">
            Principles Guiding Every Operation
          </h2>
          <ul className="mt-5 grid gap-3 md:grid-cols-2">
            {SEVEN_PRINCIPLES.map((principle, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-lg border border-(--color-border) bg-(--color-surface) p-4 text-sm text-(--color-text)"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-(--color-brand-navy) font-mono text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <span>{principle}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 3. Tagline Hero Banner + Overlapping Credibility Cards + WHY ELAB & THE WAY WE WORK */}
      <section className="bg-(--color-surface) pb-14">
        <div className="relative overflow-hidden bg-linear-to-r from-[#0c3254] via-[#134a7a] to-[#165b9c] text-white">
          {siteConfig.aboutHeroImageUrl && (
            <Image
              src={siteConfig.aboutHeroImageUrl}
              alt={siteConfig.aboutHeroImageAlt || "Elab Chemicals sustainable hygiene solutions"}
              fill
              unoptimized={siteConfig.aboutHeroImageUrl.startsWith("https://")}
              sizes="100vw"
              className="object-cover opacity-20"
            />
          )}
          <div className="relative z-10 mx-auto max-w-360 px-6 pt-12 pb-20 lg:px-8">
            <p className="text-xs font-bold tracking-wider text-[#4ade80] uppercase">
              OUR TAGLINE
            </p>
            <h2 className="mt-2 max-w-2xl text-2xl font-extrabold sm:text-4xl">
              Effective, Economical and Environmentally Friendly Hygiene Solutions
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-[#e6f0fa] sm:text-base">
              Delivering high-performance, sustainable hygiene systems and
              tailored chemical engineering that protect your operations, people,
              and the planet.
            </p>
            <Link
              href="/products"
              data-hint="Browse Elab chemical solutions"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-(--color-eco) px-6 text-sm font-bold text-white transition-opacity hover:opacity-95"
            >
              Explore Our Solutions
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="relative z-20 mx-auto -mt-12 grid max-w-360 gap-6 px-6 md:grid-cols-2 lg:px-8">
          <div className="rounded-2xl border border-(--color-border) bg-white p-6 shadow-md">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-(--color-eco)">
                <ShieldCheck className="h-7 w-7" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-(--color-text)">
                  Safety, Health &amp; Environment
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-(--color-muted)">
                  {[
                    "Resource Conservation & Waste Reduction",
                    "Stewardship of Natural Resources",
                    "Zero-Harm Workplace Safety & Compliance",
                    "Lowering Total Cost of Environmental Impact",
                    "Employee & Community Well-being",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-(--color-eco)"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-(--color-border) bg-white p-6 shadow-md">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-(--color-nav-active-bg) text-(--color-brand-navy)">
                <FlaskConical className="h-7 w-7" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold text-(--color-text)">
                    Expertise and Innovations
                  </h3>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-(--color-eco)">
                    30+ Years of Experience
                  </span>
                </div>
                <ul className="mt-3 space-y-2 text-sm text-(--color-muted)">
                  {[
                    "30+ Years Serving Industrial & Hygiene Sectors",
                    "On-Site Technical Service Experts & Scientists",
                    "Custom Chemical Formulations & Cutting-Edge R&D",
                    "Delivering Positive Economic, Social & Ecological Outcomes",
                    "Continuous Optimization and Performance Audits",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-(--color-eco)"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-12 grid max-w-360 items-start gap-8 px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-extrabold tracking-tight text-(--color-brand-navy)">
              WHY ELAB &amp;
              <br />
              THE WAY WE WORK
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-(--color-muted)">
              Competition requires each company to optimize its production
              efficiency at the lowest cost. Elab being a specialist in
              cleaning, sanitation, lubrication and general chemical
              applications, has the responsibility to ensure your processes
              function optimally—selecting appropriate chemistry, procedures,
              programs and advice to remove unnecessary supply chain costs while
              supplying tailor-made products and equipment.
            </p>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-3">
              {OUTCOME_PILLARS.map((pillar) => (
                <div
                  key={pillar.label}
                  className="flex items-center gap-2.5 rounded-xl border border-(--color-border) bg-white px-4 py-3 text-sm font-bold text-(--color-brand-navy) shadow-xs"
                >
                  <OutcomeIcon kind={pillar.icon} />
                  <span>{pillar.label}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-(--color-border) bg-white p-5 shadow-xs">
              <p className="font-mono text-xs font-bold tracking-wider text-(--color-brand-blue) uppercase">
                SERVICE LEVEL AGREEMENT (SLA) &amp; ON-SITE PARTNERSHIP
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div className="flex items-start gap-2">
                  <span className="rounded bg-(--color-surface-alt) px-1.5 py-0.5 font-mono text-xs font-bold text-(--color-brand-navy)">
                    01
                  </span>
                  <span className="text-xs font-semibold text-(--color-text)">
                    KPI-Driven SLA Partnership
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="rounded bg-(--color-surface-alt) px-1.5 py-0.5 font-mono text-xs font-bold text-(--color-brand-navy)">
                    02
                  </span>
                  <span className="text-xs font-semibold text-(--color-text)">
                    Frequent On-Site Visits &amp; Stock Support
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="rounded bg-(--color-surface-alt) px-1.5 py-0.5 font-mono text-xs font-bold text-(--color-brand-navy)">
                    03
                  </span>
                  <span className="text-xs font-semibold text-(--color-text)">
                    Rapid Challenge &amp; Solution Resolution
                  </span>
                </div>
              </div>
              <p className="mt-3 border-t border-(--color-surface-alt) pt-2.5 text-xs text-(--color-muted)">
                Continuous on-site presence ensuring rapid troubleshooting,
                dosing audits, and supply chain continuity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Pacer-Inspired Code of Conduct + View-Only Shareable PDF */}
      <CodeOfConductReader
        pdfUrl={siteConfig.codeOfConductPdfUrl}
        primaryPhone={siteConfig.primaryPhone}
        primaryEmail={siteConfig.primaryEmail}
      />
    </div>
  );
}

export default function AboutPage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <AboutPageContent />
    </Suspense>
  );
}