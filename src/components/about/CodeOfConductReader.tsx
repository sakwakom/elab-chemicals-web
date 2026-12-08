"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  FileText,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Share2,
  X,
} from "lucide-react";
import {
  CONDUCT_GROUPS,
  CONDUCT_PREAMBLE,
  CONDUCT_PRINCIPLES,
} from "@/features/about/code-of-conduct-data";
import { debounce } from "@/lib/debounce";

interface CodeOfConductReaderProps {
  pdfUrl?: string | null;
  primaryPhone?: string;
  primaryEmail?: string;
}

export function CodeOfConductReader({
  pdfUrl = null,
  primaryPhone = "+254 (0) 705 789 408",
  primaryEmail = "info@elabchemicals.com",
}: CodeOfConductReaderProps) {
  const [activeGroup, setActiveGroup] = useState<string>("intro");
  const [tocOpen, setTocOpen] = useState(true);
  const [rawFilter, setRawFilter] = useState("");
  const [filterText, setFilterText] = useState("");
  const [expandedPrinciple, setExpandedPrinciple] = useState<number | null>(1);
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const updateFilter = useMemo(
    () => debounce((next: string) => setFilterText(next), 200),
    []
  );

  const handleFilterChange = (value: string) => {
    setRawFilter(value);
    updateFilter(value);
  };

  const filteredPrinciples = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return CONDUCT_PRINCIPLES;
    return CONDUCT_PRINCIPLES.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        (p.bullets?.some((b) => b.toLowerCase().includes(q)) ?? false) ||
        `principle ${p.number}`.includes(q)
    );
  }, [filterText]);

  const getShareUrl = () => {
    if (typeof window === "undefined") return "https://elabchemicals.com/code-of-conduct";
    return `${window.location.origin}/code-of-conduct`;
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleShareWhatsApp = () => {
    const text = `Elab Chemicals Ltd — Official Code of Conduct Policy: ${getShareUrl()}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <section
      id="code-of-conduct"
      className="border-t border-(--color-border) bg-white py-12"
    >
      <div className="mx-auto max-w-360 px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wider text-(--color-brand-blue) uppercase">
              WHAT WE BELIEVE · {CONDUCT_PREAMBLE.versionLabel}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-(--color-text)">
              Elab Code of Conduct (17 Principles)
            </h2>
            <p className="mt-1 text-sm text-(--color-muted)">
              Hover over or select any principle below to read our full ethical
              and compliance standard.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setTocOpen((v) => !v)}
            data-hint="Show or hide Table of Contents"
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-(--color-border) bg-(--color-surface) px-4 text-xs font-bold text-(--color-brand-navy) hover:border-(--color-brand-blue)"
          >
            {tocOpen ? (
              <>
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                Collapse Contents
              </>
            ) : (
              <>
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                Show Contents
              </>
            )}
          </button>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          {/* Collapsible Table of Contents */}
          {tocOpen && (
            <aside className="lg:col-span-4">
              <div className="rounded-xl border border-(--color-border) bg-(--color-surface) p-5 lg:sticky lg:top-24">
                <p className="text-xs font-bold tracking-wider text-(--color-muted) uppercase">
                  Table of Contents
                </p>
                <nav aria-label="Code of Conduct sections" className="mt-3 space-y-1">
                  {CONDUCT_GROUPS.map((group) => {
                    const isActive = activeGroup === group.id;
                    return (
                      <a
                        key={group.id}
                        href={`#conduct-${group.id}`}
                        onClick={() => setActiveGroup(group.id)}
                        className={`flex min-h-11 items-center rounded-md px-3 text-sm transition-colors ${
                          isActive
                            ? "bg-(--color-nav-active-bg) font-bold text-(--color-nav-active-ink)"
                            : "text-(--color-text) hover:bg-white"
                        }`}
                      >
                        {group.label}
                      </a>
                    );
                  })}
                </nav>

                <div className="mt-5 rounded-md bg-white p-3.5 text-xs border border-(--color-border)">
                  <p className="font-bold text-(--color-brand-navy)">
                    Ethics &amp; Compliance Desk
                  </p>
                  <p className="mt-1 text-(--color-muted)">
                    {primaryEmail} · {primaryPhone}
                  </p>
                </div>
              </div>
            </aside>
          )}

          {/* Reading & Hover-Expand Pane */}
          <div className={tocOpen ? "space-y-4 lg:col-span-8" : "space-y-4 lg:col-span-12"}>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-(--color-muted)"
                aria-hidden="true"
              />
              <input
                type="search"
                value={rawFilter}
                onChange={(e) => handleFilterChange(e.target.value)}
                placeholder="Filter principles by keyword (e.g. safety, bribery, conflict, sanctions, reporting)..."
                aria-label="Filter Code of Conduct principles"
                className="min-h-11 w-full rounded-md border border-(--color-border) bg-(--color-surface) pr-4 pl-10 text-sm text-(--color-text)"
              />
            </div>

            {/* Introduction & Guiding Rules */}
            {!filterText && (
              <div
                id="conduct-intro"
                className="space-y-4 rounded-xl border border-(--color-border) bg-(--color-surface) p-6"
              >
                <div>
                  <h3 className="text-base font-bold text-(--color-brand-navy)">
                    Introduction
                  </h3>
                  <div className="mt-2 space-y-2 text-sm text-(--color-muted)">
                    {CONDUCT_PREAMBLE.introduction.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </div>
                <div className="grid gap-4 border-t border-(--color-border) pt-4 md:grid-cols-3">
                  <div>
                    <h4 className="text-xs font-bold text-(--color-primary) uppercase">
                      Failure to Comply
                    </h4>
                    <p className="mt-1 text-xs text-(--color-muted)">
                      {CONDUCT_PREAMBLE.failureToComply}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-(--color-brand-navy) uppercase">
                      Responsibilities
                    </h4>
                    <p className="mt-1 text-xs text-(--color-muted)">
                      {CONDUCT_PREAMBLE.responsibilities}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-(--color-eco) uppercase">
                      The Guiding Principles
                    </h4>
                    <p className="mt-1 text-xs text-(--color-muted)">
                      {CONDUCT_PREAMBLE.guidingPrinciples}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Pacer-Inspired Hover & Click Collapsible Principles */}
            {filteredPrinciples.length === 0 ? (
              <div className="rounded-xl border border-(--color-border) bg-(--color-surface) p-8 text-center text-sm text-(--color-muted)">
                No Code of Conduct principles matched &ldquo;{rawFilter}&rdquo;.
              </div>
            ) : (
              <div className="divide-y divide-(--color-border) overflow-hidden rounded-xl border border-(--color-border) bg-white">
                {filteredPrinciples.map((p, index) => {
                  const isOpen = Boolean(filterText) || expandedPrinciple === p.number;
                  const firstInGroup =
                    index === 0 ||
                    filteredPrinciples[index - 1].groupId !== p.groupId;

                  return (
                    <article
                      key={p.number}
                      id={firstInGroup ? `conduct-${p.groupId}` : undefined}
                      onMouseEnter={() => {
                        if (!filterText) setExpandedPrinciple(p.number);
                      }}
                      className={`transition-colors ${
                        isOpen ? "bg-(--color-nav-active-bg)/45" : "bg-white"
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setExpandedPrinciple((prev) =>
                            prev === p.number ? null : p.number
                          )
                        }
                        className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-3.5 text-left"
                      >
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="rounded bg-(--color-nav-active-bg) px-2.5 py-0.5 font-mono text-xs font-bold text-(--color-brand-navy)">
                            {String(p.number).padStart(2, "0")}
                          </span>
                          <h3 className="text-base font-bold text-(--color-text)">
                            {p.title}
                          </h3>
                        </div>
                        {isOpen ? (
                          <ChevronDown
                            className="h-4 w-4 shrink-0 text-(--color-brand-blue)"
                            aria-hidden="true"
                          />
                        ) : (
                          <ChevronRight
                            className="h-4 w-4 shrink-0 text-(--color-muted)"
                            aria-hidden="true"
                          />
                        )}
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 pl-14 text-sm leading-relaxed text-(--color-muted)">
                          <p>{p.summary}</p>
                          {p.bullets && p.bullets.length > 0 && (
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-(--color-text)">
                              {p.bullets.map((b) => (
                                <li key={b}>{b}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            <p className="text-center text-sm font-semibold italic text-(--color-brand-blue)">
              {CONDUCT_PREAMBLE.closingCommitment}
            </p>

            {/* View-Only & Shareable Official Code of Conduct PDF Card */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-(--color-brand-blue)/40 bg-(--color-surface) p-5">
              <div>
                <p className="text-xs font-bold tracking-wider text-(--color-brand-navy) uppercase">
                  OFFICIAL POLICY DOCUMENT (READ-ONLY)
                </p>
                <p className="mt-1 text-sm font-bold text-(--color-text)">
                  Code of Conduct Policy for Elab Chemicals Limited
                </p>
                <p className="text-xs text-(--color-muted)">
                  {pdfUrl
                    ? "Open to read inline or share via link with rich Open Graph preview."
                    : "Upload the official PDF in Admin Site & Branches to enable inline reading."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {pdfUrl && (
                  <button
                    type="button"
                    onClick={() => setPdfModalOpen(true)}
                    data-hint="Open read-only Code of Conduct PDF"
                    className="inline-flex min-h-11 items-center gap-2 rounded-md bg-(--color-brand-navy) px-4 text-sm font-bold text-white"
                  >
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    Read Official PDF
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  data-hint="Copy shareable Code of Conduct link"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-(--color-border) bg-white px-3.5 text-xs font-bold text-(--color-text)"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-4 w-4 text-(--color-eco)" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy Share Link
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  data-hint="Share Code of Conduct on WhatsApp"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-(--color-eco) bg-white px-3.5 text-xs font-bold text-(--color-eco)"
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  Share
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* View-Only Inline PDF Modal (No Download Button, Toolbar Hidden) */}
      {pdfModalOpen && pdfUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Elab Code of Conduct Official Policy PDF"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#0f3d68]/65 p-4"
        >
          <div
            onContextMenu={(e) => e.preventDefault()}
            className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-(--color-border) px-5 py-3">
              <div>
                <p className="text-base font-bold text-(--color-brand-navy)">
                  Code of Conduct Policy — Elab Chemicals Limited (View Only)
                </p>
                <p className="text-xs text-(--color-muted)">
                  {CONDUCT_PREAMBLE.versionLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPdfModalOpen(false)}
                aria-label="Close PDF viewer"
                data-hint="Close policy viewer"
                className="flex h-10 w-10 items-center justify-center rounded-md border border-(--color-border)"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <iframe
              src={`${pdfUrl}#toolbar=0&navpanes=0&scrollbar=1`}
              title="Elab Chemicals Code of Conduct Policy"
              className="flex-1 w-full bg-(--color-surface)"
            />
          </div>
        </div>
      )}
    </section>
  );
}