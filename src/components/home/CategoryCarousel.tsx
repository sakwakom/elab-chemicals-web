"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, FlaskConical } from "lucide-react";
import { CurrentYear } from "@/components/ui/CurrentYear";
import type { UnifiedCategory } from "@/features/catalog/taxonomy";
import { CATEGORY_CARDS, type ProductCategoryCard } from "./home-data";

const TONE_BADGE_CLASSES = {
  blue: "bg-[#0f3d68]/85 text-white",
  navy: "bg-[#114B8A]/85 text-white",
  green: "bg-[#157347]/90 text-white",
  amber: "bg-[#b45309]/90 text-white",
} as const;

// Added badge text and images for the new categories so they match the style of the originals
const CARD_OVERRIDES: Record<string, { imageSrc: string; imageAlt: string; badge: string }> = {
  "foam-cleaning-cop": {
    imageSrc: "/images/categories/foam-cleaning-cop-high-cling-detergent-kenya.webp",
    imageAlt: "Food processing technician cleaning stainless steel equipment with high-cling COP foam detergent",
    badge: "Adox 19 · Steris",
  },
  "drilling-additives": {
    imageSrc: "/images/categories/industrial-drilling-additives-foamers-polymers-kenya.webp",
    imageAlt: "Industrial drilling fluid and lubricating emulsion applied during precision metal boring.",
    badge: "Drill Dex",
  },
  "on-site-consultancy": {
    imageSrc: "/images/categories/on-site-hygiene-audit-chemical-dosing-validation-kenya.webp",
    imageAlt: "Technical specialist conducting an on-site industrial hygiene audit and chemical dosing validation checklist beside processing equipment",
    badge: "Hygiene Audits · Dosing",
  },
};

interface CategoryCarouselProps {
  categories?: UnifiedCategory[];
}

export function CategoryCarousel({ categories }: CategoryCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);

  const cards = useMemo<ProductCategoryCard[]>(() => {
    if (!categories || categories.length === 0) return CATEGORY_CARDS;
    const defaultsBySlug = new Map(
      CATEGORY_CARDS.map((c) => [c.id, c])
    );

    return categories.map((cat, idx) => {
      const fallback = defaultsBySlug.get(cat.slug) ?? defaultsBySlug.get(cat.id);
      const override = CARD_OVERRIDES[cat.slug];
      const tones: Array<ProductCategoryCard["tone"]> = ["blue", "navy", "green", "amber"];
      
      return {
        id: cat.slug,
        title: cat.name,
        description: cat.description,
        href:
          cat.slug === "on-site-consultancy"
            ? "/contact?topic=audit"
            : `/products?category=${cat.slug}`,
        badge: override?.badge || fallback?.badge || cat.division,
        imageSrc: cat.imageUrl || override?.imageSrc || fallback?.imageSrc || "",
        imageAlt: cat.imageAlt || override?.imageAlt || fallback?.imageAlt || cat.name,
        tone: fallback?.tone ?? tones[idx % tones.length],
      };
    });
  }, [categories]);

  const scrollByCards = (direction: "prev" | "next") => {
    const el = trackRef.current;
    if (!el) return;
    if (direction === "next" && el.scrollLeft + el.clientWidth >= el.scrollWidth - 16) {
      el.scrollTo({ left: 0, behavior: "smooth" });
      return;
    }
    const offset = direction === "next" ? 340 : -340;
    el.scrollBy({ left: offset, behavior: "smooth" });
  };

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      const el = trackRef.current;
      if (!el) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 16) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: 340, behavior: "smooth" });
      }
    }, 3500);
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <section
      className="border-y border-(--color-border) bg-(--color-surface) py-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="mx-auto max-w-360 px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wider text-(--color-brand-blue) uppercase">
              <CurrentYear /> PRODUCT RANGE
            </p>
            <h2 className="mt-1 text-2xl font-bold text-(--color-text)">
              Products &amp; Services
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCards("prev")}
              data-hint="Scroll product categories left"
              aria-label="Scroll categories left"
              className="flex h-11 w-11 items-center justify-center rounded-md border border-(--color-border) bg-white text-(--color-brand-navy) hover:border-(--color-brand-blue)"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCards("next")}
              data-hint="Scroll product categories right"
              aria-label="Scroll categories right"
              className="flex h-11 w-11 items-center justify-center rounded-md border border-(--color-border) bg-white text-(--color-brand-navy) hover:border-(--color-brand-blue)"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2"
        >
          {cards.map((cat) => (
            <article
              key={cat.id}
              className="group flex w-75 shrink-0 snap-start flex-col justify-between rounded-xl border border-(--color-border) bg-white p-4 sm:w-80"
              style={{ boxShadow: "var(--shadow-sm)" }}
            >
              <div>
                <div className="relative h-40 overflow-hidden rounded-lg bg-(--color-surface-alt)">
                  {cat.imageSrc ? (
                    <Image
                      src={cat.imageSrc}
                      alt={cat.imageAlt}
                      fill
                      unoptimized={cat.imageSrc.startsWith("https://")}
                      sizes="(max-width: 640px) 300px, 320px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-[#0f3d68] to-[#165b9c] text-white/80">
                      <FlaskConical className="h-10 w-10" aria-hidden="true" />
                    </div>
                  )}
                  <span
                    className={`absolute bottom-2.5 left-2.5 rounded px-2.5 py-1 font-mono text-[11px] font-bold tracking-wide shadow-xs backdrop-blur-xs ${
                      TONE_BADGE_CLASSES[cat.tone]
                    }`}
                  >
                    {cat.badge}
                  </span>
                </div>

                <h3 className="mt-4 text-base font-bold text-(--color-text)">
                  {cat.title}
                </h3>
                <p className="mt-1.5 text-sm text-(--color-muted)">
                  {cat.description}
                </p>
              </div>

              <Link
                href={cat.href}
                data-hint="Browse products in this division"
                className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-(--color-brand-blue) hover:text-(--color-primary)"
              >
                Discover More
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}