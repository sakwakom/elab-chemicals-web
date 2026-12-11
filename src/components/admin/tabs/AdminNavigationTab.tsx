"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, FilePlus2, Plus, Save, Trash2 } from "lucide-react";
import { AssetPickerField } from "@/components/admin/AssetPickerField";
import type {
  DynamicPage,
  MegaMenuSpotlightRule,
  NavMenuItem,
  NavSubItem,
  SiteConfig,
} from "@/features/admin/auth-store";
import { safeFetchJson } from "@/lib/fetch-json";
import type { EditorialArticle } from "@/features/admin/editorial";
import type { ProductFactSheet } from "@/features/catalog/schema";
import type { UnifiedCategory } from "@/features/catalog/taxonomy";

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

interface AdminNavigationTabProps {
  siteConfig: SiteConfig;
  products: ProductFactSheet[];
  publishedArticles: EditorialArticle[];
  dynamicPages?: DynamicPage[];
  onOpenPagesBuilder?: () => void;
  onSiteConfigUpdated: (config: SiteConfig) => void;
  onActivityRefresh: () => Promise<void>;
}

export function AdminNavigationTab({
  siteConfig,
  products,
  publishedArticles,
  dynamicPages = [],
  onOpenPagesBuilder,
  onSiteConfigUpdated,
  onActivityRefresh,
}: AdminNavigationTabProps) {
  const [newCat, setNewCat] = useState<UnifiedCategory>({
    id: "",
    slug: "",
    name: "",
    group: "HYGIENE & KITCHEN",
    division: "",
    description: "",
    imageUrl: "",
    imageAlt: "",
  });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const navMenu = siteConfig.navMenu ?? [];

  const updateMenu = (nextMenu: NavMenuItem[]) =>
    onSiteConfigUpdated({ ...siteConfig, navMenu: nextMenu });

  const addParentMenu = () => {
    const id = `menu-${crypto.randomUUID().slice(0, 6)}`;
    updateMenu([
      ...navMenu,
      { id, label: "New Menu", href: "/products", subItems: [] },
    ]);
  };

  const moveParentMenu = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= navMenu.length) return;
    const copy = [...navMenu];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    updateMenu(copy);
  };

  const addSubMenu = (parentId: string) => {
    const sub: NavSubItem = {
      id: `sub-${crypto.randomUUID().slice(0, 6)}`,
      label: "New Sub-Menu",
      description: "Description",
      href: "/products",
      group: "LINKS",
      icon: "flaskConical",
      children: [],
    };
    updateMenu(
      navMenu.map((m) =>
        m.id === parentId ? { ...m, subItems: [...(m.subItems ?? []), sub] } : m
      )
    );
  };

  const addSubSubMenu = (parentId: string, subId: string) => {
    const child = {
      id: `subsub-${crypto.randomUUID().slice(0, 6)}`,
      label: "New Sub-Item",
      href: "/products",
    };
    updateMenu(
      navMenu.map((m) =>
        m.id === parentId
          ? {
              ...m,
              subItems: (m.subItems ?? []).map((s) =>
                s.id === subId
                  ? { ...s, children: [...(s.children ?? []), child] }
                  : s
              ),
            }
          : m
      )
    );
  };

  const updateSpotlight = (
    categorySlug: string,
    patch: Partial<MegaMenuSpotlightRule>
  ) => {
    const existing = siteConfig.menuSpotlights.find(
      (m) => m.categorySlug === categorySlug
    );
    const nextRule: MegaMenuSpotlightRule = {
      categorySlug,
      type: patch.type ?? existing?.type ?? "product",
      targetSlug:
        patch.targetSlug ??
        existing?.targetSlug ??
        (patch.type === "article"
          ? publishedArticles[0]?.slug ?? ""
          : products[0]?.slug ?? ""),
    };
    onSiteConfigUpdated({
      ...siteConfig,
      menuSpotlights: [
        ...siteConfig.menuSpotlights.filter((m) => m.categorySlug !== categorySlug),
        nextRule,
      ],
    });
  };

  const addCategory = () => {
    const cleanName = newCat.name.trim();
    const cleanSlug = toSlug(newCat.slug || cleanName);
    if (!cleanName || !cleanSlug) return;
    if (siteConfig.categories.some((c) => c.slug === cleanSlug)) {
      setNotice(`Slug "${cleanSlug}" already exists.`);
      return;
    }
    onSiteConfigUpdated({
      ...siteConfig,
      categories: [
        ...siteConfig.categories,
        {
          id: cleanSlug,
          slug: cleanSlug,
          name: cleanName,
          group: newCat.group,
          division: newCat.division.trim() || "Custom Division",
          description: newCat.description.trim() || "Chemical solutions division",
          imageUrl: newCat.imageUrl?.trim() || "",
          imageAlt: newCat.imageAlt?.trim() || cleanName,
        },
      ],
    });
    setNewCat({
      id: "",
      slug: "",
      name: "",
      group: "HYGIENE & KITCHEN",
      division: "",
      description: "",
      imageUrl: "",
      imageAlt: "",
    });
    setNotice("Category added locally — click Save Navigation & Spotlights.");
  };

  const saveNav = async () => {
    setSaving(true);
    setNotice(null);
    const res = await safeFetchJson<{
      ok: boolean;
      siteConfig?: SiteConfig;
      persisted?: boolean;
      persistenceError?: string;
      error?: string;
    }>("/api/admin/site", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        navMenu: siteConfig.navMenu,
        categories: siteConfig.categories,
        menuSpotlights: siteConfig.menuSpotlights,
      }),
    });
    setSaving(false);

    if (!res.ok) {
      setNotice(res.error);
      return;
    }
    if (res.data.siteConfig) onSiteConfigUpdated(res.data.siteConfig);
    const warn =
      res.data.persisted === false && res.data.persistenceError
        ? ` (${res.data.persistenceError})`
        : "";
    setNotice(`Saved menus, sub-menus, category images, and spotlights.${warn}`);
    await onActivityRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-(--color-border) bg-white p-5">
        <div>
          <h2 className="text-base font-bold text-(--color-text)">
            Site Menus, Sub-Menus, Category Photos &amp; Spotlights
          </h2>
          <p className="text-xs text-(--color-muted)">
            Edit any menu name, link to built-in or custom pages, or swap carousel photos inline.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {onOpenPagesBuilder && (
            <button
              type="button"
              onClick={onOpenPagesBuilder}
              data-hint="Create a new page from a template"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-[6px] border border-(--color-brand-blue) bg-(--color-nav-active-bg) px-4 text-xs font-bold text-(--color-brand-navy)"
            >
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              Create New Page
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={saveNav}
            data-hint="Save all menu and spotlight changes"
            className="inline-flex min-h-11 items-center gap-2 rounded-[6px] bg-(--color-primary) px-5 text-sm font-bold text-white disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? "Saving..." : "Save Navigation & Spotlights"}
          </button>
        </div>
      </div>

      {notice && (
        <p className="rounded-lg bg-blue-50 p-3 text-xs font-semibold text-(--color-brand-navy)">
          {notice}
        </p>
      )}

      {/* 1. Dynamic Parent / Sub / Sub-Sub Menu Builder */}
      <div className="space-y-4 rounded-xl border border-(--color-border) bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-(--color-text)">
            Top Navigation Menus ({navMenu.length})
          </h3>
          <button
            type="button"
            onClick={addParentMenu}
            data-hint="Add a new top-level header menu"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-[6px] bg-(--color-brand-navy) px-3 text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Top Menu
          </button>
        </div>

        <div className="space-y-4">
          {navMenu.map((parent, idx) => (
            <div
              key={parent.id}
              className="space-y-3 rounded-lg border border-(--color-border) bg-(--color-surface) p-4"
            >
              <div className="grid items-center gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  placeholder="Display Name"
                  value={parent.label}
                  onChange={(e) =>
                    updateMenu(
                      navMenu.map((m) =>
                        m.id === parent.id ? { ...m, label: e.target.value } : m
                      )
                    )
                  }
                  className="min-h-10 rounded border border-(--color-border) bg-white px-3 text-sm font-bold sm:col-span-3"
                />
                <input
                  type="text"
                  placeholder="Link URL (/products, /about...)"
                  value={parent.href}
                  onChange={(e) =>
                    updateMenu(
                      navMenu.map((m) =>
                        m.id === parent.id ? { ...m, href: e.target.value } : m
                      )
                    )
                  }
                  className="min-h-10 rounded border border-(--color-border) bg-white px-3 font-mono text-xs sm:col-span-4"
                />
                <select
                  value=""
                  aria-label={`Assign custom page to ${parent.label}`}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    updateMenu(
                      navMenu.map((m) =>
                        m.id === parent.id ? { ...m, href: e.target.value } : m
                      )
                    );
                  }}
                  className="min-h-10 rounded border border-(--color-border) bg-white px-2 text-xs sm:col-span-2"
                >
                  <option value="">Link to Page...</option>
                  {dynamicPages.map((pg) => (
                    <option key={pg.id} value={`/${pg.slug}`}>
                      /{pg.slug} ({pg.status})
                    </option>
                  ))}
                </select>
                <div className="flex items-center justify-end gap-1 sm:col-span-3">
                  <button
                    type="button"
                    onClick={() => moveParentMenu(idx, -1)}
                    data-hint="Move menu left"
                    className="rounded border border-(--color-border) bg-white p-2"
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveParentMenu(idx, 1)}
                    data-hint="Move menu right"
                    className="rounded border border-(--color-border) bg-white p-2"
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => addSubMenu(parent.id)}
                    data-hint="Add dropdown sub-menu item"
                    className="inline-flex items-center gap-1 rounded border border-(--color-brand-blue) bg-(--color-nav-active-bg) px-2 py-1.5 text-[11px] font-bold text-(--color-brand-navy)"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    Sub
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateMenu(navMenu.filter((m) => m.id !== parent.id))
                    }
                    data-hint="Delete this top-level menu"
                    className="rounded border border-red-200 bg-white p-2 text-(--color-primary)"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {parent.subItems && parent.subItems.length > 0 && (
                <div className="space-y-2 border-l-2 border-(--color-brand-blue) pl-4">
                  {parent.subItems.map((sub) => (
                    <div
                      key={sub.id}
                      className="space-y-2 rounded-md border border-(--color-border) bg-white p-3"
                    >
                      <div className="grid items-center gap-2 sm:grid-cols-12">
                        <input
                          type="text"
                          placeholder="Sub-menu Name"
                          value={sub.label}
                          onChange={(e) =>
                            updateMenu(
                              navMenu.map((m) =>
                                m.id === parent.id
                                  ? {
                                      ...m,
                                      subItems: (m.subItems ?? []).map((s) =>
                                        s.id === sub.id
                                          ? { ...s, label: e.target.value }
                                          : s
                                      ),
                                    }
                                  : m
                              )
                            )
                          }
                          className="min-h-9 rounded border border-(--color-border) px-2.5 text-xs font-semibold sm:col-span-4"
                        />
                        <input
                          type="text"
                          placeholder="Link URL"
                          value={sub.href}
                          onChange={(e) =>
                            updateMenu(
                              navMenu.map((m) =>
                                m.id === parent.id
                                  ? {
                                      ...m,
                                      subItems: (m.subItems ?? []).map((s) =>
                                        s.id === sub.id
                                          ? { ...s, href: e.target.value }
                                          : s
                                      ),
                                    }
                                  : m
                              )
                            )
                          }
                          className="min-h-9 rounded border border-(--color-border) px-2.5 font-mono text-xs sm:col-span-4"
                        />
                        <input
                          type="text"
                          placeholder="Group Heading"
                          value={sub.group ?? ""}
                          onChange={(e) =>
                            updateMenu(
                              navMenu.map((m) =>
                                m.id === parent.id
                                  ? {
                                      ...m,
                                      subItems: (m.subItems ?? []).map((s) =>
                                        s.id === sub.id
                                          ? { ...s, group: e.target.value }
                                          : s
                                      ),
                                    }
                                  : m
                              )
                            )
                          }
                          className="min-h-9 rounded border border-(--color-border) px-2.5 text-xs sm:col-span-2"
                        />
                        <div className="flex items-center justify-end gap-1 sm:col-span-2">
                          <button
                            type="button"
                            onClick={() => addSubSubMenu(parent.id, sub.id)}
                            data-hint="Add sub-sub-menu link"
                            className="rounded border border-(--color-border) px-2 py-1 text-[11px] font-semibold text-(--color-brand-blue)"
                          >
                            +Sub-sub
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateMenu(
                                navMenu.map((m) =>
                                  m.id === parent.id
                                    ? {
                                        ...m,
                                        subItems: (m.subItems ?? []).filter(
                                          (s) => s.id !== sub.id
                                        ),
                                      }
                                    : m
                                )
                              )
                            }
                            data-hint="Remove sub-menu"
                            className="rounded border border-red-200 p-1.5 text-(--color-primary)"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {sub.children && sub.children.length > 0 && (
                        <div className="space-y-1.5 pl-4">
                          {sub.children.map((child) => (
                            <div
                              key={child.id}
                              className="grid items-center gap-2 sm:grid-cols-12"
                            >
                              <input
                                type="text"
                                placeholder="Sub-sub Name"
                                value={child.label}
                                onChange={(e) =>
                                  updateMenu(
                                    navMenu.map((m) =>
                                      m.id === parent.id
                                        ? {
                                            ...m,
                                            subItems: (m.subItems ?? []).map((s) =>
                                              s.id === sub.id
                                                ? {
                                                    ...s,
                                                    children: (s.children ?? []).map(
                                                      (c) =>
                                                        c.id === child.id
                                                          ? {
                                                              ...c,
                                                              label: e.target.value,
                                                            }
                                                          : c
                                                    ),
                                                  }
                                                : s
                                            ),
                                          }
                                        : m
                                    )
                                  )
                                }
                                className="min-h-8 rounded border border-(--color-border) px-2 text-xs sm:col-span-5"
                              />
                              <input
                                type="text"
                                placeholder="Sub-sub URL"
                                value={child.href}
                                onChange={(e) =>
                                  updateMenu(
                                    navMenu.map((m) =>
                                      m.id === parent.id
                                        ? {
                                            ...m,
                                            subItems: (m.subItems ?? []).map((s) =>
                                              s.id === sub.id
                                                ? {
                                                    ...s,
                                                    children: (s.children ?? []).map(
                                                      (c) =>
                                                        c.id === child.id
                                                          ? {
                                                              ...c,
                                                              href: e.target.value,
                                                            }
                                                          : c
                                                    ),
                                                  }
                                                : s
                                            ),
                                          }
                                        : m
                                    )
                                  )
                                }
                                className="min-h-8 rounded border border-(--color-border) px-2 font-mono text-[11px] sm:col-span-6"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateMenu(
                                    navMenu.map((m) =>
                                      m.id === parent.id
                                        ? {
                                            ...m,
                                            subItems: (m.subItems ?? []).map((s) =>
                                              s.id === sub.id
                                                ? {
                                                    ...s,
                                                    children: (s.children ?? []).filter(
                                                      (c) => c.id !== child.id
                                                    ),
                                                  }
                                                : s
                                            ),
                                          }
                                        : m
                                    )
                                  )
                                }
                                data-hint="Delete sub-sub-menu link"
                                className="flex justify-end text-(--color-primary) sm:col-span-1"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 2. Editable Category Names, Descriptions, Carousel Photos & Spotlights */}
      <div className="space-y-4 rounded-xl border border-(--color-border) bg-white p-6">
        <h3 className="text-base font-bold text-(--color-text)">
          Categories, Carousel Photos &amp; Mega Menu Spotlights
        </h3>
        <div className="space-y-4">
          {siteConfig.categories.map((cat) => {
            const rule = siteConfig.menuSpotlights.find(
              (m) => m.categorySlug === cat.slug
            ) ?? {
              categorySlug: cat.slug,
              type: "product" as const,
              targetSlug: products[0]?.slug ?? "",
            };
            return (
              <div
                key={cat.slug}
                className="space-y-3 rounded-lg border border-(--color-border) bg-(--color-surface) p-4"
              >
                <div className="grid items-center gap-3 md:grid-cols-12">
                  <div className="space-y-1.5 md:col-span-4">
                    <input
                      type="text"
                      aria-label={`Category name for ${cat.slug}`}
                      value={cat.name}
                      onChange={(e) =>
                        onSiteConfigUpdated({
                          ...siteConfig,
                          categories: siteConfig.categories.map((c) =>
                            c.slug === cat.slug ? { ...c, name: e.target.value } : c
                          ),
                        })
                      }
                      className="min-h-9 w-full rounded border border-(--color-border) bg-white px-2.5 text-sm font-bold text-(--color-text)"
                    />
                    <input
                      type="text"
                      aria-label={`Category description for ${cat.slug}`}
                      value={cat.description}
                      onChange={(e) =>
                        onSiteConfigUpdated({
                          ...siteConfig,
                          categories: siteConfig.categories.map((c) =>
                            c.slug === cat.slug
                              ? { ...c, description: e.target.value }
                              : c
                          ),
                        })
                      }
                      className="min-h-8 w-full rounded border border-(--color-border) bg-white px-2.5 text-xs text-(--color-muted)"
                    />
                    <p className="font-mono text-[10px] text-(--color-muted)">
                      {cat.group} · /{cat.slug}
                    </p>
                  </div>
                  <select
                    value={rule.type}
                    onChange={(e) => {
                      const nextType = e.target.value as "product" | "article";
                      updateSpotlight(cat.slug, {
                        type: nextType,
                        targetSlug:
                          nextType === "article"
                            ? publishedArticles[0]?.slug ?? ""
                            : products[0]?.slug ?? "",
                      });
                    }}
                    className="min-h-9 rounded border border-(--color-border) bg-white px-2.5 text-xs font-semibold md:col-span-3"
                  >
                    <option value="product">Spotlight: Product</option>
                    <option value="article">Spotlight: Article</option>
                  </select>
                  <select
                    value={rule.targetSlug}
                    onChange={(e) =>
                      updateSpotlight(cat.slug, { targetSlug: e.target.value })
                    }
                    className="min-h-9 rounded border border-(--color-border) bg-white px-2.5 text-xs md:col-span-4"
                  >
                    {rule.type === "product"
                      ? products.map((p) => (
                          <option key={p.slug} value={p.slug}>
                            {p.canonicalName} ({p.code})
                          </option>
                        ))
                      : publishedArticles.map((a) => (
                          <option key={a.slug} value={a.slug}>
                            {a.title}
                          </option>
                        ))}
                  </select>
                  <div className="flex justify-end md:col-span-1">
                    <button
                      type="button"
                      onClick={() =>
                        onSiteConfigUpdated({
                          ...siteConfig,
                          categories: siteConfig.categories.filter(
                            (c) => c.slug !== cat.slug
                          ),
                          menuSpotlights: siteConfig.menuSpotlights.filter(
                            (m) => m.categorySlug !== cat.slug
                          ),
                        })
                      }
                      data-hint="Remove category"
                      className="rounded border border-red-200 bg-white p-2 text-(--color-primary)"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <AssetPickerField
                  label="Homepage Carousel Image"
                  kind="image"
                  folder="categories"
                  value={cat.imageUrl ?? ""}
                  onChange={(nextUrl) =>
                    onSiteConfigUpdated({
                      ...siteConfig,
                      categories: siteConfig.categories.map((c) =>
                        c.slug === cat.slug ? { ...c, imageUrl: nextUrl } : c
                      ),
                    })
                  }
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Category */}
      <div className="rounded-xl border border-(--color-border) bg-white p-6">
        <h3 className="text-base font-bold text-(--color-text)">
          Add Product Category
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            placeholder="Display Name"
            value={newCat.name}
            onChange={(e) => setNewCat((p) => ({ ...p, name: e.target.value }))}
            className="min-h-10 rounded border border-(--color-border) px-3 text-sm"
          />
          <input
            type="text"
            placeholder="Slug (optional)"
            value={newCat.slug}
            onChange={(e) => setNewCat((p) => ({ ...p, slug: e.target.value }))}
            className="min-h-10 rounded border border-(--color-border) px-3 font-mono text-sm"
          />
          <select
            value={newCat.group}
            onChange={(e) =>
              setNewCat((p) => ({
                ...p,
                group: e.target.value as UnifiedCategory["group"],
              }))
            }
            className="min-h-10 rounded border border-(--color-border) px-3 text-sm"
          >
            <option value="HYGIENE & KITCHEN">HYGIENE &amp; KITCHEN</option>
            <option value="INDUSTRIAL & SPECIALTY">INDUSTRIAL &amp; SPECIALTY</option>
          </select>
          <input
            type="text"
            placeholder="Description"
            value={newCat.description}
            onChange={(e) => setNewCat((p) => ({ ...p, description: e.target.value }))}
            className="min-h-10 rounded border border-(--color-border) px-3 text-sm"
          />
          <button
            type="button"
            onClick={addCategory}
            data-hint="Add new category to list"
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded bg-(--color-brand-navy) px-4 text-xs font-bold text-white"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Category
          </button>
        </div>
      </div>
    </div>
  );
}