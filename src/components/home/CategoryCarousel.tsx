"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { CATEGORY_CARDS } from "./home-data";
import { CurrentYear } from "@/components/ui/CurrentYear";

const TONE_CLASSES = {
  blue: "bg-[#e6f0fa] text-[#165b9c]",
  navy: "bg-[#eef2f6] text-[#0f3d68]",
  green: "bg-[#e6f4ec] text-[#157347]",
  amber: "bg-[#fef3c7] text-[#b45309]",
} as const;

export function CategoryCarousel() {
  const trackRef = useRef<HTMLDivElement | null>(null);

  const scrollByCards = (direction: "prev" | "next") => {
    if (!trackRef.current) return;
    const offset = direction === "next" ? 340 : -340;
    trackRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section className="border-y border-[var(--color-border)] bg-[var(--color-surface)] py-12">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wider text-[var(--color-brand-blue)] uppercase">
              <CurrentYear /> PRODUCT RANGE
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[var(--color-text)]">
              Products &amp; Services
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCards("prev")}
              aria-label="Scroll categories left"
              className="flex h-11 w-11 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-white text-[var(--color-brand-navy)] hover:border-[var(--color-brand-blue)]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCards("next")}
              aria-label="Scroll categories right"
              className="flex h-11 w-11 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-white text-[var(--color-brand-navy)] hover:border-[var(--color-brand-blue)]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Horizontal Scroll-Snap Cards */}
        <div
          ref={trackRef}
          className="mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2"
        >
          {CATEGORY_CARDS.map((cat) => (
            <article
              key={cat.id}
              className="flex w-[300px] shrink-0 snap-start flex-col justify-between rounded-[12px] border border-[var(--color-border)] bg-white p-4 sm:w-[320px]"
              style={{ boxShadow: "var(--shadow-sm)" }}
            >
              <div>
                <div
                  className={`flex h-28 items-center justify-center rounded-[6px] p-3 text-center ${
                    TONE_CLASSES[cat.tone]
                  }`}
                >
                  <span className="font-mono text-xs font-bold tracking-wide">
                    {cat.badge}
                  </span>
                </div>

                <h3 className="mt-4 text-base font-bold text-[var(--color-text)]">
                  {cat.title}
                </h3>
                <p className="mt-1.5 text-sm text-[var(--color-muted)]">
                  {cat.description}
                </p>
              </div>

              <Link
                href={cat.href}
                className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[var(--color-brand-blue)] hover:text-[var(--color-primary)]"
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