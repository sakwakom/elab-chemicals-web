"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function PageViewBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    fetch("/api/analytics/pageview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "pageview", path: pathname }),
    }).catch(() => {});
  }, [pathname]);

  return null;
}