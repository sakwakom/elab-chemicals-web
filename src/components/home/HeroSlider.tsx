"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { HERO_SLIDES } from "./home-data";

interface HeroSliderProps {
  heroHeadline?: string;
  heroSubheadline?: string;
}

export function HeroSlider({
  heroHeadline,
  heroSubheadline,
}: HeroSliderProps) {
  const [index, setIndex] = useState(0);
  const slide = HERO_SLIDES[index];

  const displayHeadline =
    index === 0 && heroHeadline?.trim() ? heroHeadline : slide.headline;
  const displaySubheadline =
    index === 0 && heroSubheadline?.trim()
      ? heroSubheadline
      : slide.subheadline;

  const prevSlide = () =>
    setIndex((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  const nextSlide = () =>
    setIndex((prev) => (prev === HERO_SLIDES.length - 1 ? 0 : prev + 1));

  return (
    <section
      aria-label="Featured hygiene solutions"
      className="relative overflow-hidden bg-linear-to-br from-[#0f3d68] via-[#165b9c] to-[#0b2e4f] text-white"
    >
      <div className="mx-auto grid max-w-360 items-center gap-8 px-6 py-12 lg:grid-cols-12 lg:px-8 lg:py-16">
        {/* Left Content */}
        <div className="lg:col-span-7">
          <span className="inline-block rounded-md bg-(--color-eco) px-3 py-1 text-xs font-bold tracking-wider text-white uppercase">
            {slide.badge}
          </span>

          <h1 className="mt-4 text-3xl leading-tight font-extrabold sm:text-4xl">
            {displayHeadline}
          </h1>

          <p className="mt-4 max-w-2xl text-base text-[#e6f0fa]">
            {displaySubheadline}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={slide.primaryCtaHref}
              data-hint="Explore Elab chemical products"
              className="inline-flex min-h-12 items-center justify-center rounded-md bg-(--color-primary) px-6 text-base font-semibold text-white transition-colors hover:bg-(--color-primary-hover)"
            >
              {slide.primaryCtaLabel}
            </Link>
            <Link
              href={slide.secondaryCtaHref}
              data-hint="Book a free facility audit"
              className="inline-flex min-h-12 items-center justify-center rounded-md border border-white/80 px-6 text-base font-semibold text-white transition-colors hover:bg-white/10"
            >
              {slide.secondaryCtaLabel}
            </Link>
          </div>
        </div>

        {/* Right Industrial CIP Visual Panel */}
        <div className="hidden lg:col-span-5 lg:block">
          <div className="rounded-xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm">
            <div className="flex h-64 items-end justify-center gap-5 rounded-md border border-white/15 bg-[#0b2e4f]/50 p-6">
              <div className="h-36 w-20 rounded-t-xl border border-[#93c5fd]/50 bg-linear-to-r from-slate-300/25 via-white/30 to-slate-400/25" />
              <div className="flex h-48 w-24 items-center justify-center rounded-t-[14px] border border-[#93c5fd]/70 bg-linear-to-r from-slate-300/30 via-white/40 to-slate-400/30">
                <span className="font-mono text-xs font-bold text-[#e6f0fa]">
                  CIP / SIP
                </span>
              </div>
              <div className="h-32 w-16 rounded-t-[10px] border border-[#93c5fd]/50 bg-linear-to-r from-slate-300/25 via-white/30 to-slate-400/25" />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[#e6f0fa]">
                {slide.visualTag}
              </span>
              <span className="font-mono text-xs tabular-nums text-[#93c5fd]">
                Slide {index + 1} / {HERO_SLIDES.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Manual Slider Controls */}
      <div className="mx-auto flex max-w-360 items-center justify-between border-t border-white/15 px-6 py-3 lg:px-8">
        <div className="flex items-center gap-2">
          {HERO_SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              data-hint="Jump to featured hero slide"
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-2.5 rounded-full transition-all ${
                i === index ? "w-8 bg-white" : "w-2.5 bg-white/40 hover:bg-white/70"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevSlide}
            data-hint="Show previous hero slide"
            aria-label="Previous slide"
            className="inline-flex min-h-11 items-center gap-1 rounded-md border border-white/30 bg-[#0f3d68]/70 px-3 text-sm font-semibold text-white hover:bg-white/15"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Prev
          </button>
          <button
            type="button"
            onClick={nextSlide}
            data-hint="Show next hero slide"
            aria-label="Next slide"
            className="inline-flex min-h-11 items-center gap-1 rounded-md border border-white/30 bg-[#0f3d68]/70 px-3 text-sm font-semibold text-white hover:bg-white/15"
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}