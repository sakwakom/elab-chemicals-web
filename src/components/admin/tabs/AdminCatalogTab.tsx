"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Plus, Save, Trash2 } from "lucide-react";
import {
  AssetPickerField,
  MultiImagePickerField,
} from "@/components/admin/AssetPickerField";
import {
  PACK_SIZE_VALUES,
  SURFACE_VALUES,
  type PackSize,
  type ProductFactSheet,
  type SurfaceMaterial,
} from "@/features/catalog/schema";
import { UNIFIED_CATEGORIES, UNIFIED_TAGS, type UnifiedCategory } from "@/features/catalog/taxonomy";

interface AdminCatalogTabProps {
  products: ProductFactSheet[];
  categories: UnifiedCategory[];
  onProductsUpdated: (products: ProductFactSheet[]) => void;
  onActivityRefresh: () => Promise<void>;
}

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createEmptyProduct(categories: UnifiedCategory[]): ProductFactSheet {
  const firstCat = categories[0] ?? UNIFIED_CATEGORIES[0];
  return {
    slug: "",
    code: "",
    canonicalName: "",
    searchAliases: [],
    categoryId: firstCat.slug,
    categoryLabel: firstCat.name,
    tags: [],
    featuredForMenu: false,
    shortSummary: "",
    activeChemistry: "",
    applicationMode: "Concentrate (On-Site Dosing Validation)",
    keyBenefits: [""],
    applications: [{ area: "", targetSoilOrPurpose: "", method: "" }],
    safeSurfaces: ["Stainless Steel"],
    avoidSurfaces: [],
    packSizes: ["5Ltrs", "20Ltrs"],
    ppeSummary: "",
    storageNote: "",
    imageUrls: [],
    imageAlt: "",
    sdsUrl: null,
    tdsPdfUrl: null,
  };
}

export function AdminCatalogTab({
  products,
  categories,
  onProductsUpdated,
  onActivityRefresh,
}: AdminCatalogTabProps) {
  const [editing, setEditing] = useState<ProductFactSheet>(
    () => products[0] ?? createEmptyProduct(categories)
  );
  const [aliasesInput, setAliasesInput] = useState(
    (products[0]?.searchAliases ?? []).join(", ")
  );
  const [avoidInput, setAvoidInput] = useState(
    (products[0]?.avoidSurfaces ?? []).join(", ")
  );
  const [benefitsInput, setBenefitsInput] = useState(
    (products[0]?.keyBenefits ?? [""]).join("\n")
  );
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const isExistingProduct = products.some((p) => p.slug === editing.slug && editing.slug);

  const selectProduct = (product: ProductFactSheet) => {
    setEditing({ ...product, imageUrls: [...(product.imageUrls ?? [])] });
    setAliasesInput(product.searchAliases.join(", "));
    setAvoidInput(product.avoidSurfaces.join(", "));
    setBenefitsInput(product.keyBenefits.join("\n"));
    setConfirmDelete(false);
    setMessage(null);
  };

  const startNew = () => {
    selectProduct(createEmptyProduct(categories));
  };

  const togglePack = (pack: PackSize) => {
    setEditing((prev) => ({
      ...prev,
      packSizes: prev.packSizes.includes(pack)
        ? prev.packSizes.filter((p) => p !== pack)
        : [...prev.packSizes, pack],
    }));
  };

  const toggleSurface = (surface: SurfaceMaterial) => {
    setEditing((prev) => ({
      ...prev,
      safeSurfaces: prev.safeSurfaces.includes(surface)
        ? prev.safeSurfaces.filter((s) => s !== surface)
        : [...prev.safeSurfaces, surface],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setMessage(null);

    const catObj = categories.find((c) => c.slug === editing.categoryId);
    const payload: ProductFactSheet = {
      ...editing,
      slug: editing.slug.trim() || toSlug(editing.canonicalName),
      categoryLabel: catObj?.name ?? editing.categoryLabel,
      searchAliases: aliasesInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      avoidSurfaces: avoidInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      keyBenefits: benefitsInput
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      applications: editing.applications.filter(
        (a) => a.area.trim() || a.targetSoilOrPurpose.trim() || a.method.trim()
      ),
      imageUrls: (editing.imageUrls ?? []).map((u) => u.trim()).filter(Boolean),
      sdsUrl: editing.sdsUrl?.trim() || null,
      tdsPdfUrl: editing.tdsPdfUrl?.trim() || null,
    };

    if (!payload.canonicalName.trim() || !payload.code.trim() || !payload.slug) {
      setMessage({ type: "err", text: "Name, SKU code, and slug are required." });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok: boolean;
        product?: ProductFactSheet;
        products?: ProductFactSheet[];
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setMessage({ type: "err", text: json.error ?? "Unable to save product." });
        return;
      }
      if (json.products) onProductsUpdated(json.products);
      if (json.product) selectProduct(json.product);
      setMessage({ type: "ok", text: `Saved "${payload.canonicalName}".` });
      await onActivityRefresh();
    } catch {
      setMessage({ type: "err", text: "Network error saving product." });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async () => {
    if (!isExistingProduct || saving) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: editing.slug }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        products?: ProductFactSheet[];
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setMessage({ type: "err", text: json.error ?? "Unable to delete product." });
        return;
      }
      const nextList = json.products ?? [];
      onProductsUpdated(nextList);
      selectProduct(nextList[0] ?? createEmptyProduct(categories));
      setMessage({ type: "ok", text: "Product deleted from catalog." });
      await onActivityRefresh();
    } catch {
      setMessage({ type: "err", text: "Network error deleting product." });
    } finally {
      setSaving(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <div className="rounded-xl border border-(--color-border) bg-white p-5 xl:col-span-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-(--color-text)">
            Catalog Products ({products.length})
          </h2>
          <button
            type="button"
            onClick={startNew}
            data-hint="Create a new product entry"
            className="inline-flex min-h-9 items-center gap-1 rounded-[6px] bg-(--color-primary) px-3 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New
          </button>
        </div>

        <ul className="mt-4 max-h-[680px] space-y-1.5 overflow-y-auto">
          {products.map((prod) => (
            <li key={prod.slug}>
              <button
                type="button"
                onClick={() => selectProduct(prod)}
                data-hint="Edit product details"
                className={`flex w-full items-center justify-between rounded-[6px] border px-3 py-2 text-left text-xs ${
                  prod.slug === editing.slug
                    ? "border-(--color-brand-blue) bg-(--color-nav-active-bg) font-bold text-(--color-brand-navy)"
                    : "border-(--color-border) bg-(--color-surface) text-(--color-text)"
                }`}
              >
                <span className="truncate">{prod.canonicalName}</span>
                <span className="ml-2 flex shrink-0 items-center gap-1.5 font-mono text-[11px]">
                  {(prod.imageUrls?.length ?? 0) > 0 && (
                    <span className="rounded bg-emerald-100 px-1 text-[10px] text-(--color-eco)">
                      {prod.imageUrls?.length}img
                    </span>
                  )}
                  {prod.code}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-xl border border-(--color-border) bg-white p-6 xl:col-span-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-(--color-text)">
            {editing.canonicalName ? `Editing: ${editing.canonicalName}` : "New Chemical Product"}
          </h2>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-(--color-brand-navy)">
            <input
              type="checkbox"
              checked={Boolean(editing.featuredForMenu)}
              onChange={(e) =>
                setEditing((p) => ({ ...p, featuredForMenu: e.target.checked }))
              }
              className="h-4 w-4 accent-(--color-brand-blue)"
            />
            Featured for Mega Menu
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Canonical Name *"
            value={editing.canonicalName}
            onChange={(e) => setEditing((p) => ({ ...p, canonicalName: e.target.value }))}
            className="min-h-10 rounded-[6px] border border-(--color-border) px-3 text-sm"
          />
          <input
            type="text"
            required
            placeholder="SKU Code *"
            value={editing.code}
            onChange={(e) => setEditing((p) => ({ ...p, code: e.target.value }))}
            className="min-h-10 rounded-[6px] border border-(--color-border) px-3 font-mono text-sm"
          />
          <input
            type="text"
            placeholder="Slug (auto if blank)"
            value={editing.slug}
            onChange={(e) => setEditing((p) => ({ ...p, slug: e.target.value }))}
            className="min-h-10 rounded-[6px] border border-(--color-border) px-3 font-mono text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <select
            value={editing.categoryId}
            onChange={(e) => setEditing((p) => ({ ...p, categoryId: e.target.value }))}
            className="min-h-10 rounded-[6px] border border-(--color-border) px-3 text-sm"
          >
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={editing.applicationMode}
            onChange={(e) =>
              setEditing((p) => ({
                ...p,
                applicationMode: e.target.value as ProductFactSheet["applicationMode"],
              }))
            }
            className="min-h-10 rounded-[6px] border border-(--color-border) px-3 text-sm"
          >
            <option value="Concentrate (On-Site Dosing Validation)">
              Concentrate (On-Site Dosing Validation)
            </option>
            <option value="Undiluted Application (Ready-to-Use)">
              Undiluted Application (Ready-to-Use)
            </option>
            <option value="Custom Water Treatment Program">
              Custom Water Treatment Program
            </option>
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Active Chemistry *"
            value={editing.activeChemistry}
            onChange={(e) => setEditing((p) => ({ ...p, activeChemistry: e.target.value }))}
            className="min-h-10 rounded-[6px] border border-(--color-border) px-3 text-sm"
          />
          <input
            type="text"
            placeholder="Aliases (comma separated)"
            value={aliasesInput}
            onChange={(e) => setAliasesInput(e.target.value)}
            className="min-h-10 rounded-[6px] border border-(--color-border) px-3 text-sm"
          />
        </div>

        <textarea
          rows={2}
          required
          placeholder="Short Summary *"
          value={editing.shortSummary}
          onChange={(e) => setEditing((p) => ({ ...p, shortSummary: e.target.value }))}
          className="w-full rounded-[6px] border border-(--color-border) px-3 py-2 text-sm"
        />

        {/* Multi-Image Scrollable Gallery Manager */}
        <MultiImagePickerField
          label="Product Photos (Scrollable Gallery)"
          urls={editing.imageUrls ?? []}
          folder="products"
          onChange={(nextUrls) => setEditing((p) => ({ ...p, imageUrls: nextUrls }))}
        />

        <input
          type="text"
          placeholder="Product Image Alt Description (optional)"
          value={editing.imageAlt ?? ""}
          onChange={(e) => setEditing((p) => ({ ...p, imageAlt: e.target.value }))}
          className="min-h-10 w-full rounded-[6px] border border-(--color-border) px-3 text-sm"
        />

        {/* Official SDS & TDS PDF Upload / Edit / Clear */}
        <div className="space-y-3 rounded-lg border border-(--color-border) bg-(--color-surface) p-4">
          <p className="text-xs font-bold text-(--color-brand-navy) uppercase">
            Product Datasheets (PDF)
          </p>
          <AssetPickerField
            label="Safety Data Sheet (SDS PDF)"
            kind="pdf"
            folder="sds"
            value={editing.sdsUrl ?? ""}
            helperText="Max 10 MB PDF"
            onChange={(next) => setEditing((p) => ({ ...p, sdsUrl: next || null }))}
          />
          <AssetPickerField
            label="Technical Data Sheet (TDS PDF)"
            kind="pdf"
            folder="tds"
            value={editing.tdsPdfUrl ?? ""}
            helperText="Max 10 MB PDF"
            onChange={(next) => setEditing((p) => ({ ...p, tdsPdfUrl: next || null }))}
          />
        </div>

        <div>
          <p className="text-xs font-semibold text-(--color-muted)">Pack Sizes</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {PACK_SIZE_VALUES.map((pack) => (
              <button
                key={pack}
                type="button"
                onClick={() => togglePack(pack)}
                data-hint="Toggle pack size availability"
                className={`rounded border px-2.5 py-1 font-mono text-xs ${
                  editing.packSizes.includes(pack)
                    ? "border-(--color-brand-blue) bg-(--color-nav-active-bg) font-bold text-(--color-brand-navy)"
                    : "border-(--color-border) bg-(--color-surface) text-(--color-muted)"
                }`}
              >
                {pack}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-(--color-muted)">Safe Surfaces</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {SURFACE_VALUES.map((surface) => (
              <button
                key={surface}
                type="button"
                onClick={() => toggleSurface(surface)}
                data-hint="Toggle surface compatibility"
                className={`rounded border px-2.5 py-1 text-xs ${
                  editing.safeSurfaces.includes(surface)
                    ? "border-(--color-eco) bg-emerald-50 font-semibold text-(--color-eco)"
                    : "border-(--color-border) bg-(--color-surface) text-(--color-muted)"
                }`}
              >
                {surface}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <textarea
            rows={3}
            placeholder="Key Benefits (one per line)"
            value={benefitsInput}
            onChange={(e) => setBenefitsInput(e.target.value)}
            className="w-full rounded-[6px] border border-(--color-border) px-3 py-2 text-sm"
          />
          <div className="space-y-2">
            <input
              type="text"
              placeholder="Avoid Surfaces (comma separated)"
              value={avoidInput}
              onChange={(e) => setAvoidInput(e.target.value)}
              className="min-h-10 w-full rounded-[6px] border border-(--color-border) px-3 text-sm"
            />
            <div className="flex flex-wrap gap-1">
              {UNIFIED_TAGS.map((tag) => {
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
                    data-hint="Toggle product tag"
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                      active
                        ? "bg-(--color-brand-blue) text-white"
                        : "bg-(--color-surface-alt) text-(--color-muted)"
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="PPE Summary *"
            value={editing.ppeSummary}
            onChange={(e) => setEditing((p) => ({ ...p, ppeSummary: e.target.value }))}
            className="min-h-10 rounded-[6px] border border-(--color-border) px-3 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Storage Note *"
            value={editing.storageNote}
            onChange={(e) => setEditing((p) => ({ ...p, storageNote: e.target.value }))}
            className="min-h-10 rounded-[6px] border border-(--color-border) px-3 text-sm"
          />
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
          <button
            type="submit"
            disabled={saving}
            data-hint="Save product to Elab catalog"
            className="inline-flex min-h-11 items-center gap-2 rounded-[6px] bg-(--color-primary) px-6 text-sm font-bold text-white disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? "Saving..." : "Save Product"}
          </button>

          {isExistingProduct && (
            <div className="flex items-center gap-2">
              {confirmDelete ? (
                <>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleDeleteProduct}
                    data-hint="Permanently remove this product"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-[6px] bg-(--color-primary) px-4 text-xs font-bold text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-11 rounded-[6px] border border-(--color-border) px-3 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  data-hint="Delete product from catalog"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-[6px] border border-red-200 bg-white px-4 text-xs font-bold text-(--color-primary) hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete Product
                </button>
              )}
            </div>
          )}
        </div>
      </form>
    </div>
  );
}