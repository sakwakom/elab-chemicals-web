"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Plus, Save, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import type {
  BranchLocation,
  MegaMenuSpotlightRule,
  SiteConfig,
} from "@/features/admin/auth-store";
import type { EditorialArticle } from "@/features/admin/editorial";
import type { ProductFactSheet } from "@/features/catalog/schema";
import type { UnifiedCategory } from "@/features/catalog/taxonomy";

export { AdminNavigationTab } from "./AdminNavigationTab";
export { AdminSiteTab } from "./AdminSiteTab";

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// The exact 5 items desired for the new menu
const NEW_DEFAULT_CATEGORIES: UnifiedCategory[] = [
  {
    id: "personal-hygiene",
    slug: "personal-hygiene",
    name: "Personal Hygiene & Housekeeping",
    group: "HYGIENE & KITCHEN",
    division: "Personal Hygiene & House-keeping",
    description: "Hand soaps, rubs, sanitizers & surface care",
  },
  {
    id: "cip-sip-sanitizers",
    slug: "cip-sip-sanitizers",
    name: "CIP & SIP Sanitizers",
    group: "INDUSTRIAL & SPECIALTY",
    division: "Cleaning-In-Place & Sterilization-In-Place",
    description: "Alkaline, acid & PAA line cleaners",
  },
  {
    id: "conveyor-lubricants",
    slug: "conveyor-lubricants",
    name: "Conveyor Lubricants",
    group: "INDUSTRIAL & SPECIALTY",
    division: "Conveyor Lubricants",
    description: "Soap & silicone-free chain lubes",
  },
  {
    id: "process-water-treatment",
    slug: "process-water-treatment",
    name: "Process Water Treatment",
    group: "INDUSTRIAL & SPECIALTY",
    division: "Process Water Treatment Products",
    description: "Boilers, steam & cooling towers",
  },
  {
    id: "code-of-conduct",
    slug: "code-of-conduct",
    name: "Code of Conduct",
    group: "HYGIENE & KITCHEN",
    division: "Company",
    description: "Our principles & commitments",
  },
];

interface AdminNavigationTabProps {
  siteConfig: SiteConfig;
  products: ProductFactSheet[];
  publishedArticles: EditorialArticle[];
  onSiteConfigUpdated: (config: SiteConfig) => void;
  onActivityRefresh: () => Promise<void>;
}

export function AdminNavigationTab({
  siteConfig,
  products,
  publishedArticles,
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
  });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Safely migrates the old 10 categories to the new 5 in the UI state
  useEffect(() => {
    const oldSlugs = [
      "personal-hygiene",
      "warewashing",
      "housekeeping",
      "commercial-laundry",
      "cip-sip-sanitizers",
      "foam-cleaning-cop",
      "conveyor-lubricants",
      "process-water-treatment",
      "drilling-additives",
      "on-site-consultancy",
    ];
    const currentSlugs = siteConfig.categories.map((c) => c.slug);

    if (
      currentSlugs.length === oldSlugs.length &&
      currentSlugs.every((val, index) => val === oldSlugs[index])
    ) {
      onSiteConfigUpdated({
        ...siteConfig,
        categories: NEW_DEFAULT_CATEGORIES,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
    });
    setNotice("Category added locally — click Save Navigation & Spotlights.");
  };

  const saveNav = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/site", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categories: siteConfig.categories,
          menuSpotlights: siteConfig.menuSpotlights,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        siteConfig?: SiteConfig;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setNotice(json.error ?? "Failed to save navigation.");
        return;
      }
      if (json.siteConfig) onSiteConfigUpdated(json.siteConfig);
      setNotice("Saved Mega Menu categories and spotlights to database.");
      await onActivityRefresh();
    } catch {
      setNotice("Network error saving navigation.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[var(--color-text)]">
              Mega Menu Spotlights &amp; Unified Categories
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              Set whether each category spotlight shows a Product or an Article.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={saveNav}
            data-hint="Save categories and mega menu spotlights"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-[6px] bg-[var(--color-primary)] px-5 text-sm font-bold text-white disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? "Saving..." : "Save Navigation & Spotlights"}
          </button>
        </div>

        {notice && (
          <p className="mt-3 rounded bg-blue-50 p-2.5 text-xs font-semibold text-[var(--color-brand-navy)]">
            {notice}
          </p>
        )}

        <div className="mt-5 space-y-3">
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
                className="grid items-center gap-3 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 md:grid-cols-12"
              >
                <div className="md:col-span-4">
                  <p className="text-sm font-bold text-[var(--color-text)]">{cat.name}</p>
                  <p className="font-mono text-[11px] text-[var(--color-muted)]">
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
                  className="min-h-[38px] rounded border border-[var(--color-border)] bg-white px-2.5 text-xs font-semibold md:col-span-3"
                >
                  <option value="product">Spotlight: Product</option>
                  <option value="article">Spotlight: Article</option>
                </select>
                <select
                  value={rule.targetSlug}
                  onChange={(e) =>
                    updateSpotlight(cat.slug, { targetSlug: e.target.value })
                  }
                  className="min-h-[38px] rounded border border-[var(--color-border)] bg-white px-2.5 text-xs md:col-span-4"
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
                    data-hint="Remove category from navigation"
                    className="rounded border border-red-200 bg-white p-2 text-[var(--color-primary)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-6">
        <h3 className="text-base font-bold text-[var(--color-text)]">
          Add Division / Sub-Menu Category
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="text"
            placeholder="Display Name"
            value={newCat.name}
            onChange={(e) => setNewCat((p) => ({ ...p, name: e.target.value }))}
            className="min-h-[40px] rounded border border-[var(--color-border)] px-3 text-sm"
          />
          <input
            type="text"
            placeholder="Slug (optional)"
            value={newCat.slug}
            onChange={(e) => setNewCat((p) => ({ ...p, slug: e.target.value }))}
            className="min-h-[40px] rounded border border-[var(--color-border)] px-3 font-mono text-sm"
          />
          <select
            value={newCat.group}
            onChange={(e) =>
              setNewCat((p) => ({
                ...p,
                group: e.target.value as UnifiedCategory["group"],
              }))
            }
            className="min-h-[40px] rounded border border-[var(--color-border)] px-3 text-sm"
          >
            <option value="HYGIENE & KITCHEN">HYGIENE &amp; KITCHEN</option>
            <option value="INDUSTRIAL & SPECIALTY">INDUSTRIAL &amp; SPECIALTY</option>
          </select>
          <input
            type="text"
            placeholder="Description"
            value={newCat.description}
            onChange={(e) => setNewCat((p) => ({ ...p, description: e.target.value }))}
            className="min-h-[40px] rounded border border-[var(--color-border)] px-3 text-sm"
          />
          <button
            type="button"
            onClick={addCategory}
            data-hint="Add new division to menu list"
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded bg-[var(--color-brand-navy)] px-4 text-xs font-bold text-white"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Category
          </button>
        </div>
      </div>
    </div>
  );
}

interface AdminSiteTabProps {
  siteConfig: SiteConfig;
  blogEnabled: boolean;
  onBlogToggled: (nextEnabled: boolean) => void;
  onSiteConfigUpdated: (config: SiteConfig) => void;
  onActivityRefresh: () => Promise<void>;
}

export function AdminSiteTab({
  siteConfig,
  blogEnabled,
  onBlogToggled,
  onSiteConfigUpdated,
  onActivityRefresh,
}: AdminSiteTabProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleToggleBlog = async () => {
    const next = !blogEnabled;
    onBlogToggled(next);
    await fetch("/api/admin/flags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blogEnabled: next }),
    });
    await fetch("/api/admin/activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "TOGGLED_BLOG_MENU",
        target: next ? "Blog ON" : "Blog OFF",
      }),
    });
    await onActivityRefresh();
    router.refresh();
  };

  const addBranch = () => {
    const branch: BranchLocation = {
      id: `br-${crypto.randomUUID().slice(0, 6)}`,
      name: "",
      address: "",
      city: "",
      phone: "",
      email: "",
    };
    onSiteConfigUpdated({
      ...siteConfig,
      branches: [...siteConfig.branches, branch],
    });
  };

  const saveSite = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/site", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heroHeadline: siteConfig.heroHeadline,
          heroSubheadline: siteConfig.heroSubheadline,
          aboutStory: siteConfig.aboutStory,
          primaryPhone: siteConfig.primaryPhone,
          primaryEmail: siteConfig.primaryEmail,
          whatsappNumber: siteConfig.whatsappNumber,
          branches: siteConfig.branches,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        siteConfig?: SiteConfig;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setNotice(json.error ?? "Failed to save site settings.");
        return;
      }
      if (json.siteConfig) onSiteConfigUpdated(json.siteConfig);
      setNotice("Saved homepage, contact, and branch settings.");
      await onActivityRefresh();
    } catch {
      setNotice("Network error saving site settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[var(--color-border)] bg-white p-6">
        <div>
          <h2 className="text-base font-bold text-[var(--color-text)]">
            Public Blog &amp; Technical Articles Visibility
          </h2>
          <p className="text-xs text-[var(--color-muted)]">
            Toggle Blog navigation and Homepage &ldquo;Latest From Us&rdquo; ON or OFF.
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleBlog}
          data-hint="Show or hide Blog across site"
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-[6px] px-5 text-sm font-bold text-white ${
            blogEnabled ? "bg-[var(--color-eco)]" : "bg-[var(--color-muted)]"
          }`}
        >
          {blogEnabled ? (
            <ToggleRight className="h-5 w-5" aria-hidden="true" />
          ) : (
            <ToggleLeft className="h-5 w-5" aria-hidden="true" />
          )}
          Blog Menu: {blogEnabled ? "ON" : "OFF"}
        </button>
      </div>

      <div className="space-y-4 rounded-[12px] border border-[var(--color-border)] bg-white p-6">
        <h2 className="text-base font-bold text-[var(--color-text)]">
          Hero, About Story &amp; Primary Contacts
        </h2>
        <input
          type="text"
          placeholder="Hero Headline"
          value={siteConfig.heroHeadline}
          onChange={(e) =>
            onSiteConfigUpdated({ ...siteConfig, heroHeadline: e.target.value })
          }
          className="min-h-[40px] w-full rounded border border-[var(--color-border)] px-3 text-sm"
        />
        <textarea
          rows={2}
          placeholder="Hero Subheadline"
          value={siteConfig.heroSubheadline}
          onChange={(e) =>
            onSiteConfigUpdated({ ...siteConfig, heroSubheadline: e.target.value })
          }
          className="w-full rounded border border-[var(--color-border)] px-3 py-2 text-sm"
        />
        <textarea
          rows={3}
          placeholder="About Story"
          value={siteConfig.aboutStory}
          onChange={(e) =>
            onSiteConfigUpdated({ ...siteConfig, aboutStory: e.target.value })
          }
          className="w-full rounded border border-[var(--color-border)] px-3 py-2 text-sm"
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Primary Phone"
            value={siteConfig.primaryPhone}
            onChange={(e) =>
              onSiteConfigUpdated({ ...siteConfig, primaryPhone: e.target.value })
            }
            className="min-h-[40px] rounded border border-[var(--color-border)] px-3 text-sm"
          />
          <input
            type="email"
            placeholder="Primary Email"
            value={siteConfig.primaryEmail}
            onChange={(e) =>
              onSiteConfigUpdated({ ...siteConfig, primaryEmail: e.target.value })
            }
            className="min-h-[40px] rounded border border-[var(--color-border)] px-3 text-sm"
          />
          <input
            type="text"
            placeholder="WhatsApp Digits"
            value={siteConfig.whatsappNumber}
            onChange={(e) =>
              onSiteConfigUpdated({ ...siteConfig, whatsappNumber: e.target.value })
            }
            className="min-h-[40px] rounded border border-[var(--color-border)] px-3 font-mono text-sm"
          />
        </div>
      </div>

      <div className="space-y-4 rounded-[12px] border border-[var(--color-border)] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[var(--color-text)]">
            Branches &amp; Depots ({siteConfig.branches.length})
          </h2>
          <button
            type="button"
            onClick={addBranch}
            data-hint="Add another Elab branch location"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[6px] border border-[var(--color-brand-blue)] bg-[var(--color-nav-active-bg)] px-3 text-xs font-bold text-[var(--color-brand-navy)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Branch
          </button>
        </div>

        {siteConfig.branches.map((br) => (
          <div
            key={br.id}
            className="grid gap-3 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3 sm:grid-cols-2 lg:grid-cols-6"
          >
            <input
              type="text"
              placeholder="Branch Name"
              value={br.name}
              onChange={(e) =>
                onSiteConfigUpdated({
                  ...siteConfig,
                  branches: siteConfig.branches.map((b) =>
                    b.id === br.id ? { ...b, name: e.target.value } : b
                  ),
                })
              }
              className="min-h-[38px] rounded border border-[var(--color-border)] bg-white px-3 text-xs"
            />
            <input
              type="text"
              placeholder="Address"
              value={br.address}
              onChange={(e) =>
                onSiteConfigUpdated({
                  ...siteConfig,
                  branches: siteConfig.branches.map((b) =>
                    b.id === br.id ? { ...b, address: e.target.value } : b
                  ),
                })
              }
              className="min-h-[38px] rounded border border-[var(--color-border)] bg-white px-3 text-xs"
            />
            <input
              type="text"
              placeholder="City"
              value={br.city}
              onChange={(e) =>
                onSiteConfigUpdated({
                  ...siteConfig,
                  branches: siteConfig.branches.map((b) =>
                    b.id === br.id ? { ...b, city: e.target.value } : b
                  ),
                })
              }
              className="min-h-[38px] rounded border border-[var(--color-border)] bg-white px-3 text-xs"
            />
            <input
              type="text"
              placeholder="Phone"
              value={br.phone}
              onChange={(e) =>
                onSiteConfigUpdated({
                  ...siteConfig,
                  branches: siteConfig.branches.map((b) =>
                    b.id === br.id ? { ...b, phone: e.target.value } : b
                  ),
                })
              }
              className="min-h-[38px] rounded border border-[var(--color-border)] bg-white px-3 text-xs"
            />
            <input
              type="email"
              placeholder="Email"
              value={br.email}
              onChange={(e) =>
                onSiteConfigUpdated({
                  ...siteConfig,
                  branches: siteConfig.branches.map((b) =>
                    b.id === br.id ? { ...b, email: e.target.value } : b
                  ),
                })
              }
              className="min-h-[38px] rounded border border-[var(--color-border)] bg-white px-3 text-xs"
            />
            <button
              type="button"
              onClick={() =>
                onSiteConfigUpdated({
                  ...siteConfig,
                  branches: siteConfig.branches.filter((b) => b.id !== br.id),
                })
              }
              data-hint="Remove this branch location"
              className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded border border-red-200 bg-white px-3 text-xs font-semibold text-[var(--color-primary)]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Remove
            </button>
          </div>
        ))}

        {notice && (
          <p className="rounded bg-emerald-50 p-3 text-xs font-semibold text-[var(--color-eco)]">
            {notice}
          </p>
        )}

        <button
          type="button"
          disabled={saving}
          onClick={saveSite}
          data-hint="Save hero, contacts and branch changes"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-[var(--color-primary)] px-6 text-sm font-bold text-white disabled:opacity-50"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? "Saving..." : "Save Site & Branches"}
        </button>
      </div>
    </div>
  );
}