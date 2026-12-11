"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { safeFetchJson } from "@/lib/fetch-json";
import { useQuoteBasket } from "@/features/rfq/QuoteBasketContext";
import {
  RfqSubmissionSchema,
  buildWhatsAppQuoteUrl,
  type QuoteLineItem,
} from "@/features/rfq/schema";

interface SavedFacilityList {
  name: string;
  items: QuoteLineItem[];
}

interface QuoteBasketDrawerProps {
  whatsappNumber?: string;
  primaryEmail?: string;
  primaryPhone?: string;
}

const LISTS_KEY = "elab_facility_lists_v1";
const LISTS_EVENT = "elab-facility-lists-sync";

function readListsRaw(): string {
  if (typeof window === "undefined") return "[]";
  return window.localStorage.getItem(LISTS_KEY) ?? "[]";
}

function subscribeLists(cb: () => void): () => void {
  window.addEventListener("storage", cb);
  window.addEventListener(LISTS_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(LISTS_EVENT, cb);
  };
}

function writeLists(lists: SavedFacilityList[]): void {
  window.localStorage.setItem(LISTS_KEY, JSON.stringify(lists));
  window.dispatchEvent(new Event(LISTS_EVENT));
}

export function QuoteBasketDrawer({
  whatsappNumber = "",
  primaryEmail = "",
  primaryPhone = "",
}: QuoteBasketDrawerProps) {
  const {
    items,
    totalCount,
    isDrawerOpen,
    closeDrawer,
    addItem,
    updateQuantity,
    removeItem,
    clearBasket,
  } = useQuoteBasket();

  const listsJson = useSyncExternalStore(subscribeLists, readListsRaw, () => "[]");
  const savedLists = useMemo<SavedFacilityList[]>(() => {
    try {
      const parsed: unknown = JSON.parse(listsJson);
      return Array.isArray(parsed) ? (parsed as SavedFacilityList[]) : [];
    } catch {
      return [];
    }
  }, [listsJson]);

  const [listNameInput, setListNameInput] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [region, setRegion] = useState("");
  const [requestCallback, setRequestCallback] = useState(false);

  const [submittingChannel, setSubmittingChannel] = useState<"whatsapp" | "email" | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [whatsappFallbackUrl, setWhatsappFallbackUrl] = useState<string | null>(null);

  if (!isDrawerOpen) return null;

  const waDigits = whatsappNumber.replace(/\D/g, "");
  const hasWhatsapp = waDigits.length >= 7;

  const handleSaveFacilityList = () => {
    const cleanName = listNameInput.trim() || "My Facility Reorder List";
    if (items.length === 0) return;
    const filtered = savedLists.filter((l) => l.name !== cleanName);
    writeLists([{ name: cleanName, items }, ...filtered]);
    setListNameInput("");
    setSuccessMsg(`Saved "${cleanName}" for quick 2-click reordering.`);
  };

  const handleLoadList = (list: SavedFacilityList) => {
    clearBasket();
    list.items.forEach((item) => addItem(item));
    setSuccessMsg(`Loaded "${list.name}" into your quote basket.`);
  };

  const handleSubmit = async (channel: "whatsapp" | "email") => {
    if (submittingChannel !== null) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setWhatsappFallbackUrl(null);

    const payload = {
      companyName,
      contactName,
      phone,
      email,
      region,
      requestCallback,
      channel,
      items,
    };

    const validated = RfqSubmissionSchema.safeParse(payload);
    if (!validated.success) {
      setErrorMsg(
        validated.error.issues[0]?.message ?? "Please fill in your facility contact details."
      );
      return;
    }

    setSubmittingChannel(channel);
    try {
      const result = await safeFetchJson<{
        ok: boolean;
        rfqRef?: string;
        emailDelivered?: boolean;
        message?: string;
        error?: string;
      }>("/api/rfq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated.data),
      });

      if (!result.ok || !result.data.rfqRef) {
        setErrorMsg(result.ok ? "Unable to save quote request." : result.error);
        return;
      }

      const waUrl = buildWhatsAppQuoteUrl(
        result.data.rfqRef,
        validated.data,
        waDigits
      );

      if (channel === "whatsapp") {
        if (waUrl) {
          setWhatsappFallbackUrl(waUrl);
          window.open(waUrl, "_blank", "noopener,noreferrer");
          setSuccessMsg(
            `Your quote #${result.data.rfqRef} is saved. If WhatsApp didn't open automatically, click 'Open WhatsApp Manually' below.`
          );
        } else {
          setSuccessMsg(
            `Quote #${result.data.rfqRef} saved. WhatsApp desk is temporarily unavailable — please call ${primaryPhone || "our office"}.`
          );
        }
      } else if (!result.data.emailDelivered) {
        if (waUrl) setWhatsappFallbackUrl(waUrl);
        setErrorMsg(result.data.message ?? "Automatic email delivery is delayed.");
      } else {
        setSuccessMsg(result.data.message ?? `Quote #${result.data.rfqRef} sent.`);
        clearBasket();
      }
    } finally {
      setSubmittingChannel(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quote Basket"
      className="no-print fixed inset-0 z-50 flex justify-end bg-[#0f3d68]/40"
    >
      <div className="flex h-full w-full max-w-[540px] flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-(--color-border) px-6 py-4">
          <div>
            <h2 className="text-2xl font-bold text-(--color-text)">
              Quote Basket ({totalCount})
            </h2>
            <p className="text-xs text-(--color-muted)">
              {totalCount === 0
                ? "No items in basket yet — browse products to add"
                : "Ready to send via WhatsApp or Email"}
            </p>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            data-hint="Close quote basket drawer"
            data-hint-align="right"
            aria-label="Close Quote Basket"
            className="flex h-11 w-11 items-center justify-center rounded-[6px] border border-(--color-border) hover:bg-(--color-surface)"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="rounded-xl border border-(--color-border) bg-(--color-surface) p-6 text-center text-sm text-(--color-muted)">
              <p>
                Your quote basket is empty. Choose a pack size (such as{" "}
                <span className="font-mono">5Ltrs</span> or{" "}
                <span className="font-mono">20Ltrs</span>) on any product to add it.
              </p>
              <Link
                href="/products"
                onClick={closeDrawer}
                data-hint="Browse catalogue to add products"
                className="mt-4 inline-flex min-h-11 animate-pulse items-center justify-center gap-2 rounded-md bg-(--color-primary) px-5 text-sm font-bold text-white shadow-md ring-2 ring-[#c81e2b]/35 hover:animate-none hover:bg-(--color-primary-hover)"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Browse Products to Add
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              <ul className="space-y-3">
                {items.map((item) => (
                  <li
                    key={`${item.slug}-${item.packSize}`}
                    className="flex items-center justify-between gap-3 rounded-[8px] border border-(--color-border) bg-(--color-surface) p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-(--color-text)">
                        {item.canonicalName}{" "}
                        <span className="font-mono text-xs text-(--color-brand-blue)">
                          {item.code}
                        </span>
                      </p>
                      <p className="font-mono text-xs tabular-nums text-(--color-muted)">
                        Pack: {item.packSize}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        data-hint="Decrease quantity by one"
                        aria-label={`Decrease ${item.canonicalName} quantity`}
                        onClick={() => updateQuantity(item.slug, item.packSize, -1)}
                        className="flex h-11 w-11 items-center justify-center rounded-[6px] border border-(--color-border) bg-white"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center font-mono text-sm font-bold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        data-hint="Increase quantity by one"
                        aria-label={`Increase ${item.canonicalName} quantity`}
                        onClick={() => updateQuantity(item.slug, item.packSize, 1)}
                        className="flex h-11 w-11 items-center justify-center rounded-[6px] border border-(--color-border) bg-white"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        data-hint="Remove item from quote basket"
                        data-hint-align="right"
                        aria-label={`Remove ${item.canonicalName}`}
                        onClick={() => removeItem(item.slug, item.packSize)}
                        className="flex h-11 w-11 items-center justify-center rounded-[6px] text-(--color-primary) hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <Link
                href="/products"
                onClick={closeDrawer}
                data-hint="Browse catalogue to add more items"
                className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md border border-(--color-brand-blue) bg-(--color-nav-active-bg) text-xs font-bold text-(--color-brand-navy) hover:bg-white"
              >
                <Plus className="h-3.5 w-3.5 animate-pulse text-(--color-primary)" aria-hidden="true" />
                Add More Products from Catalogue
              </Link>
            </div>
          )}

          {/* Save / Reload Facility Lists */}
          <div className="rounded-[8px] border border-(--color-border) bg-(--color-surface) p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-(--color-brand-navy) uppercase">
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              Quick Reorder · Saved Facility Lists
            </p>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={listNameInput}
                onChange={(e) => setListNameInput(e.target.value)}
                placeholder="e.g. Dairy Plant Monthly CIP List"
                className="min-h-10 flex-1 rounded-[6px] border border-(--color-border) bg-white px-3 text-xs"
              />
              <button
                type="button"
                disabled={items.length === 0}
                onClick={handleSaveFacilityList}
                data-hint="Save basket locally for quick reorder"
                data-hint-align="right"
                className="min-h-10 rounded-[6px] bg-(--color-brand-blue) px-3 text-xs font-semibold text-white disabled:opacity-50"
              >
                Save List
              </button>
            </div>
            {savedLists.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {savedLists.map((list) => (
                  <button
                    key={list.name}
                    type="button"
                    onClick={() => handleLoadList(list)}
                    data-hint="Load saved items into basket"
                    className="rounded-[4px] border border-(--color-brand-blue) bg-white px-2.5 py-1 text-xs font-semibold text-(--color-brand-navy) hover:bg-(--color-nav-active-bg)"
                  >
                    {list.name} ({list.items.length})
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-(--color-surface-alt) pt-5">
            <h3 className="text-base font-bold text-(--color-text)">
              Facility Contact Details
            </h3>

            <div>
              <label className="block text-xs font-semibold text-(--color-muted)">
                Company / Facility Name *
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Savannah Dairy Processors Ltd"
                className="mt-1 min-h-11 w-full rounded-[6px] border border-(--color-border) px-3 text-base"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-(--color-muted)">
                  Contact Name *
                </label>
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Full name"
                  className="mt-1 min-h-11 w-full rounded-[6px] border border-(--color-border) px-3 text-base"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-(--color-muted)">
                  Phone / WhatsApp *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={primaryPhone || "+254 ..."}
                  className="mt-1 min-h-11 w-full rounded-[6px] border border-(--color-border) px-3 text-base tabular-nums"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-(--color-muted)">
                  Work Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="procurement@company.co.ke"
                  className="mt-1 min-h-11 w-full rounded-[6px] border border-(--color-border) px-3 text-base"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-(--color-muted)">
                  Region / Town
                </label>
                <input
                  type="text"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="e.g. Thika / Nairobi"
                  className="mt-1 min-h-11 w-full rounded-[6px] border border-(--color-border) px-3 text-base"
                />
              </div>
            </div>

            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[6px] border border-(--color-border) bg-(--color-surface) px-3 text-sm">
              <input
                type="checkbox"
                checked={requestCallback}
                onChange={(e) => setRequestCallback(e.target.checked)}
                className="h-4 w-4 accent-(--color-eco)"
              />
              <span className="font-medium text-(--color-text)">
                Request a phone callback (ideal for low-bandwidth sites)
              </span>
            </label>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-[6px] border border-(--color-primary) bg-red-50 p-3 text-sm text-(--color-primary)">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2 rounded-[6px] border border-(--color-eco)] bg-emerald-50 p-3 text-sm text-(--color-eco)">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          {whatsappFallbackUrl && (
            <a
              href={whatsappFallbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-hint="Open pre-filled WhatsApp message"
              className="flex min-h-11 items-center justify-center gap-2 rounded-[6px] border border-(--color-eco) bg-white px-4 text-sm font-bold text-(--color-eco)"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Open WhatsApp Manually
            </a>
          )}
        </div>

        <div className="space-y-2 border-t border-(--color-border) bg-white px-6 py-4">
          <div>
            <button
              type="button"
              disabled={items.length === 0 || submittingChannel !== null || !hasWhatsapp}
              onClick={() => handleSubmit("whatsapp")}
              data-hint={
                !hasWhatsapp
                  ? "WhatsApp desk unavailable"
                  : items.length === 0
                  ? "Add at least one item to send"
                  : "Send quote basket via WhatsApp"
              }
              data-hint-pos="top"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-[6px] bg-(--color-eco) px-4 text-base font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submittingChannel === "whatsapp" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending...
                </>
              ) : (
                <>
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Send Quote via WhatsApp
                </>
              )}
            </button>
            <p className="mt-1 text-center font-mono text-[11px] text-(--color-muted)">
              {hasWhatsapp
                ? `WhatsApp Desk: +${waDigits}`
                : "WhatsApp Desk temporarily unavailable"}
            </p>
          </div>

          <div>
            <button
              type="button"
              disabled={items.length === 0 || submittingChannel !== null}
              onClick={() => handleSubmit("email")}
              data-hint={
                items.length === 0
                  ? "Add at least one item to send"
                  : "Email quote request to Elab sales"
              }
              data-hint-pos="top"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-[6px] bg-(--color-primary) px-4 text-base font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submittingChannel === "email" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Send Quote via Email
                </>
              )}
            </button>
            {primaryEmail && (
              <p className="mt-1 text-center font-mono text-[11px] text-(--color-muted)">
                Sales Email: {primaryEmail}
              </p>
            )}
          </div>

          {items.length === 0 && (
            <p className="text-center text-xs text-(--color-muted)">
              Add at least one product pack size to enable quote submission.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}