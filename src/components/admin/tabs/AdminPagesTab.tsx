"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  FileText,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { AssetPickerField } from "@/components/admin/AssetPickerField";
import { safeFetchJson } from "@/lib/fetch-json";
import {
  buildPageFromTemplate,
  PAGE_TEMPLATES,
  type DynamicPage,
  type DynamicPageBlock,
  type PageTemplateId,
} from "@/features/admin/pages";
import type { ProductFactSheet } from "@/features/catalog/schema";

interface AdminPagesTabProps {
  pages: DynamicPage[];
  products: ProductFactSheet[];
  onPagesUpdated: (pages: DynamicPage[]) => void;
  onActivityRefresh: () => Promise<void>;
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function AdminPagesTab({
  pages,
  products,
  onPagesUpdated,
  onActivityRefresh,
}: AdminPagesTabProps) {
  const [editing, setEditing] = useState<DynamicPage>(
    () => pages[0] ?? buildPageFromTemplate("about-split", "Careers at Elab", "careers")
  );
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const isExisting = pages.some((p) => p.id === editing.id);

  const selectPage = (pg: DynamicPage) => {
    setEditing(structuredClone(pg));
    setConfirmDelete(false);
    setNotice(null);
  };

  const startFromTemplate = (templateId: PageTemplateId) => {
    const title =
      templateId === "about-split"
        ? "New About / Division Page"
        : templateId === "solutions-grid"
        ? "New Industry Solutions"
        : templateId === "compliance-accordion"
        ? "New Compliance & QA Policy"
        : "New Campaign Page";
    const slug = `${toSlug(templateId)}-${crypto.randomUUID().slice(0, 4)}`;
    selectPage(buildPageFromTemplate(templateId, title, slug));
  };

  const addBlock = (type: DynamicPageBlock["type"]) => {
    const id = `blk-${crypto.randomUUID().slice(0, 6)}`;
    const next: DynamicPageBlock =
      type === "richtext"
        ? { id, type: "richtext", heading: "Section Heading", body: "" }
        : type === "split-media"
        ? {
            id,
            type: "split-media",
            eyebrow: "SECTION",
            heading: "Heading",
            body: "",
            imageUrl: "",
            imageAlt: editing.title,
            imagePosition: "right",
          }
        : type === "features-grid"
        ? {
            id,
            type: "features-grid",
            heading: "Highlights",
            items: [{ badge: "01", title: "Key Benefit", description: "Description" }],
          }
        : type === "faq-list"
        ? {
            id,
            type: "faq-list",
            heading: "Standards / FAQs",
            items: [{ question: "Question or Principle", answer: "Details..." }],
          }
        : type === "cta-banner"
        ? {
            id,
            type: "cta-banner",
            heading: "Book an On-Site Assessment",
            subtitle: "Speak with our Thika laboratory team.",
            buttonLabel: "Contact Us",
            buttonHref: "/contact?topic=audit",
            tone: "eco",
          }
        : type === "product-showcase"
        ? {
            id,
            type: "product-showcase",
            heading: "Recommended Products",
            productSlugs: products.slice(0, 3).map((p) => p.slug),
          }
        : {
            id,
            type: "pdf-viewer",
            heading: "Policy / Technical PDF",
            pdfUrl: "",
            viewOnly: true,
          };

    setEditing((p) => ({ ...p, blocks: [...p.blocks, next] }));
  };

  const updateBlock = (idx: number, nextBlock: DynamicPageBlock) => {
    setEditing((p) => {
      const copy = [...p.blocks];
      copy[idx] = nextBlock;
      return { ...p, blocks: copy };
    });
  };

  const moveBlock = (idx: number, delta: -1 | 1) => {
    setEditing((p) => {
      const target = idx + delta;
      if (target < 0 || target >= p.blocks.length) return p;
      const copy = [...p.blocks];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return { ...p, blocks: copy };
    });
  };

  const savePage = async (status: "draft" | "published") => {
    if (saving) return;
    setSaving(true);
    setNotice(null);
    const payload: DynamicPage = {
      ...editing,
      slug: editing.slug.trim() || toSlug(editing.title),
      status,
    };

    const res = await safeFetchJson<{
      ok: boolean;
      page?: DynamicPage;
      pages?: DynamicPage[];
      persisted?: boolean;
      persistenceError?: string;
      error?: string;
    }>("/api/admin/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setSaving(false);
    if (!res.ok) {
      setNotice({ type: "err", text: res.error });
      return;
    }

    if (res.data.pages) onPagesUpdated(res.data.pages);
    if (res.data.page) selectPage(res.data.page);

    const warn =
      res.data.persisted === false && res.data.persistenceError
        ? ` (${res.data.persistenceError})`
        : "";
    setNotice({
      type: "ok",
      text:
        status === "published"
          ? `Published "/${payload.slug}" live${warn}`
          : `Saved draft "/${payload.slug}"${warn}`,
    });
    await onActivityRefresh();
  };

  const handleDelete = async () => {
    if (!isExisting || saving) return;
    setSaving(true);
    setNotice(null);
    const res = await safeFetchJson<{
      ok: boolean;
      pages?: DynamicPage[];
      error?: string;
    }>("/api/admin/pages", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: editing.id }),
    });
    setSaving(false);
    setConfirmDelete(false);
    if (!res.ok) {
      setNotice({ type: "err", text: res.error });
      return;
    }
    const nextList = res.data.pages ?? [];
    onPagesUpdated(nextList);
    selectPage(
      nextList[0] ?? buildPageFromTemplate("about-split", "New Elab Page", "new-page")
    );
    setNotice({ type: "ok", text: "Page deleted." });
    await onActivityRefresh();
  };

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      {/* Left Sidebar: Existing Pages + Starter Templates */}
      <div className="space-y-4 xl:col-span-4">
        <div className="rounded-xl border border-(--color-border) bg-white p-5">
          <h2 className="text-base font-bold text-(--color-text)">
            Custom Pages ({pages.length})
          </h2>
          <p className="mt-1 text-xs text-(--color-muted)">
            Build pages from templates and attach them to any menu in Menus &amp; Spotlights.
          </p>
          {pages.length === 0 ? (
            <p className="mt-3 text-xs text-(--color-muted)">
              No custom pages saved yet. Pick a starter template below to create one.
            </p>
          ) : (
            <ul className="mt-3 max-h-60 space-y-1.5 overflow-y-auto">
              {pages.map((pg) => (
                <li key={pg.id}>
                  <button
                    type="button"
                    onClick={() => selectPage(pg)}
                    className={`flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-xs ${
                      pg.id === editing.id
                        ? "border-(--color-brand-blue) bg-(--color-nav-active-bg) font-bold text-(--color-brand-navy)"
                        : "border-(--color-border) bg-(--color-surface)"
                    }`}
                  >
                    <span className="truncate">{pg.title}</span>
                    <span className="ml-2 shrink-0 font-mono text-[10px] uppercase">
                      {pg.status} · /{pg.slug}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-(--color-border) bg-white p-5">
          <h3 className="text-sm font-bold text-(--color-brand-navy)">
            Start From Site Template
          </h3>
          <div className="mt-3 space-y-2">
            {PAGE_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => startFromTemplate(tpl.id)}
                className="w-full rounded-lg border border-(--color-border) bg-(--color-surface) p-3 text-left hover:border-(--color-brand-blue) hover:bg-(--color-nav-active-bg)"
              >
                <p className="flex items-center justify-between text-xs font-bold text-(--color-text)">
                  <span>{tpl.name}</span>
                  <Plus className="h-3.5 w-3.5 text-(--color-brand-blue)" />
                </p>
                <p className="mt-1 text-[11px] text-(--color-muted)">
                  {tpl.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Page Composer */}
      <div className="space-y-4 rounded-xl border border-(--color-border) bg-white p-6 xl:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-(--color-text)">
            Page Builder ({editing.templateId})
          </h2>
          <span className="rounded bg-(--color-surface-alt) px-2.5 py-1 font-mono text-xs font-bold uppercase text-(--color-brand-navy)">
            /{editing.slug || "slug"} · {editing.status}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            placeholder="Page Title *"
            value={editing.title}
            onChange={(e) => setEditing((p) => ({ ...p, title: e.target.value }))}
            className="min-h-10 rounded-[6px] border border-(--color-border) px-3 text-sm font-semibold"
          />
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="url-slug *"
              value={editing.slug}
              onChange={(e) => setEditing((p) => ({ ...p, slug: toSlug(e.target.value) }))}
              className="min-h-10 flex-1 rounded-[6px] border border-(--color-border) px-3 font-mono text-sm"
            />
            <button
              type="button"
              onClick={() => setEditing((p) => ({ ...p, slug: toSlug(p.title) }))}
              className="rounded-[6px] border border-(--color-border) px-3 text-xs font-semibold text-(--color-brand-blue)"
            >
              Auto
            </button>
          </div>
        </div>

        <div className="space-y-3 rounded-lg border border-(--color-border) bg-(--color-surface) p-4">
          <p className="text-xs font-bold text-(--color-brand-navy) uppercase">
            Page Hero Banner
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Hero Eyebrow Badge"
              value={editing.heroBadge}
              onChange={(e) => setEditing((p) => ({ ...p, heroBadge: e.target.value }))}
              className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-xs font-bold"
            />
            <input
              type="text"
              placeholder="SEO Meta Description"
              value={editing.metaDescription}
              onChange={(e) =>
                setEditing((p) => ({ ...p, metaDescription: e.target.value }))
              }
              className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-xs"
            />
          </div>
          <input
            type="text"
            placeholder="Hero Headline *"
            value={editing.heroTitle}
            onChange={(e) => setEditing((p) => ({ ...p, heroTitle: e.target.value }))}
            className="min-h-10 w-full rounded border border-(--color-border) bg-white px-3 text-sm font-bold"
          />
          <textarea
            rows={2}
            placeholder="Hero Subtitle"
            value={editing.heroSubtitle}
            onChange={(e) => setEditing((p) => ({ ...p, heroSubtitle: e.target.value }))}
            className="w-full rounded border border-(--color-border) bg-white px-3 py-2 text-xs"
          />
          <AssetPickerField
            label="Hero Background Photo (Optional)"
            kind="image"
            folder="about"
            value={editing.heroImageUrl}
            onChange={(url) => setEditing((p) => ({ ...p, heroImageUrl: url }))}
          />
        </div>

        {/* Modular Blocks */}
        <div className="space-y-3 border-t border-(--color-surface-alt) pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-(--color-brand-navy) uppercase">
              Page Sections ({editing.blocks.length})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ["richtext", "+ Text"],
                  ["split-media", "+ Split Photo"],
                  ["features-grid", "+ Grid Cards"],
                  ["faq-list", "+ Accordion"],
                  ["product-showcase", "+ Products"],
                  ["cta-banner", "+ CTA Banner"],
                  ["pdf-viewer", "+ PDF"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => addBlock(key)}
                  className="rounded border border-(--color-brand-blue) bg-(--color-nav-active-bg) px-2.5 py-1 text-xs font-semibold text-(--color-brand-navy)"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {editing.blocks.map((blk, idx) => (
            <div
              key={blk.id}
              className="space-y-2.5 rounded-lg border border-(--color-border) bg-(--color-surface) p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold uppercase text-(--color-brand-blue)">
                  #{idx + 1} · {blk.type}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => moveBlock(idx, -1)}
                    className="rounded border border-(--color-border) bg-white p-1"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveBlock(idx, 1)}
                    className="rounded border border-(--color-border) bg-white p-1"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing((p) => ({
                        ...p,
                        blocks: p.blocks.filter((_, i) => i !== idx),
                      }))
                    }
                    className="rounded border border-red-200 bg-white p-1 text-(--color-primary)"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {blk.type === "richtext" && (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Section Heading"
                    value={blk.heading}
                    onChange={(e) => updateBlock(idx, { ...blk, heading: e.target.value })}
                    className="min-h-9 w-full rounded border border-(--color-border) bg-white px-3 text-sm font-semibold"
                  />
                  <textarea
                    rows={3}
                    placeholder="Paragraphs..."
                    value={blk.body}
                    onChange={(e) => updateBlock(idx, { ...blk, body: e.target.value })}
                    className="w-full rounded border border-(--color-border) bg-white px-3 py-2 text-xs"
                  />
                </div>
              )}

              {blk.type === "split-media" && (
                <div className="space-y-2">
                  <div className="grid gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      placeholder="Eyebrow"
                      value={blk.eyebrow}
                      onChange={(e) => updateBlock(idx, { ...blk, eyebrow: e.target.value })}
                      className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-xs font-bold"
                    />
                    <input
                      type="text"
                      placeholder="Heading"
                      value={blk.heading}
                      onChange={(e) => updateBlock(idx, { ...blk, heading: e.target.value })}
                      className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-xs font-semibold"
                    />
                    <select
                      value={blk.imagePosition}
                      onChange={(e) =>
                        updateBlock(idx, {
                          ...blk,
                          imagePosition: e.target.value as "left" | "right",
                        })
                      }
                      className="min-h-9 rounded border border-(--color-border) bg-white px-2 text-xs"
                    >
                      <option value="right">Photo on Right</option>
                      <option value="left">Photo on Left</option>
                    </select>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Copy..."
                    value={blk.body}
                    onChange={(e) => updateBlock(idx, { ...blk, body: e.target.value })}
                    className="w-full rounded border border-(--color-border) bg-white px-3 py-2 text-xs"
                  />
                  <AssetPickerField
                    label="Split Photo"
                    kind="image"
                    folder="about"
                    value={blk.imageUrl}
                    onChange={(url) => updateBlock(idx, { ...blk, imageUrl: url })}
                  />
                </div>
              )}

              {blk.type === "features-grid" && (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Grid Heading"
                    value={blk.heading}
                    onChange={(e) => updateBlock(idx, { ...blk, heading: e.target.value })}
                    className="min-h-9 w-full rounded border border-(--color-border) bg-white px-3 text-xs font-bold"
                  />
                  {blk.items.map((item, cIdx) => (
                    <div key={cIdx} className="grid gap-2 sm:grid-cols-12">
                      <input
                        type="text"
                        placeholder="Badge"
                        value={item.badge}
                        onChange={(e) => {
                          const items = [...blk.items];
                          items[cIdx] = { ...item, badge: e.target.value };
                          updateBlock(idx, { ...blk, items });
                        }}
                        className="min-h-8 rounded border border-(--color-border) bg-white px-2 font-mono text-xs sm:col-span-2"
                      />
                      <input
                        type="text"
                        placeholder="Card Title"
                        value={item.title}
                        onChange={(e) => {
                          const items = [...blk.items];
                          items[cIdx] = { ...item, title: e.target.value };
                          updateBlock(idx, { ...blk, items });
                        }}
                        className="min-h-8 rounded border border-(--color-border) bg-white px-2 text-xs font-semibold sm:col-span-4"
                      />
                      <input
                        type="text"
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) => {
                          const items = [...blk.items];
                          items[cIdx] = { ...item, description: e.target.value };
                          updateBlock(idx, { ...blk, items });
                        }}
                        className="min-h-8 rounded border border-(--color-border) bg-white px-2 text-xs sm:col-span-5"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateBlock(idx, {
                            ...blk,
                            items: blk.items.filter((_, j) => j !== cIdx),
                          })
                        }
                        className="text-xs font-semibold text-(--color-primary) sm:col-span-1"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      updateBlock(idx, {
                        ...blk,
                        items: [
                          ...blk.items,
                          { badge: "NEW", title: "New Card", description: "" },
                        ],
                      })
                    }
                    className="text-xs font-bold text-(--color-brand-blue)"
                  >
                    + Add Grid Card
                  </button>
                </div>
              )}

              {blk.type === "faq-list" && (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Accordion Heading"
                    value={blk.heading}
                    onChange={(e) => updateBlock(idx, { ...blk, heading: e.target.value })}
                    className="min-h-9 w-full rounded border border-(--color-border) bg-white px-3 text-xs font-bold"
                  />
                  {blk.items.map((item, fIdx) => (
                    <div key={fIdx} className="space-y-1 rounded border border-(--color-border) bg-white p-2">
                      <input
                        type="text"
                        placeholder="Title / Question"
                        value={item.question}
                        onChange={(e) => {
                          const items = [...blk.items];
                          items[fIdx] = { ...item, question: e.target.value };
                          updateBlock(idx, { ...blk, items });
                        }}
                        className="min-h-8 w-full rounded border border-(--color-border) px-2 text-xs font-semibold"
                      />
                      <textarea
                        rows={2}
                        placeholder="Answer / Principle body"
                        value={item.answer}
                        onChange={(e) => {
                          const items = [...blk.items];
                          items[fIdx] = { ...item, answer: e.target.value };
                          updateBlock(idx, { ...blk, items });
                        }}
                        className="w-full rounded border border-(--color-border) p-2 text-xs"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      updateBlock(idx, {
                        ...blk,
                        items: [
                          ...blk.items,
                          { question: "New Item", answer: "Details..." },
                        ],
                      })
                    }
                    className="text-xs font-bold text-(--color-brand-blue)"
                  >
                    + Add Accordion Row
                  </button>
                </div>
              )}

              {blk.type === "cta-banner" && (
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Banner Heading"
                    value={blk.heading}
                    onChange={(e) => updateBlock(idx, { ...blk, heading: e.target.value })}
                    className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-xs font-bold"
                  />
                  <input
                    type="text"
                    placeholder="Subtitle"
                    value={blk.subtitle}
                    onChange={(e) => updateBlock(idx, { ...blk, subtitle: e.target.value })}
                    className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Button Label"
                    value={blk.buttonLabel}
                    onChange={(e) => updateBlock(idx, { ...blk, buttonLabel: e.target.value })}
                    className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Button URL (/contact?topic=audit)"
                    value={blk.buttonHref}
                    onChange={(e) => updateBlock(idx, { ...blk, buttonHref: e.target.value })}
                    className="min-h-9 rounded border border-(--color-border) bg-white px-3 font-mono text-xs"
                  />
                </div>
              )}

              {blk.type === "product-showcase" && (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Showcase Heading"
                    value={blk.heading}
                    onChange={(e) => updateBlock(idx, { ...blk, heading: e.target.value })}
                    className="min-h-9 w-full rounded border border-(--color-border) bg-white px-3 text-xs font-bold"
                  />
                  <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto rounded border border-(--color-border) bg-white p-2">
                    {products.map((p) => {
                      const active = blk.productSlugs.includes(p.slug);
                      return (
                        <button
                          key={p.slug}
                          type="button"
                          onClick={() =>
                            updateBlock(idx, {
                              ...blk,
                              productSlugs: active
                                ? blk.productSlugs.filter((s) => s !== p.slug)
                                : [...blk.productSlugs, p.slug],
                            })
                          }
                          className={`rounded px-2 py-0.5 text-xs ${
                            active
                              ? "bg-(--color-eco) font-semibold text-white"
                              : "bg-(--color-surface) text-(--color-text)"
                          }`}
                        >
                          {p.canonicalName}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {blk.type === "pdf-viewer" && (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Document Title"
                    value={blk.heading}
                    onChange={(e) => updateBlock(idx, { ...blk, heading: e.target.value })}
                    className="min-h-9 w-full rounded border border-(--color-border) bg-white px-3 text-xs font-bold"
                  />
                  <AssetPickerField
                    label="Attach PDF"
                    kind="pdf"
                    folder="conduct"
                    value={blk.pdfUrl}
                    onChange={(url) => updateBlock(idx, { ...blk, pdfUrl: url })}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {notice && (
          <div
            className={`flex items-center gap-2 rounded-[6px] p-3 text-xs font-semibold ${
              notice.type === "ok"
                ? "bg-emerald-50 text-(--color-eco)"
                : "bg-red-50 text-(--color-primary)"
            }`}
          >
            {notice.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{notice.text}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => savePage("draft")}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-[6px] border border-(--color-border) px-4 text-xs font-bold"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              Save Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => savePage("published")}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-[6px] bg-(--color-eco) px-5 text-xs font-bold text-white"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Publish Live
            </button>
            {editing.status === "published" && editing.slug && (
              <Link
                href={`/${editing.slug}`}
                target="_blank"
                className="inline-flex min-h-10 items-center gap-1 text-xs font-bold text-(--color-brand-blue) hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                View /{editing.slug}
              </Link>
            )}
          </div>

          {isExisting && (
            <div className="flex items-center gap-2">
              {confirmDelete ? (
                <>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleDelete}
                    className="min-h-10 rounded-[6px] bg-(--color-primary) px-3 text-xs font-bold text-white"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-10 rounded-[6px] border border-(--color-border) px-3 text-xs"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex min-h-10 items-center gap-1 rounded-[6px] border border-red-200 px-3 text-xs font-bold text-(--color-primary)"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete Page
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}