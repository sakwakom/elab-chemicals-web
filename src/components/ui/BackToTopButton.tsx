"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 320);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      data-hint="Scroll back to top"
      data-hint-align="right"
      data-hint-pos="top"
      className="no-print fixed right-5 bottom-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-(--color-primary) text-white shadow-lg transition-transform hover:scale-105 hover:bg-(--color-primary-hover)"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-[#c81e2b] opacity-40"
      />
      <ArrowUp className="relative h-5 w-5 animate-pulse" aria-hidden="true" />
    </button>
  );
}