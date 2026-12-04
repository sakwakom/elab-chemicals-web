"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import {
  CONDUCT_GROUPS,
  CONDUCT_PRINCIPLES,
} from "@/features/about/code-of-conduct-data";
import { debounce } from "@/lib/debounce";

export function CodeOfConductReader() {
  const [activeGroup, setActiveGroup] = useState<string>("intro");
  const [rawFilter, setRawFilter] = useState("");
  const [filterText, setFilterText] = useState("");
  const [openMobileGroup, setOpenMobileGroup] = useState<string>("integrity-hse");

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
        `principle ${p.number}`.includes(q)
    );
  }, [filterText]);

  return (
    <section
      id="code-of-conduct"
      className="border-t border-[var(--color-border)] bg-[var(--color-surface)] py-12"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-8">
        {/* Single Section Header + Single Download Button */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[var(--color-text)]">
              Code of Conduct
            </h2>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              Our unified ethical standards across all 17 Elab principles.
            </p>
          </div>

        
        </div>

        {/* Desktop Split: Sticky TOC + Searchable Reading Pane */}
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-24 rounded-[12px] border border-[var(--color-border)] bg-white p-5">
              <p className="text-xs font-bold tracking-wider text-[var(--color-muted)] uppercase">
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
                      className={`flex min-h-[44px] items-center rounded-[6px] px-3 text-sm transition-colors ${
                        isActive
                          ? "bg-[var(--color-nav-active-bg)] font-bold text-[var(--color-nav-active-ink)]"
                          : "text-[var(--color-text)] hover:bg-[var(--color-surface)]"
                      }`}
                    >
                      {group.label}
                    </a>
                  );
                })}
              </nav>

              <div className="mt-5 rounded-[6px] bg-[var(--color-surface-alt)] p-3.5 text-xs">
                <p className="font-bold text-[var(--color-brand-navy)]">
                  Ethics &amp; Compliance Desk
                </p>
                <p className="mt-1 text-[var(--color-muted)]">
                  info@elabchemicals.com · +254 (0) 705 789 408
                </p>
              </div>
            </div>
          </aside>

          {/* Right Pane */}
          <div className="space-y-4 lg:col-span-8">
            {/* Keyword Search */}
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-[var(--color-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={rawFilter}
                onChange={(e) => handleFilterChange(e.target.value)}
                placeholder="Filter principles by keyword (e.g. safety, bribery, privacy, reporting)..."
                aria-label="Filter Code of Conduct principles"
                className="min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] bg-white pr-4 pl-10 text-sm text-[var(--color-text)]"
              />
            </div>

            {/* Introduction Box */}
            {!filterText && (
              <div
                id="conduct-intro"
                className="rounded-[12px] border border-[var(--color-border)] bg-white p-6"
              >
                <h3 className="text-base font-bold text-[var(--color-brand-navy)]">
                  Introduction &amp; Guiding Principles
                </h3>
                <p className="mt-2 text-sm text-[var(--color-muted)]">
                  Each day we work to build a stronger Elab Chemicals Ltd through
                  integrity, chemical safety, environmental care, and strict regulatory
                  compliance. This Code guides every director, employee, distributor,
                  and technical representative acting on our behalf.
                </p>
              </div>
            )}

            {/* Mobile Clean Accordions (< 1024px) */}
            <div className="space-y-3 lg:hidden">
              {CONDUCT_GROUPS.filter((g) => g.id !== "intro").map((group) => {
                const items = filteredPrinciples.filter((p) => p.groupId === group.id);
                if (items.length === 0) return null;
                const isOpen = openMobileGroup === group.id || Boolean(filterText);

                return (
                  <div
                    key={group.id}
                    className="rounded-[12px] border border-[var(--color-border)] bg-white"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMobileGroup(isOpen ? "" : group.id)
                      }
                      className="flex min-h-[48px] w-full items-center justify-between px-4 py-3 text-left text-sm font-bold text-[var(--color-brand-navy)]"
                    >
                      <span>{group.label}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="space-y-3 border-t border-[var(--color-surface-alt)] p-4">
                        {items.map((p) => (
                          <div key={p.number}>
                            <p className="font-mono text-xs font-bold text-[var(--color-brand-blue)]">
                              PRINCIPLE {String(p.number).padStart(2, "0")}
                            </p>
                            <h4 className="text-sm font-bold text-[var(--color-text)]">
                              {p.title}
                            </h4>
                            <p className="mt-1 text-sm text-[var(--color-muted)]">
                              {p.summary}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Principle Cards (>= 1024px) */}
            <div className="hidden space-y-3 lg:block">
              {filteredPrinciples.length === 0 ? (
                <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-8 text-center text-sm text-[var(--color-muted)]">
                  No Code of Conduct principles matched &ldquo;{rawFilter}&rdquo;.
                </div>
              ) : (
                filteredPrinciples.map((p, index) => {
                  const firstInGroup =
                    index === 0 ||
                    filteredPrinciples[index - 1].groupId !== p.groupId;

                  return (
                    <article
                      key={p.number}
                      id={firstInGroup ? `conduct-${p.groupId}` : undefined}
                      className="rounded-[12px] border border-[var(--color-border)] bg-white p-5"
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="rounded-[4px] bg-[var(--color-nav-active-bg)] px-2.5 py-0.5 font-mono text-xs font-bold text-[var(--color-brand-navy)]">
                          PRINCIPLE {String(p.number).padStart(2, "0")}
                        </span>
                        <h3 className="text-base font-bold text-[var(--color-text)]">
                          {p.title}
                        </h3>
                      </div>
                      <p className="mt-2 text-sm text-[var(--color-muted)]">
                        {p.summary}
                      </p>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}