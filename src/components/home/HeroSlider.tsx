"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { HERO_SLIDES, type HeroSlide } from "./home-data";

interface HeroSliderProps {
  heroHeadline?: string;
  heroSubheadline?: string;
  heroSlides?: HeroSlide[];
}

interface Bubble {
  x: number;
  y: number;
  r: number;
  vy: number;
  wobbleAngle: number;
  wobbleSpeed: number;
  wobbleAmp: number;
  alpha: number;
  pushX: number;
  pushY: number;
}

const AUTO_ADVANCE_MS = 4000;

function SoapBubbles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    const parent = canvas.parentElement;
    if (!parent) return;

    const bubbleCount = 35;
    let bubbles: Bubble[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const createBubble = (spawnAtBottom = false): Bubble => {
      const radius = Math.random() * 14 + 4;
      return {
        x: Math.random() * width,
        y: spawnAtBottom ? height + radius + Math.random() * 60 : Math.random() * height,
        r: radius,
        vy: Math.random() * 0.55 + 0.25,
        wobbleAngle: Math.random() * Math.PI * 2,
        wobbleSpeed: Math.random() * 0.018 + 0.008,
        wobbleAmp: Math.random() * 0.45 + 0.15,
        alpha: Math.random() * 0.28 + 0.14,
        pushX: 0,
        pushY: 0,
      };
    };

    const initBubbles = () => {
      bubbles = Array.from({ length: bubbleCount }, () => createBubble(false));
    };

    const drawSoapBubble = (b: Bubble) => {
      ctx.save();
      ctx.translate(b.x, b.y);

      const bodyGrad = ctx.createRadialGradient(
        -b.r * 0.25,
        -b.r * 0.25,
        b.r * 0.1,
        0,
        0,
        b.r
      );
      bodyGrad.addColorStop(0, `rgba(255, 255, 255, ${b.alpha * 0.12})`);
      bodyGrad.addColorStop(0.72, `rgba(186, 230, 253, ${b.alpha * 0.25})`);
      bodyGrad.addColorStop(0.92, `rgba(224, 242, 254, ${b.alpha * 0.72})`);
      bodyGrad.addColorStop(1, `rgba(255, 255, 255, ${b.alpha * 0.95})`);

      ctx.beginPath();
      ctx.arc(0, 0, b.r, 0, Math.PI * 2);
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      ctx.lineWidth = 0.85;
      ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(0.65, b.alpha * 1.45)})`;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(
        -b.r * 0.34,
        -b.r * 0.34,
        b.r * 0.26,
        b.r * 0.14,
        -Math.PI / 4,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, b.alpha * 2.1)})`;
      ctx.fill();

      if (b.r > 7) {
        ctx.beginPath();
        ctx.arc(b.r * 0.36, b.r * 0.38, b.r * 0.09, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(186, 230, 253, ${b.alpha * 1.4})`;
        ctx.fill();
      }
      ctx.restore();
    };

    const renderLoop = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < bubbles.length; i++) {
        const b = bubbles[i];
        b.wobbleAngle += b.wobbleSpeed;
        b.y -= b.vy;
        b.x += Math.sin(b.wobbleAngle) * b.wobbleAmp + b.pushX;
        b.y += b.pushY;

        b.pushX *= 0.92;
        b.pushY *= 0.92;

        if (pointer.active) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const repelRadius = 110;
          if (dist < repelRadius && dist > 0.1) {
            const force = (1 - dist / repelRadius) * 0.55;
            b.pushX += (dx / dist) * force;
            b.pushY += (dy / dist) * force;
          }
        }

        if (b.y < -b.r - 12) {
          bubbles[i] = createBubble(true);
        }

        drawSoapBubble(b);
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = parent.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };

    const handleMouseLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("resize", resize);
    parent.addEventListener("mousemove", handleMouseMove);
    parent.addEventListener("mouseleave", handleMouseLeave);

    resize();
    initBubbles();
    renderLoop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      parent.removeEventListener("mousemove", handleMouseMove);
      parent.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      aria-hidden="true"
    />
  );
}

export function HeroSlider({
  heroHeadline,
  heroSubheadline,
  heroSlides,
}: HeroSliderProps) {
  const slides = heroSlides && heroSlides.length > 0 ? heroSlides : HERO_SLIDES;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const activeIndex = index % slides.length;
  const slide = slides[activeIndex];

  const displayHeadline =
    activeIndex === 0 && heroHeadline?.trim() ? heroHeadline : slide.headline;
  const displaySubheadline =
    activeIndex === 0 && heroSubheadline?.trim()
      ? heroSubheadline
      : slide.subheadline;

  const prevSlide = () =>
    setIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  const nextSlide = () =>
    setIndex((prev) => (prev >= slides.length - 1 ? 0 : prev + 1));

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const interval = setInterval(() => {
      setIndex((prev) => (prev >= slides.length - 1 ? 0 : prev + 1));
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(interval);
  }, [paused, slides.length]);

  return (
    <section
      aria-label="Featured hygiene solutions"
      className="relative overflow-hidden bg-linear-to-br from-[#0f3d68] via-[#165b9c] to-[#0b2e4f] text-white"
    >
      <SoapBubbles />

      <div className="relative z-10 mx-auto grid max-w-360 items-center gap-8 px-6 py-12 lg:grid-cols-12 lg:px-8 lg:py-16">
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

        <div
          className="lg:col-span-5"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="rounded-xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm sm:p-5">
            <div className="relative aspect-video w-full overflow-hidden rounded-md border border-white/15 bg-[#0b2e4f]/50 lg:aspect-4/3">
              {slides.map((s, i) => {
                const isActive = i === activeIndex;
                return (
                  <Image
                    key={s.id}
                    src={s.imageSrc}
                    alt={s.imageAlt || s.headline}
                    fill
                    unoptimized={s.imageSrc.startsWith("https://")}
                    priority={i === 0}
                    loading="eager"
                    sizes="(min-width: 1024px) 42vw, 100vw"
                    aria-hidden={!isActive}
                    className={`object-cover transition-opacity duration-300 ${
                      isActive ? "opacity-100" : "pointer-events-none opacity-0"
                    }`}
                  />
                );
              })}
            </div>
            <div className="mt-3.5 flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-[#e6f0fa]">
                {slide.visualTag}
              </span>
              <span className="font-mono text-xs tabular-nums text-[#93c5fd]">
                Slide {activeIndex + 1} / {slides.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Manual Controls with 44x44px Touch Targets */}
      <div className="relative z-10 mx-auto flex max-w-360 items-center justify-between border-t border-white/15 px-6 py-2 lg:px-8">
        <div className="flex items-center">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              data-hint="Jump to featured hero slide"
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className="flex min-h-11 min-w-11 items-center justify-center"
            >
              <span
                className={`block h-2.5 rounded-full transition-all ${
                  i === activeIndex ? "w-8 bg-white" : "w-2.5 bg-white/45 hover:bg-white/75"
                }`}
              />
            </button>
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