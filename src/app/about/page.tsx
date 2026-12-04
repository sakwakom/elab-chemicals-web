import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CodeOfConductReader } from "@/components/about/CodeOfConductReader";

const CORE_CARDS = [
  {
    title: "Purpose & Values",
    body: "Protecting food safety, clinical hygiene, and industrial plant uptime through accountable chemical science.",
    accent: "text-[var(--color-brand-navy)]",
  },
  {
    title: "Global Brand Vision",
    body: "To be East and Central Africa's most trusted specialist partner in industrial sanitation and water treatment.",
    accent: "text-[var(--color-brand-blue)]",
  },
  {
    title: "7 Core Principles",
    body: "Integrity, Safety First, Scientific Rigor, Cost-in-Use Value, Sustainability, Speed, and Customer Partnership.",
    accent: "text-[var(--color-brand-navy)]",
  },
  {
    title: "Safety, Health & Environment",
    body: "Biodegradable surfactant choices, GHS-compliant labeling, and responsible plant effluent advisory.",
    accent: "text-[var(--color-eco)]",
  },
  {
    title: "Expertise & Innovations",
    body: "In-house Thika laboratory supporting titration audits, CIP cycle optimization, and boiler water profiling.",
    accent: "text-[var(--color-brand-blue)]",
  },
];

export default function AboutPage() {
  return (
    <div>
      {/* Section 1: Industrial Tank Hero Banner */}
      <section className="bg-[var(--color-brand-navy)] text-white">
        <div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-8 lg:py-16">
          <p className="text-xs font-bold tracking-wider text-[#93c5fd] uppercase">
            ABOUT ELAB CHEMICALS LTD
          </p>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-4xl">
            Precision Chemistry, Trusted Expertise
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#e6f0fa]">
            Over 30 years of Kenyan manufacturing, analytical lab validation, and
            ethical governance across food processing, hospitality, healthcare, and
            water treatment.
          </p>
        </div>
      </section>

      {/* The Elab Story */}
      <section className="mx-auto grid max-w-[1440px] items-center gap-8 px-6 py-12 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7">
          <h2 className="text-2xl font-bold text-[var(--color-text)]">
            The Elab Story
          </h2>
          <p className="mt-3 text-base text-[var(--color-muted)]">
            Headquartered in Thika, Munene Area since 1995, Elab Chemicals Ltd
            designs and manufactures specialized cleaning, disinfection, and water
            conditioning programs tailored to East African plant conditions.
          </p>
          <p className="mt-3 text-base text-[var(--color-muted)]">
            Every product and service is built around our{" "}
            <strong className="font-semibold text-[var(--color-text)]">3Es</strong>{" "}
            promise—<strong className="font-semibold">Effective</strong> microbial
            and soil control,{" "}
            <strong className="font-semibold">Economical</strong> cost-in-use, and{" "}
            <strong className="font-semibold">Environmentally Friendly</strong>{" "}
            formulations.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-[var(--color-primary)] px-5 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)]"
            >
              Explore 2026 Catalogue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="#code-of-conduct"
              className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[var(--color-brand-blue)] px-5 text-sm font-semibold text-[var(--color-brand-blue)] hover:bg-[var(--color-nav-active-bg)]"
            >
              Read Code of Conduct
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="flex h-60 flex-col items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface-alt)] p-6 text-center">
            <span className="rounded-[6px] bg-[var(--color-brand-navy)] px-3 py-1 font-mono text-xs font-bold text-white">
              SINCE 1995 · THIKA, KENYA
            </span>
            <p className="mt-4 text-base font-bold text-[var(--color-brand-navy)]">
              Blending, Quality Lab &amp; Technical Field Engineers
            </p>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Kenyatta Avenue, Munene Area · Nationwide SLA Dispatch
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Purpose, Vision & Core Principles */}
      <section className="mx-auto max-w-[1440px] px-6 pb-12 lg:px-8">
        <h2 className="text-2xl font-bold text-[var(--color-text)]">
          Purpose, Vision &amp; Core Principles
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CORE_CARDS.map((card) => (
            <div
              key={card.title}
              className="rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
            >
              <h3 className={`text-base font-bold ${card.accent}`}>{card.title}</h3>
              <p className="mt-2 text-sm text-[var(--color-muted)]">{card.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Single Non-Duplicated Code of Conduct */}
      <CodeOfConductReader />
    </div>
  );
}