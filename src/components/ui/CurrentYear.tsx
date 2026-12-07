"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function CurrentYear({ fallback = "2026" }: { fallback?: string }) {
  const year = useSyncExternalStore(
    subscribe,
    () => String(new Date().getFullYear()),
    () => fallback
  );
  return <>{year}</>;
}