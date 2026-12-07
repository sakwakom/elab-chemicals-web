"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { CurrentYear } from "@/components/ui/CurrentYear";
import { CATEGORY_CARDS } from "./home-data";

const TONE_BADGE_CLASSES = {
  blue: "bg-[#0f3d68]/85 text-white",
  navy: "bg-[#114B8A]/85 text-white",
  green: "bg-[#157347]/90 text-white",
  amber: "bg-[#b45309]/90 text-white",
} as const;

const AUTO_SCROLL_MS = 3000; // Increased scroll speed slightly (was 4500)
const CARD_SCROLL_STEP_PX = 340;
const SCROLL_END_TOLERANCE_PX = 10;

export function CategoryCarousel() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);

  const scrollByCards = (direction: "prev" | "next") => {
    if (!trackRef.current) return;
    const offset =
      direction === "next" ? CARD_SCROLL_STEP_PX : -CARD_SCROLL_STEP_PX;
    trackRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  useEffect(() => {
    if (paused) return;
    const interval = setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const atEnd =
        track.scrollLeft + track.clientWidth >=
        track.scrollWidth - SCROLL_END_TOLERANCE_PX;
      if (atEnd) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        track.scrollBy({ left: CARD_SCROLL_STEP_PX, behavior: "smooth" });
      }
    }, AUTO_SCROLL_MS);
    return () => clearInterval(interval);
  }, [paused]);

  return (
    <section className="border-y border-(--color-border) bg-(--color-surface) py-12">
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

        {/* Horizontal Scroll-Snap Cards */}
        <div
          ref={trackRef}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2"
        >
          {CATEGORY_CARDS.map((cat) => (
            <article
              key={cat.id}
              className="group flex w-75 shrink-0 snap-start flex-col justify-between rounded-xl border border-(--color-border) bg-white p-4 sm:w-80"
              style={{ boxShadow: "var(--shadow-sm)" }}
            >
              <div>
                <div className="relative h-40 overflow-hidden rounded-lg bg-(--color-surface-alt)">
                  <Image
                    src={cat.imageSrc}
                    alt={cat.imageAlt}
                    fill
                    sizes="(max-width: 640px) 300px, 320px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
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