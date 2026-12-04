"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { PackSize } from "@/features/catalog/schema";
import type { QuoteLineItem } from "./schema";

const STORAGE_KEY = "elab_quote_basket_v1";
const SYNC_EVENT = "elab-quote-basket-sync";

function readRawBasket(): string {
  if (typeof window === "undefined") return "[]";
  return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
}

function subscribeBasket(callback: () => void): () => void {
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(SYNC_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(SYNC_EVENT, handler);
  };
}

function writeBasket(items: QuoteLineItem[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(SYNC_EVENT));
}

function parseBasket(raw: string): QuoteLineItem[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as QuoteLineItem[]) : [];
  } catch {
    return [];
  }
}

interface QuoteBasketContextValue {
  items: QuoteLineItem[];
  totalCount: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: QuoteLineItem) => void;
  updateQuantity: (slug: string, packSize: PackSize, delta: number) => void;
  removeItem: (slug: string, packSize: PackSize) => void;
  clearBasket: () => void;
}

const QuoteBasketContext = createContext<QuoteBasketContextValue | null>(null);

export function QuoteBasketProvider({ children }: { children: ReactNode }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const rawJson = useSyncExternalStore(
    subscribeBasket,
    readRawBasket,
    () => "[]"
  );

  const items = useMemo(() => parseBasket(rawJson), [rawJson]);
  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const addItem = (incoming: QuoteLineItem) => {
    const existingIndex = items.findIndex(
      (i) => i.slug === incoming.slug && i.packSize === incoming.packSize
    );
    const next = [...items];
    if (existingIndex >= 0) {
      next[existingIndex] = {
        ...next[existingIndex],
        quantity: next[existingIndex].quantity + incoming.quantity,
      };
    } else {
      next.push(incoming);
    }
    writeBasket(next);
    setIsDrawerOpen(true);
  };

  const updateQuantity = (slug: string, packSize: PackSize, delta: number) => {
    const next = items
      .map((item) =>
        item.slug === slug && item.packSize === packSize
          ? { ...item, quantity: item.quantity + delta }
          : item
      )
      .filter((item) => item.quantity > 0);
    writeBasket(next);
  };

  const removeItem = (slug: string, packSize: PackSize) => {
    writeBasket(
      items.filter((item) => !(item.slug === slug && item.packSize === packSize))
    );
  };

  const clearBasket = () => writeBasket([]);

  return (
    <QuoteBasketContext.Provider
      value={{
        items,
        totalCount,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearBasket,
      }}
    >
      {children}
    </QuoteBasketContext.Provider>
  );
}

export function useQuoteBasket(): QuoteBasketContextValue {
  const ctx = useContext(QuoteBasketContext);
  if (!ctx) {
    throw new Error("useQuoteBasket must be used inside QuoteBasketProvider");
  }
  return ctx;
}