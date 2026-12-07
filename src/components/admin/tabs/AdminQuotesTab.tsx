"use client";

import { useMemo, useState } from "react";
import type { StoredQuote } from "@/features/admin/auth-store";

interface AdminQuotesTabProps {
  quotes: StoredQuote[];
  canHandleQuotes: boolean;
  onQuotesUpdated: (quotes: StoredQuote[]) => void;
  onActivityRefresh: () => Promise<void>;
}

export function AdminQuotesTab({
  quotes,
  canHandleQuotes,
  onQuotesUpdated,
  onActivityRefresh,
}: AdminQuotesTabProps) {
  const [filter, setFilter] = useState<"all" | "pending" | "handled">("all");
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [busyRef, setBusyRef] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const visibleQuotes = useMemo(() => {
    if (filter === "all") return quotes;
    return quotes.filter((q) => q.status === filter);
  }, [quotes, filter]);

  const handleUpdate = async (rfqRef: string, nextStatus: "pending" | "handled") => {
    if (!canHandleQuotes || busyRef) return;
    setBusyRef(rfqRef);
    setFeedback(null);
    try {
      const existing = quotes.find((q) => q.rfqRef === rfqRef);
      const notes = notesDraft[rfqRef] ?? existing?.notes ?? "";
      const res = await fetch("/api/admin/quotes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rfqRef, status: nextStatus, notes }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        quotes?: StoredQuote[];
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setFeedback(json.error ?? "Unable to update quote.");
        return;
      }
      if (json.quotes) onQuotesUpdated(json.quotes);
      setFeedback(`Updated ${rfqRef} to ${nextStatus}.`);
      await onActivityRefresh();
    } catch {
      setFeedback("Network error updating quote.");
    } finally {
      setBusyRef(null);
    }
  };

  return (
    <div className="space-y-4 rounded-[12px] border border-[var(--color-border)] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(["all", "pending", "handled"] as const).map((statusKey) => (
            <button
              key={statusKey}
              type="button"
              onClick={() => setFilter(statusKey)}
              data-hint="Filter quotes by status"
              className={`min-h-[36px] rounded-[6px] border px-3 text-xs font-bold capitalize ${
                filter === statusKey
                  ? "border-[var(--color-brand-blue)] bg-[var(--color-nav-active-bg)] text-[var(--color-brand-navy)]"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
              }`}
            >
              {statusKey}
            </button>
          ))}
        </div>
        {feedback && (
          <span className="text-xs font-semibold text-[var(--color-eco)]">
            {feedback}
          </span>
        )}
      </div>

      {visibleQuotes.length === 0 ? (
        <p className="rounded-[8px] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-muted)]">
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
                className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-extrabold text-[var(--color-brand-navy)]">
                        {q.rfqRef}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-bold uppercase ${
                          q.status === "handled"
                            ? "bg-emerald-100 text-[var(--color-eco)]"
                            : "bg-amber-100 text-[var(--color-amber)]"
                        }`}
                      >
                        {q.status}
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-[var(--color-muted)]">
                        {q.channel}
                      </span>
                      {q.requestCallback && (
                        <span className="rounded bg-red-100 px-2 py-0.5 text-[11px] font-bold text-[var(--color-primary)]">
                          Callback Requested
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-base font-bold text-[var(--color-text)]">
                      {q.companyName}
                    </p>
                    <p className="text-xs text-[var(--color-muted)]">
                      {q.contactName} · {q.phone} · {q.email}
                      {q.region ? ` · ${q.region}` : ""} · {q.createdAt}
                    </p>
                  </div>

                  {q.handledByEmail && (
                    <div className="rounded bg-white px-3 py-1.5 text-right text-xs">
                      <p className="font-semibold text-[var(--color-eco)]">
                        Handled by {q.handledByName ?? q.handledByEmail}
                      </p>
                      <p className="text-[11px] text-[var(--color-muted)]">
                        {q.handledAt}
                      </p>
                    </div>
                  )}
                </div>

                <ul className="mt-3 flex flex-wrap gap-2">
                  {q.items.map((item) => (
                    <li
                      key={`${q.rfqRef}-${item.slug}-${item.packSize}`}
                      className="rounded border border-[var(--color-border)] bg-white px-2.5 py-1 font-mono text-xs"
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
                      className="min-h-[40px] flex-1 rounded-[6px] border border-[var(--color-border)] bg-white px-3 text-xs"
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
                      className={`min-h-[40px] rounded-[6px] px-4 text-xs font-bold text-white disabled:opacity-50 ${
                        q.status === "handled"
                          ? "bg-[var(--color-muted)]"
                          : "bg-[var(--color-eco)]"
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
  );
}