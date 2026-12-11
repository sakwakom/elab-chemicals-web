"use client";

import { useMemo, useState } from "react";
import { Save } from "lucide-react";
import type { SiteConfig, StoredQuote } from "@/features/admin/auth-store";
import { safeFetchJson } from "@/lib/fetch-json";

interface AdminQuotesTabProps {
  quotes: StoredQuote[];
  canHandleQuotes: boolean;
  whatsappNumber?: string;
  primaryEmail?: string;
  primaryPhone?: string;
  onContactsUpdated?: (siteConfig: SiteConfig) => void;
  onQuotesUpdated: (quotes: StoredQuote[]) => void;
  onActivityRefresh: () => Promise<void>;
}

export function AdminQuotesTab({
  quotes,
  canHandleQuotes,
  whatsappNumber = "",
  primaryEmail = "",
  primaryPhone = "",
  onContactsUpdated,
  onQuotesUpdated,
  onActivityRefresh,
}: AdminQuotesTabProps) {
  const [filter, setFilter] = useState<"all" | "pending" | "handled">("all");
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [busyRef, setBusyRef] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [waDraft, setWaDraft] = useState(whatsappNumber);
  const [emailDraft, setEmailDraft] = useState(primaryEmail);
  const [phoneDraft, setPhoneDraft] = useState(primaryPhone);
  const [savingContacts, setSavingContacts] = useState(false);
  const [contactMsg, setContactMsg] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const visibleQuotes = useMemo(() => {
    if (filter === "all") return quotes;
    return quotes.filter((q) => q.status === filter);
  }, [quotes, filter]);

  const handleSaveContacts = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canHandleQuotes || savingContacts) return;
    setSavingContacts(true);
    setContactMsg(null);

    const result = await safeFetchJson<{
      ok: boolean;
      siteConfig?: SiteConfig;
      persisted?: boolean;
      persistenceError?: string;
      error?: string;
    }>("/api/admin/site", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        whatsappNumber: waDraft.trim(),
        primaryEmail: emailDraft.trim(),
        primaryPhone: phoneDraft.trim(),
      }),
    });

    setSavingContacts(false);
    if (!result.ok) {
      setContactMsg({
        ok: false,
        text: `${result.error} Please reload the admin page and try again.`,
      });
      return;
    }

    if (result.data.siteConfig && onContactsUpdated) {
      onContactsUpdated(result.data.siteConfig);
    }

    const warn =
      result.data.persisted === false && result.data.persistenceError
        ? ` (${result.data.persistenceError})`
        : "";
    setContactMsg({
      ok: result.data.persisted !== false,
      text: `Updated Quote Basket WhatsApp & Email destination.${warn}`,
    });
    await onActivityRefresh();
  };

  const handleUpdate = async (rfqRef: string, nextStatus: "pending" | "handled") => {
    if (!canHandleQuotes || busyRef) return;
    setBusyRef(rfqRef);
    setFeedback(null);

    const existing = quotes.find((q) => q.rfqRef === rfqRef);
    const notes = notesDraft[rfqRef] ?? existing?.notes ?? "";
    const result = await safeFetchJson<{
      ok: boolean;
      quotes?: StoredQuote[];
      error?: string;
    }>("/api/admin/quotes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rfqRef, status: nextStatus, notes }),
    });

    setBusyRef(null);
    if (!result.ok) {
      setFeedback(result.error);
      return;
    }

    if (result.data.quotes) onQuotesUpdated(result.data.quotes);
    setFeedback(`Updated ${rfqRef} to ${nextStatus}.`);
    await onActivityRefresh();
  };

  return (
    <div className="space-y-6">
      {canHandleQuotes && (
        <form
          onSubmit={handleSaveContacts}
          className="space-y-3 rounded-xl border border-(--color-border) bg-white p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-(--color-brand-navy)">
                Quote Basket Routing (WhatsApp &amp; Email)
              </h2>
              <p className="text-xs text-(--color-muted)">
                Controls the receiving number and email displayed under Quote Basket buttons.
              </p>
            </div>
            <button
              type="submit"
              disabled={savingContacts}
              data-hint="Save Quote Basket WhatsApp and email"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-[6px] bg-(--color-brand-navy) px-4 text-xs font-bold text-white disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              {savingContacts ? "Saving..." : "Save Quote Contacts"}
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="text-[11px] font-semibold text-(--color-muted)">
                WhatsApp Number (Digits)
              </label>
              <input
                type="text"
                required
                value={waDraft}
                onChange={(e) => setWaDraft(e.target.value)}
                placeholder="e.g. 254705789408"
                className="mt-1 min-h-10 w-full rounded-[6px] border border-(--color-border) px-3 font-mono text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-(--color-muted)">
                Quote Sales Email
              </label>
              <input
                type="email"
                required
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                placeholder="sales@example.com"
                className="mt-1 min-h-10 w-full rounded-[6px] border border-(--color-border) px-3 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-(--color-muted)">
                Callback Support Phone
              </label>
              <input
                type="text"
                required
                value={phoneDraft}
                onChange={(e) => setPhoneDraft(e.target.value)}
                placeholder="+254 ..."
                className="mt-1 min-h-10 w-full rounded-[6px] border border-(--color-border) px-3 text-xs"
              />
            </div>
          </div>

          {contactMsg && (
            <p
              className={`text-xs font-semibold ${
                contactMsg.ok ? "text-(--color-eco)" : "text-(--color-primary)"
              }`}
            >
              {contactMsg.text}
            </p>
          )}
        </form>
      )}

      <div className="space-y-4 rounded-xl border border-(--color-border) bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {(["all", "pending", "handled"] as const).map((statusKey) => (
              <button
                key={statusKey}
                type="button"
                onClick={() => setFilter(statusKey)}
                data-hint="Filter quotes by status"
                className={`min-h-9 rounded-[6px] border px-3 text-xs font-bold capitalize ${
                  filter === statusKey
                    ? "border-(--color-brand-blue) bg-(--color-nav-active-bg) text-(--color-brand-navy)"
                    : "border-(--color-border) bg-(--color-surface) text-(--color-text)"
                }`}
              >
                {statusKey}
              </button>
            ))}
          </div>
          {feedback && (
            <span className="text-xs font-semibold text-(--color-eco)">
              {feedback}
            </span>
          )}
        </div>

        {visibleQuotes.length === 0 ? (
          <p className="rounded-[8px] bg-(--color-surface) p-4 text-sm text-(--color-muted)">
            No quotes match this filter or your assigned sales scope.
          </p>
        ) : (
          <div className="space-y-4">
            {visibleQuotes.map((q) => {
              const noteVal = notesDraft[q.rfqRef] ?? q.notes ?? "";
              const busy = busyRef === q.rfqRef;
              return (
                <div
                  key={q.rfqRef}
                  className="rounded-[10px] border border-(--color-border) bg-(--color-surface) p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-(--color-brand-navy)">
                          {q.rfqRef}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-bold uppercase ${
                            q.status === "handled"
                              ? "bg-emerald-100 text-(--color-eco)"
                              : "bg-amber-100 text-(--color-amber)"
                          }`}
                        >
                          {q.status}
                        </span>
                        <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-(--color-muted)">
                          {q.channel}
                        </span>
                        {q.requestCallback && (
                          <span className="rounded bg-red-100 px-2 py-0.5 text-[11px] font-bold text-(--color-primary)">
                            Callback Requested
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-base font-bold text-(--color-text)">
                        {q.companyName}
                      </p>
                      <p className="text-xs text-(--color-muted)">
                        {q.contactName} · {q.phone} · {q.email}
                        {q.region ? ` · ${q.region}` : ""} · {q.createdAt}
                      </p>
                    </div>

                    {q.handledByEmail && (
                      <div className="rounded bg-white px-3 py-1.5 text-right text-xs">
                        <p className="font-semibold text-(--color-eco)">
                          Handled by {q.handledByName ?? q.handledByEmail}
                        </p>
                        <p className="text-[11px] text-(--color-muted)">
                          {q.handledAt}
                        </p>
                      </div>
                    )}
                  </div>

                  <ul className="mt-3 flex flex-wrap gap-2">
                    {q.items.map((item) => (
                      <li
                        key={`${q.rfqRef}-${item.slug}-${item.packSize}`}
                        className="rounded border border-(--color-border) bg-white px-2.5 py-1 font-mono text-xs"
                      >
                        {item.canonicalName} ({item.code}) — {item.packSize} × {item.quantity}
                      </li>
                    ))}
                  </ul>

                  {canHandleQuotes && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={noteVal}
                        onChange={(e) =>
                          setNotesDraft((prev) => ({ ...prev, [q.rfqRef]: e.target.value }))
                        }
                        placeholder="Sales notes (e.g. Sent pro-forma invoice & TDS)"
                        className="min-h-10 flex-1 rounded-[6px] border border-(--color-border) bg-white px-3 text-xs"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          handleUpdate(
                            q.rfqRef,
                            q.status === "handled" ? "pending" : "handled"
                          )
                        }
                        data-hint={
                          q.status === "handled"
                            ? "Reopen quote as pending"
                            : "Mark quote handled and save notes"
                        }
                        className={`min-h-10 rounded-[6px] px-4 text-xs font-bold text-white disabled:opacity-50 ${
                          q.status === "handled"
                            ? "bg-(--color-muted)"
                            : "bg-(--color-eco)"
                        }`}
                      >
                        {q.status === "handled" ? "Reopen Pending" : "Mark Handled"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}