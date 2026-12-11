"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Lock,
  Plus,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { AssetPickerField } from "@/components/admin/AssetPickerField";
import type { AdminSession } from "@/features/admin/auth-store";
import {
  isAllowedSocialEmbedUrl,
  validateArticleForPublish,
  type ArticleBlock,
  type EditorialArticle,
} from "@/features/admin/editorial";
import { safeFetchJson } from "@/lib/fetch-json";
import { canTransitionArticleStatus, type RbacActor } from "@/features/admin/rbac";
import type { ProductFactSheet } from "@/features/catalog/schema";
import { UNIFIED_CATEGORIES, UNIFIED_TAGS, type UnifiedCategory } from "@/features/catalog/taxonomy";

interface AdminEditorialTabProps {
  session: AdminSession;
  articles: EditorialArticle[];
  products: ProductFactSheet[];
  categories: UnifiedCategory[];
  whatsappNumber: string;
  canPublishArticles: boolean;
  canFeatureArticles: boolean;
  initialArticleId?: string | null;
  onArticlesUpdated: (articles: EditorialArticle[]) => void;
  onActivityRefresh: () => Promise<void>;
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createEmptyArticle(
  session: AdminSession,
  categories: UnifiedCategory[]
): EditorialArticle {
  const firstCat = categories[0] ?? UNIFIED_CATEGORIES[0];
  return {
    id: `art-${crypto.randomUUID().slice(0, 8)}`,
    title: "",
    slug: "",
    legacySlugs: [],
    excerpt: "",
    heroImageUrl: "/images/elab-logo.jpg",
    categorySlug: firstCat.slug,
    tags: ["food-safety"],
    relatedProductSlugs: [],
    blocks: [
      { id: `blk-${crypto.randomUUID().slice(0, 8)}`, type: "richtext", heading: "", body: "" },
    ],
    status: "draft",
    isFeatured: false,
    featuredForMenu: false,
    authorEmail: session.email,
    authorName: session.name,
    approvedByEmail: null,
    publishedAt: null,
    socialPublishedAt: null,
    viewCountTotal: 0,
  };
}

export function AdminEditorialTab({
  session,
  articles,
  products,
  categories,
  whatsappNumber,
  canPublishArticles,
  canFeatureArticles,
  initialArticleId,
  onArticlesUpdated,
  onActivityRefresh,
}: AdminEditorialTabProps) {
  const actor: RbacActor = {
    role: session.role,
    status: "ACTIVE",
    permissions: session.permissions,
  };

  const [editing, setEditing] = useState<EditorialArticle>(() => {
    const found = initialArticleId
      ? articles.find((a) => a.id === initialArticleId)
      : undefined;
    return found ?? articles[0] ?? createEmptyArticle(session, categories);
  });
  const [customTag, setCustomTag] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [drawerArticle, setDrawerArticle] = useState<EditorialArticle | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const isExistingArticle = articles.some((a) => a.id === editing.id);
  const isPublishedPermalink = editing.status === "published" && Boolean(editing.publishedAt);
  const canDeleteCurrent =
    isExistingArticle &&
    (session.role === "super_admin" ||
      (editing.authorEmail.toLowerCase() === session.email.toLowerCase() &&
        (editing.status !== "published" || canPublishArticles)));

  const selectArticle = (article: EditorialArticle) => {
    setEditing({
      ...article,
      legacySlugs: [...(article.legacySlugs ?? [])],
      tags: [...article.tags],
      relatedProductSlugs: [...article.relatedProductSlugs],
      blocks: article.blocks.map((b) => ({ ...b })),
    });
    setConfirmDelete(false);
    setMessage(null);
  };

  const addBlock = (type: ArticleBlock["type"]) => {
    const id = `blk-${crypto.randomUUID().slice(0, 8)}`;
    const next: ArticleBlock =
      type === "richtext"
        ? { id, type: "richtext", heading: "", body: "" }
        : type === "image"
        ? { id, type: "image", url: "", caption: "" }
        : type === "social"
        ? { id, type: "social", platform: "youtube", url: "" }
        : type === "whatsapp"
        ? {
            id,
            type: "whatsapp",
            ctaLabel: "Book a Technical Site Audit",
            prefilledMessage: "Hello Elab Team, we need assistance with...",
            phoneNumber: whatsappNumber || "",
          }
        : { id, type: "product", productSlug: products[0]?.slug ?? "alkatex-g" };

    setEditing((p) => ({ ...p, blocks: [...p.blocks, next] }));
  };

  const updateBlock = (index: number, updated: ArticleBlock) => {
    setEditing((p) => {
      const next = [...p.blocks];
      next[index] = updated;
      return { ...p, blocks: next };
    });
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    setEditing((p) => {
      const target = index + delta;
      if (target < 0 || target >= p.blocks.length) return p;
      const next = [...p.blocks];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return { ...p, blocks: next };
    });
  };

  const saveWithStatus = async (
    targetStatus: "draft" | "pending_approval" | "published"
  ) => {
    if (saving) return;
    if (!canTransitionArticleStatus(actor, targetStatus)) {
      setMessage({
        type: "err",
        text: "Your account requires Super Admin approval to publish live.",
      });
      return;
    }

    const candidate = {
      ...editing,
      slug: editing.slug.trim() || toSlug(editing.title),
      status: targetStatus,
    };

    if (targetStatus === "published") {
      const err = validateArticleForPublish(candidate);
      if (err) {
        setMessage({ type: "err", text: err });
        return;
      }
    }

    for (const blk of candidate.blocks) {
      if (blk.type === "social" && !isAllowedSocialEmbedUrl(blk.url)) {
        setMessage({
          type: "err",
          text: "Embed URLs must use HTTPS from YouTube, X/Twitter, or Facebook.",
        });
        return;
      }
    }

    setSaving(true);
    setMessage(null);
    const result = await safeFetchJson<{
      ok: boolean;
      article?: EditorialArticle;
      shouldBroadcastSocial?: boolean;
      persisted?: boolean;
      persistenceError?: string;
      articles?: EditorialArticle[];
      error?: string;
    }>("/api/admin/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: candidate.id,
        title: candidate.title,
        slug: candidate.slug,
        excerpt: candidate.excerpt,
        heroImageUrl: candidate.heroImageUrl,
        categorySlug: candidate.categorySlug,
        tags: candidate.tags,
        relatedProductSlugs: candidate.relatedProductSlugs,
        blocks: candidate.blocks,
        status: targetStatus,
        isFeatured: candidate.isFeatured,
        featuredForMenu: candidate.featuredForMenu,
      }),
    });

    setSaving(false);
    if (!result.ok || !result.data.article) {
      setMessage({ type: "err", text: result.ok ? "Unable to save article." : result.error });
      return;
    }

    if (result.data.articles) onArticlesUpdated(result.data.articles);
    selectArticle(result.data.article);

    const warn =
      result.data.persisted === false && result.data.persistenceError
        ? ` (${result.data.persistenceError})`
        : "";
    setMessage({
      type: "ok",
      text:
        (targetStatus === "published"
          ? `Published "${result.data.article.title}" live.`
          : targetStatus === "pending_approval"
          ? `Submitted "${result.data.article.title}" for approval.`
          : `Saved draft "${result.data.article.title}".`) + warn,
    });

    if (result.data.shouldBroadcastSocial) {
      setDrawerArticle(result.data.article);
      setCopiedMsg(false);
      const canonical = `${
        typeof window !== "undefined" ? window.location.origin : "https://elabchemicals.com"
      }/news/${result.data.article.slug}`;
      const formatted = `*${result.data.article.title}*\n${result.data.article.excerpt}\nRead more: ${canonical}`;
      navigator.clipboard?.writeText(formatted).then(() => setCopiedMsg(true)).catch(() => {});
    }
    await onActivityRefresh();
  };

  const handleDeleteArticle = async () => {
    if (!canDeleteCurrent || saving) return;
    setSaving(true);
    setMessage(null);
    const res = await safeFetchJson<{
      ok: boolean;
      articles?: EditorialArticle[];
      persisted?: boolean;
      persistenceError?: string;
      error?: string;
    }>("/api/admin/articles", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: editing.id }),
    });
    setSaving(false);
    setConfirmDelete(false);

    if (!res.ok) {
      setMessage({ type: "err", text: res.error });
      return;
    }

    const nextList = res.data.articles ?? [];
    onArticlesUpdated(nextList);
    selectArticle(nextList[0] ?? createEmptyArticle(session, categories));
    const warn =
      res.data.persisted === false && res.data.persistenceError
        ? ` (${res.data.persistenceError})`
        : "";
    setMessage({ type: "ok", text: `Article deleted.${warn}` });
    await onActivityRefresh();
  };

  const whatsappChannelId = process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_ID ?? "";
  const whatsappChannelUrl = whatsappChannelId
    ? `https://whatsapp.com/channel/${whatsappChannelId}`
    : "https://whatsapp.com/channel/";

  return (
    <>
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="rounded-xl border border-(--color-border) bg-white p-5 xl:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-(--color-text)">
              Articles ({articles.length})
            </h2>
            <button
              type="button"
              onClick={() => selectArticle(createEmptyArticle(session, categories))}
              data-hint="Start a new technical article"
              className="inline-flex min-h-9 items-center gap-1 rounded-[6px] bg-(--color-primary) px-3 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New Article
            </button>
          </div>

          <ul className="mt-4 max-h-[640px] space-y-2 overflow-y-auto">
            {articles.map((art) => (
              <li key={art.id}>
                <button
                  type="button"
                  onClick={() => selectArticle(art)}
                  data-hint="Load article into modular composer"
                  className={`w-full rounded-[8px] border p-3 text-left ${
                    art.id === editing.id
                      ? "border-(--color-brand-blue) bg-(--color-nav-active-bg)"
                      : "border-(--color-border) bg-(--color-surface)"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-(--color-brand-navy)">
                      {art.status.replace("_", " ")}
                    </span>
                    {art.isFeatured && (
                      <span className="text-[10px] font-bold text-(--color-eco)">
                        FEATURED
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs font-bold text-(--color-text)">
                    {art.title || "(Untitled Draft)"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-(--color-muted)">
                    {art.authorName} · {art.viewCountTotal} views
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4 rounded-xl border border-(--color-border) bg-white p-6 xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-(--color-text)">
              Modular Technical Article Composer
            </h2>
            <span className="rounded bg-(--color-surface-alt) px-2.5 py-1 font-mono text-xs font-bold uppercase text-(--color-brand-navy)">
              Status: {editing.status}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Article Title *"
              value={editing.title}
              onChange={(e) => {
                const nextTitle = e.target.value;
                setEditing((p) => ({
                  ...p,
                  title: nextTitle,
                  slug: p.slug || p.publishedAt ? p.slug : toSlug(nextTitle),
                }));
              }}
              className="min-h-10 rounded-[6px] border border-(--color-border) px-3 text-sm"
            />
            <div className="space-y-1">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="permanent-url-slug *"
                  value={editing.slug}
                  readOnly={isPublishedPermalink}
                  onChange={(e) => setEditing((p) => ({ ...p, slug: e.target.value }))}
                  className={`min-h-10 flex-1 rounded-[6px] border border-(--color-border) px-3 font-mono text-sm ${
                    isPublishedPermalink ? "bg-(--color-surface) text-(--color-muted)" : ""
                  }`}
                />
                {!isPublishedPermalink && (
                  <button
                    type="button"
                    onClick={() => setEditing((p) => ({ ...p, slug: toSlug(p.title) }))}
                    data-hint="Generate URL slug from title"
                    className="rounded-[6px] border border-(--color-border) px-3 text-xs font-semibold text-(--color-brand-blue)"
                  >
                    Auto
                  </button>
                )}
              </div>
              {isPublishedPermalink && (
                <p className="flex items-center gap-1 text-[11px] text-(--color-muted)">
                  <Lock className="h-3 w-3 text-(--color-eco)" aria-hidden="true" />
                  Permalink locked so shared links never break if title changes.
                </p>
              )}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs text-(--color-muted)">
              <span>OpenGraph Excerpt (max 180)</span>
              <span className="font-mono">{editing.excerpt.length}/180</span>
            </div>
            <textarea
              rows={2}
              maxLength={180}
              value={editing.excerpt}
              onChange={(e) => setEditing((p) => ({ ...p, excerpt: e.target.value }))}
              className="mt-1 w-full rounded-[6px] border border-(--color-border) px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-3 rounded-lg border border-(--color-border) bg-(--color-surface) p-4">
            <AssetPickerField
              label="Article Cover / Hero Image *"
              kind="image"
              folder="articles"
              value={editing.heroImageUrl}
              onChange={(nextUrl) => setEditing((p) => ({ ...p, heroImageUrl: nextUrl }))}
            />
            <select
              value={editing.categorySlug}
              onChange={(e) => setEditing((p) => ({ ...p, categorySlug: e.target.value }))}
              className="min-h-10 w-full rounded-[6px] border border-(--color-border) bg-white px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="text-xs font-semibold text-(--color-muted)">Tags *</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {Array.from(new Set([...UNIFIED_TAGS, ...editing.tags])).map((tag) => {
                const active = editing.tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      setEditing((p) => ({
                        ...p,
                        tags: active
                          ? p.tags.filter((t) => t !== tag)
                          : [...p.tags, tag],
                      }))
                    }
                    data-hint="Toggle article tag"
                    className={`rounded border px-2.5 py-1 text-xs font-semibold ${
                      active
                        ? "border-(--color-brand-blue) bg-(--color-brand-blue) text-white"
                        : "border-(--color-border) bg-(--color-surface) text-(--color-muted)"
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                placeholder="Custom tag..."
                className="min-h-9 rounded-[6px] border border-(--color-border) px-3 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const clean = toSlug(customTag);
                  if (!clean) return;
                  setEditing((p) => ({
                    ...p,
                    tags: p.tags.includes(clean) ? p.tags : [...p.tags, clean],
                  }));
                  setCustomTag("");
                }}
                data-hint="Add custom tag to article"
                className="min-h-9 rounded-[6px] border border-(--color-border) bg-(--color-surface) px-3 text-xs font-semibold"
              >
                Add Tag
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-(--color-muted)">
              Pinned Sidebar Products (max 4 shown)
            </p>
            <div className="mt-1.5 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto rounded-[6px] border border-(--color-border) p-2">
              {products.map((p) => {
                const active = editing.relatedProductSlugs.includes(p.slug);
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() =>
                      setEditing((prev) => ({
                        ...prev,
                        relatedProductSlugs: active
                          ? prev.relatedProductSlugs.filter((s) => s !== p.slug)
                          : [...prev.relatedProductSlugs, p.slug],
                      }))
                    }
                    data-hint="Pin product in article sidebar"
                    className={`rounded px-2 py-1 text-xs ${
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

          {canFeatureArticles && (
            <div className="flex flex-wrap gap-5 rounded-[8px] border border-(--color-border) bg-(--color-surface) p-3 text-xs font-semibold">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editing.isFeatured}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, isFeatured: e.target.checked }))
                  }
                />
                Homepage Featured
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editing.featuredForMenu}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, featuredForMenu: e.target.checked }))
                  }
                />
                Mega Menu Spotlight Eligible
              </label>
            </div>
          )}

          <div className="space-y-3 border-t border-(--color-surface-alt) pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-(--color-brand-navy) uppercase">
                Body Blocks ({editing.blocks.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["richtext", "+ Text"],
                    ["image", "+ Image"],
                    ["social", "+ X/YT/FB"],
                    ["whatsapp", "+ WhatsApp"],
                    ["product", "+ Product"],
                  ] as const
                ).map(([typeKey, label]) => (
                  <button
                    key={typeKey}
                    type="button"
                    onClick={() => addBlock(typeKey)}
                    data-hint="Insert content block"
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
                className="rounded-[8px] border border-(--color-border) bg-(--color-surface) p-3"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[11px] font-bold uppercase text-(--color-brand-blue)">
                    #{idx + 1} · {blk.type}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, -1)}
                      data-hint="Move block up"
                      className="rounded border border-(--color-border) bg-white p-1"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(idx, 1)}
                      data-hint="Move block down"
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
                      data-hint="Remove block"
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
                      placeholder="Heading (optional)"
                      value={blk.heading ?? ""}
                      onChange={(e) => updateBlock(idx, { ...blk, heading: e.target.value })}
                      className="min-h-9 w-full rounded border border-(--color-border) bg-white px-3 text-sm font-semibold"
                    />
                    <textarea
                      rows={3}
                      placeholder="Body text..."
                      value={blk.body}
                      onChange={(e) => updateBlock(idx, { ...blk, body: e.target.value })}
                      className="w-full rounded border border-(--color-border) bg-white px-3 py-2 text-sm"
                    />
                  </div>
                )}

                {blk.type === "image" && (
                  <div className="space-y-2">
                    <AssetPickerField
                      label="Block Image"
                      kind="image"
                      folder="articles"
                      value={blk.url}
                      onChange={(nextUrl) => updateBlock(idx, { ...blk, url: nextUrl })}
                    />
                    <input
                      type="text"
                      placeholder="Caption"
                      value={blk.caption}
                      onChange={(e) => updateBlock(idx, { ...blk, caption: e.target.value })}
                      className="min-h-9 w-full rounded border border-(--color-border) bg-white px-3 text-sm"
                    />
                  </div>
                )}

                {blk.type === "social" && (
                  <div className="grid gap-2 sm:grid-cols-3">
                    <select
                      value={blk.platform}
                      onChange={(e) =>
                        updateBlock(idx, {
                          ...blk,
                          platform: e.target.value as "x" | "youtube" | "facebook",
                        })
                      }
                      className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-sm"
                    >
                      <option value="youtube">YouTube</option>
                      <option value="x">X / Twitter</option>
                      <option value="facebook">Facebook</option>
                    </select>
                    <input
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={blk.url}
                      onChange={(e) => updateBlock(idx, { ...blk, url: e.target.value })}
                      className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-sm sm:col-span-2"
                    />
                  </div>
                )}

                {blk.type === "whatsapp" && (
                  <div className="grid gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      placeholder="CTA Label"
                      value={blk.ctaLabel}
                      onChange={(e) => updateBlock(idx, { ...blk, ctaLabel: e.target.value })}
                      className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="WhatsApp digits (uses Site Config if blank)"
                      value={blk.phoneNumber}
                      onChange={(e) =>
                        updateBlock(idx, { ...blk, phoneNumber: e.target.value })
                      }
                      className="min-h-9 rounded border border-(--color-border) bg-white px-3 font-mono text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Prefilled message"
                      value={blk.prefilledMessage}
                      onChange={(e) =>
                        updateBlock(idx, { ...blk, prefilledMessage: e.target.value })
                      }
                      className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-sm"
                    />
                  </div>
                )}

                {blk.type === "product" && (
                  <select
                    value={blk.productSlug}
                    onChange={(e) =>
                      updateBlock(idx, { ...blk, productSlug: e.target.value })
                    }
                    className="min-h-9 w-full rounded border border-(--color-border) bg-white px-3 text-sm"
                  >
                    {products.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.canonicalName} ({p.code})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ))}
          </div>

          {message && (
            <div
              className={`flex items-center gap-2 rounded-[6px] p-3 text-xs font-semibold ${
                message.type === "ok"
                  ? "bg-emerald-50 text-(--color-eco)"
                  : "bg-red-50 text-(--color-primary)"
              }`}
            >
              {message.type === "ok" ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => saveWithStatus("draft")}
                data-hint="Save article as private draft"
                className="inline-flex min-h-10 items-center gap-2 rounded-[6px] border border-(--color-border) px-4 text-sm font-semibold disabled:opacity-50"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Save Draft
              </button>

              {!canPublishArticles && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveWithStatus("pending_approval")}
                  data-hint="Submit article for Super Admin approval"
                  className="inline-flex min-h-10 items-center gap-2 rounded-[6px] bg-(--color-brand-blue) px-5 text-sm font-bold text-white disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Submit for Approval
                </button>
              )}

              {canPublishArticles && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveWithStatus("published")}
                  data-hint="Publish article live now"
                  className="inline-flex min-h-10 items-center gap-2 rounded-[6px] bg-(--color-eco) px-5 text-sm font-bold text-white disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Publish Live
                </button>
              )}

              {editing.status === "published" && editing.slug && (
                <Link
                  href={`/news/${editing.slug}`}
                  target="_blank"
                  data-hint="Preview live published article"
                  className="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-(--color-brand-blue) hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  View Live
                </Link>
              )}
            </div>

            {canDeleteCurrent && (
              <div className="flex items-center gap-2">
                {confirmDelete ? (
                  <>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleDeleteArticle}
                      data-hint="Permanently delete this article"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-[6px] bg-(--color-primary) px-4 text-xs font-bold text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="min-h-10 rounded-[6px] border border-(--color-border) px-3 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    data-hint="Delete this blog article"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-[6px] border border-red-200 bg-white px-4 text-xs font-bold text-(--color-primary) hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete Article
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {drawerArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Article Published Social Distribution"
          className="fixed inset-0 z-50 flex justify-end bg-[#0f3d68]/40"
        >
          <div className="flex h-full w-full max-w-md flex-col justify-between bg-white p-6 shadow-2xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-(--color-border) pb-3">
                <div className="flex items-center gap-2 text-(--color-eco)">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <h2 className="text-lg font-extrabold text-(--color-text)">
                    Article Published Live
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerArticle(null)}
                  data-hint="Close publish summary drawer"
                  aria-label="Close drawer"
                  className="rounded p-1.5 hover:bg-(--color-surface)"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <p className="text-sm text-(--color-muted)">
                Live at{" "}
                <span className="font-mono font-semibold text-(--color-brand-navy)">
                  /news/{drawerArticle.slug}
                </span>
                . Share to your WhatsApp Channel below.
              </p>
              <div className="rounded-[8px] border border-(--color-border) bg-(--color-surface) p-3 text-xs">
                <p className="font-bold text-(--color-text)">
                  WhatsApp Channel Post {copiedMsg ? "(Copied)" : ""}
                </p>
                <pre className="mt-2 whitespace-pre-wrap font-sans text-xs text-(--color-muted)">
                  {`*${drawerArticle.title}*\n${drawerArticle.excerpt}\nRead more: ${
                    typeof window !== "undefined" ? window.location.origin : "https://elabchemicals.com"
                  }/news/${drawerArticle.slug}`}
                </pre>
              </div>
              <button
                type="button"
                onClick={() => {
                  const origin =
                    typeof window !== "undefined" ? window.location.origin : "https://elabchemicals.com";
                  const txt = `*${drawerArticle.title}*\n${drawerArticle.excerpt}\nRead more: ${origin}/news/${drawerArticle.slug}`;
                  navigator.clipboard?.writeText(txt).then(() => setCopiedMsg(true));
                }}
                data-hint="Copy formatted WhatsApp broadcast message"
                className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[6px] border border-(--color-border) text-xs font-bold text-(--color-brand-navy)"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                {copiedMsg ? "Copied!" : "Copy WhatsApp Message"}
              </button>
              <a
                href={whatsappChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-hint="Open Elab WhatsApp Channel to paste"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[6px] bg-(--color-eco) text-sm font-bold text-white"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                Open Elab WhatsApp Channel
              </a>
            </div>
            <button
              type="button"
              onClick={() => setDrawerArticle(null)}
              data-hint="Return to editorial workspace"
              className="min-h-10 w-full rounded-[6px] bg-(--color-surface-alt) text-xs font-bold"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}