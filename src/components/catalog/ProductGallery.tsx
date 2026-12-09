"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Package } from "lucide-react";

interface ProductGalleryProps {
  images: string[];
  altBase: string;
  code: string;
  href?: string;
  variant?: "card" | "detail";
}

export function ProductGallery({
  images,
  altBase,
  code,
  href,
  variant = "card",
}: ProductGalleryProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const cleanImages = images.filter(Boolean);

  if (cleanImages.length === 0) {
    const emptyBody = (
      <div
        className={`flex w-full flex-col items-center justify-center rounded-lg border border-(--color-border) bg-(--color-surface-alt) text-center transition-colors ${
          href ? "hover:border-(--color-brand-blue)" : ""
        } ${variant === "detail" ? "h-64" : "h-44"}`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white text-(--color-brand-navy) shadow-xs">
          <Package className="h-6 w-6" aria-hidden="true" />
        </div>
        <span className="mt-2 font-mono text-xs font-bold text-(--color-brand-navy)">
          SKU {code}
        </span>
      </div>
    );

    if (href && variant === "card") {
      return (
        <Link
          href={href}
          data-hint={`Open ${altBase} fact sheet`}
          className="block rounded-lg"
        >
          {emptyBody}
        </Link>
      );
    }

    return emptyBody;
  }

  const scrollToSlide = (idx: number) => {
    const wrapped = (idx + cleanImages.length) % cleanImages.length;
    setActiveIndex(wrapped);
    if (trackRef.current) {
      trackRef.current.scrollTo({
        left: wrapped * trackRef.current.clientWidth,
        behavior: "smooth",
      });
    }
  };

  if (variant === "detail") {
    const activeSrc = cleanImages[activeIndex] ?? cleanImages[0];
    return (
      <div className="space-y-3">
        <div className="relative h-72 w-full overflow-hidden rounded-xl border border-(--color-border) bg-(--color-surface) sm:h-80">
          <Image
            src={activeSrc}
            alt={`${altBase} — image ${activeIndex + 1}`}
            fill
            unoptimized={activeSrc.startsWith("https://")}
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-contain p-3"
          />
          {cleanImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex - 1)}
                aria-label="Previous product photo"
                data-hint="Previous product image"
                className="absolute top-1/2 left-2.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-(--color-border) bg-white/90 text-(--color-brand-navy) shadow-sm hover:bg-white"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex + 1)}
                aria-label="Next product photo"
                data-hint="Next product image"
                className="absolute top-1/2 right-2.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-(--color-border) bg-white/90 text-(--color-brand-navy) shadow-sm hover:bg-white"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {cleanImages.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {cleanImages.map((src, i) => (
              <button
                key={`${src}-${i}`}
                type="button"
                onClick={() => setActiveIndex(i)}
                aria-label={`View photo ${i + 1}`}
                className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-md border bg-white ${
                  i === activeIndex
                    ? "border-(--color-brand-blue) ring-2 ring-[#165b9c]/25"
                    : "border-(--color-border) opacity-75 hover:opacity-100"
                }`}
              >
                <Image
                  src={src}
                  alt={`${altBase} thumbnail ${i + 1}`}
                  fill
                  unoptimized={src.startsWith("https://")}
                  sizes="80px"
                  className="object-contain p-1"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="group relative overflow-hidden rounded-lg border border-(--color-border) bg-(--color-surface) transition-colors hover:border-(--color-brand-blue)">
      <div
        ref={trackRef}
        className="flex h-44 w-full snap-x snap-mandatory overflow-x-auto scroll-smooth"
      >
        {cleanImages.map((src, i) => {
          const img = (
            <Image
              src={src}
              alt={`${altBase} (${i + 1}/${cleanImages.length})`}
              fill
              unoptimized={src.startsWith("https://")}
              sizes="(max-width: 640px) 100vw, 340px"
              className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
            />
          );

          return href ? (
            <Link
              key={`${src}-${i}`}
              href={href}
              aria-label={`View ${altBase} fact sheet`}
              className="relative block h-full w-full shrink-0 snap-center bg-white"
            >
              {img}
            </Link>
          ) : (
            <div
              key={`${src}-${i}`}
              className="relative h-full w-full shrink-0 snap-center bg-white"
            >
              {img}
            </div>
          );
        })}
      </div>

      {cleanImages.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex - 1)}
            aria-label="Scroll product image left"
            className="absolute top-1/2 left-1.5 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-(--color-border) bg-white/90 text-(--color-brand-navy) opacity-90 shadow-xs hover:bg-white"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollToSlide(activeIndex + 1)}
            aria-label="Scroll product image right"
            className="absolute top-1/2 right-1.5 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-(--color-border) bg-white/90 text-(--color-brand-navy) opacity-90 shadow-xs hover:bg-white"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="pointer-events-none absolute right-2 bottom-2 z-10 rounded bg-(--color-brand-navy)/85 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
            {activeIndex + 1}/{cleanImages.length}
          </span>
        </>
      )}
    </div>
  );
}