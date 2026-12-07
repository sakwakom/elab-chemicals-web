"use client";

import { useEffect, useRef } from "react";

interface ArticleViewBeaconProps {
  articleId: string;
}

export function ArticleViewBeacon({ articleId }: ArticleViewBeaconProps) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (!articleId || sentRef.current) return;
    sentRef.current = true;

    const payload = JSON.stringify({ articleId });
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      const queued = navigator.sendBeacon("/api/views", blob);
      if (queued) return;
    }

    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Non-blocking analytics failure must never affect reading experience
    });
  }, [articleId]);

  return null;
}