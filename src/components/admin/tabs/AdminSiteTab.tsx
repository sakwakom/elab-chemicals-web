"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Save, ToggleLeft, ToggleRight, Trash2 } from "lucide-react";
import { AssetPickerField } from "@/components/admin/AssetPickerField";
import type { BranchLocation, SiteConfig } from "@/features/admin/auth-store";
import { safeFetchJson } from "@/lib/fetch-json";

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
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const handleToggleBlog = async () => {
    const next = !blogEnabled;
    setNotice(null);
    const res = await safeFetchJson<{
      ok: boolean;
      blogEnabled?: boolean;
      persisted?: boolean;
      persistenceError?: string;
    }>("/api/admin/flags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blogEnabled: next }),
    });
    if (!res.ok) {
      setNotice({ ok: false, text: res.error });
      return;
    }
    onBlogToggled(next);
    onSiteConfigUpdated({ ...siteConfig, blogEnabled: next });
    if (res.data.persisted === false && res.data.persistenceError) {
      setNotice({ ok: false, text: res.data.persistenceError });
    }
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
      googleMapEmbedUrl: "",
    };
    onSiteConfigUpdated({
      ...siteConfig,
      branches: [...siteConfig.branches, branch],
    });
  };

  const addHeroSlide = () => {
    onSiteConfigUpdated({
      ...siteConfig,
      heroSlides: [
        ...siteConfig.heroSlides,
        {
          id: `slide-${crypto.randomUUID().slice(0, 6)}`,
          badge: "INDUSTRIAL HYGIENE",
          headline: "New Featured Solution",
          subheadline: "Describe the hygiene benefit for Kenyan industry.",
          primaryCtaLabel: "Explore Products",
          primaryCtaHref: "/products",
          secondaryCtaLabel: "Book Audit",
          secondaryCtaHref: "/contact?topic=audit",
          visualTag: "ELAB CHEMICALS",
          imageSrc:
            "/images/hero/elab-chemicals-industrial-hygiene-sanitation-kenya-v2.webp",
          imageAlt: "Elab Chemicals industrial hygiene solution",
        },
      ],
    });
  };

  const saveSite = async () => {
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
        logoUrl: siteConfig.logoUrl,
        heroHeadline: siteConfig.heroHeadline,
        heroSubheadline: siteConfig.heroSubheadline,
        heroSlides: siteConfig.heroSlides,
        homeAboutImageUrl: siteConfig.homeAboutImageUrl,
        homeAboutImageAlt: siteConfig.homeAboutImageAlt,
        aboutStory: siteConfig.aboutStory,
        aboutHeroImageUrl: siteConfig.aboutHeroImageUrl,
        aboutHeroImageAlt: siteConfig.aboutHeroImageAlt,
        aboutStoryImageUrl: siteConfig.aboutStoryImageUrl,
        aboutStoryImageAlt: siteConfig.aboutStoryImageAlt,
        codeOfConductPdfUrl: siteConfig.codeOfConductPdfUrl,
        gaMeasurementId: siteConfig.gaMeasurementId,
        primaryPhone: siteConfig.primaryPhone,
        primaryEmail: siteConfig.primaryEmail,
        whatsappNumber: siteConfig.whatsappNumber,
        branches: siteConfig.branches,
      }),
    });
    setSaving(false);

    if (!res.ok) {
      setNotice({ ok: false, text: res.error });
      return;
    }

    if (res.data.siteConfig) onSiteConfigUpdated(res.data.siteConfig);
    const warn =
      res.data.persisted === false && res.data.persistenceError
        ? ` (${res.data.persistenceError})`
        : "";
    setNotice({
      ok: res.data.persisted !== false,
      text: `Saved all site images, hero slides, quote contacts, and branch maps.${warn}`,
    });
    await onActivityRefresh();
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-(--color-border) bg-white p-6">
        <div>
          <h2 className="text-base font-bold text-(--color-text)">
            Public Blog &amp; Technical Articles Visibility
          </h2>
          <p className="text-xs text-(--color-muted)">
            Toggle Blog navigation and Homepage &ldquo;Latest From Us&rdquo; ON or OFF for all visitors.
          </p>
        </div>
        <button
          type="button"
          onClick={handleToggleBlog}
          data-hint="Show or hide Blog across site"
          className={`inline-flex min-h-11 items-center gap-2 rounded-[6px] px-5 text-sm font-bold text-white ${
            blogEnabled ? "bg-(--color-eco)" : "bg-(--color-muted)"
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

      {/* Site-Wide Brand, About Photos & Code of Conduct PDF */}
      <div className="space-y-4 rounded-xl border border-(--color-border) bg-white p-6">
        <h2 className="text-base font-bold text-(--color-text)">
          Site Photos, Brand Logo &amp; Code of Conduct PDF
        </h2>

        <AssetPickerField
          label="Brand Logo"
          kind="image"
          folder="uploads"
          value={siteConfig.logoUrl}
          onChange={(nextUrl) =>
            onSiteConfigUpdated({ ...siteConfig, logoUrl: nextUrl })
          }
        />

        <AssetPickerField
          label="Homepage 'WHO WE ARE' Photo (Used for Default Site OG Preview w/ 30% Logo)"
          kind="image"
          folder="about"
          value={siteConfig.homeAboutImageUrl}
          onChange={(nextUrl) =>
            onSiteConfigUpdated({ ...siteConfig, homeAboutImageUrl: nextUrl })
          }
        />

        <AssetPickerField
          label="About Us — Team / Office Photo (Right Side & About OG w/ 20% Logo)"
          kind="image"
          folder="about"
          value={siteConfig.aboutStoryImageUrl}
          onChange={(nextUrl) =>
            onSiteConfigUpdated({ ...siteConfig, aboutStoryImageUrl: nextUrl })
          }
        />

        <AssetPickerField
          label="About Us — Tagline Banner Background Photo (Optional)"
          kind="image"
          folder="about"
          value={siteConfig.aboutHeroImageUrl}
          onChange={(nextUrl) =>
            onSiteConfigUpdated({ ...siteConfig, aboutHeroImageUrl: nextUrl })
          }
        />

        <AssetPickerField
          label="Official Code of Conduct Policy (View-Only PDF)"
          kind="pdf"
          folder="conduct"
          value={siteConfig.codeOfConductPdfUrl ?? ""}
          helperText="Opens read-only inline"
          onChange={(nextUrl) =>
            onSiteConfigUpdated({ ...siteConfig, codeOfConductPdfUrl: nextUrl || null })
          }
        />
      </div>

      {/* Hero Slides Manager */}
      <div className="space-y-4 rounded-xl border border-(--color-border) bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-(--color-text)">
            Homepage Hero Slides ({siteConfig.heroSlides.length})
          </h2>
          <button
            type="button"
            onClick={addHeroSlide}
            data-hint="Add another hero slider banner"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-[6px] border border-(--color-brand-blue) bg-(--color-nav-active-bg) px-3 text-xs font-bold text-(--color-brand-navy)"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Slide
          </button>
        </div>

        {siteConfig.heroSlides.map((slide, idx) => (
          <div
            key={slide.id}
            className="space-y-3 rounded-lg border border-(--color-border) bg-(--color-surface) p-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-(--color-brand-navy)">
                SLIDE #{idx + 1}
              </span>
              {siteConfig.heroSlides.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    onSiteConfigUpdated({
                      ...siteConfig,
                      heroSlides: siteConfig.heroSlides.filter((s) => s.id !== slide.id),
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-(--color-primary)"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              )}
            </div>

            <AssetPickerField
              label={`Slide ${idx + 1} Photo`}
              kind="image"
              folder="hero"
              value={slide.imageSrc}
              onChange={(nextUrl) =>
                onSiteConfigUpdated({
                  ...siteConfig,
                  heroSlides: siteConfig.heroSlides.map((s) =>
                    s.id === slide.id ? { ...s, imageSrc: nextUrl } : s
                  ),
                })
              }
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Badge"
                value={slide.badge}
                onChange={(e) =>
                  onSiteConfigUpdated({
                    ...siteConfig,
                    heroSlides: siteConfig.heroSlides.map((s) =>
                      s.id === slide.id ? { ...s, badge: e.target.value } : s
                    ),
                  })
                }
                className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-xs font-bold"
              />
              <input
                type="text"
                placeholder="Visual Tag"
                value={slide.visualTag}
                onChange={(e) =>
                  onSiteConfigUpdated({
                    ...siteConfig,
                    heroSlides: siteConfig.heroSlides.map((s) =>
                      s.id === slide.id ? { ...s, visualTag: e.target.value } : s
                    ),
                  })
                }
                className="min-h-9 rounded border border-(--color-border) bg-white px-3 font-mono text-xs"
              />
            </div>

            <input
              type="text"
              placeholder="Headline"
              value={slide.headline}
              onChange={(e) =>
                onSiteConfigUpdated({
                  ...siteConfig,
                  heroSlides: siteConfig.heroSlides.map((s) =>
                    s.id === slide.id ? { ...s, headline: e.target.value } : s
                  ),
                })
              }
              className="min-h-9 w-full rounded border border-(--color-border) bg-white px-3 text-sm font-semibold"
            />

            <textarea
              rows={2}
              placeholder="Subheadline"
              value={slide.subheadline}
              onChange={(e) =>
                onSiteConfigUpdated({
                  ...siteConfig,
                  heroSlides: siteConfig.heroSlides.map((s) =>
                    s.id === slide.id ? { ...s, subheadline: e.target.value } : s
                  ),
                })
              }
              className="w-full rounded border border-(--color-border) bg-white px-3 py-2 text-xs"
            />
          </div>
        ))}
      </div>

      {/* Contacts, Quote Basket Destinations & Analytics */}
      <div className="space-y-4 rounded-xl border border-(--color-border) bg-white p-6">
        <h2 className="text-base font-bold text-(--color-text)">
          Quote Basket Contacts, Story &amp; Google Analytics
        </h2>
        <textarea
          rows={3}
          placeholder="About Story (WHO WE ARE)"
          value={siteConfig.aboutStory}
          onChange={(e) =>
            onSiteConfigUpdated({ ...siteConfig, aboutStory: e.target.value })
          }
          className="w-full rounded border border-(--color-border) px-3 py-2 text-sm"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="text-[11px] font-semibold text-(--color-muted)">
              Primary Phone
            </label>
            <input
              type="text"
              value={siteConfig.primaryPhone}
              onChange={(e) =>
                onSiteConfigUpdated({ ...siteConfig, primaryPhone: e.target.value })
              }
              className="mt-1 min-h-10 w-full rounded border border-(--color-border) px-3 text-sm"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-(--color-muted)">
              Quote &amp; Sales Email
            </label>
            <input
              type="email"
              value={siteConfig.primaryEmail}
              onChange={(e) =>
                onSiteConfigUpdated({ ...siteConfig, primaryEmail: e.target.value })
              }
              className="mt-1 min-h-10 w-full rounded border border-(--color-border) px-3 text-sm"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-(--color-muted)">
              Quote Basket WhatsApp Digits
            </label>
            <input
              type="text"
              value={siteConfig.whatsappNumber}
              onChange={(e) =>
                onSiteConfigUpdated({ ...siteConfig, whatsappNumber: e.target.value })
              }
              className="mt-1 min-h-10 w-full rounded border border-(--color-border) px-3 font-mono text-sm"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-(--color-muted)">
              GA4 Measurement ID (Optional)
            </label>
            <input
              type="text"
              placeholder="G-XXXXXXXXXX"
              value={siteConfig.gaMeasurementId ?? ""}
              onChange={(e) =>
                onSiteConfigUpdated({ ...siteConfig, gaMeasurementId: e.target.value })
              }
              className="mt-1 min-h-10 w-full rounded border border-(--color-border) px-3 font-mono text-sm"
            />
          </div>
        </div>
      </div>

      {/* Branches + Google Maps Embed */}
      <div className="space-y-4 rounded-xl border border-(--color-border) bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-(--color-text)">
            Branches &amp; Google Maps Embed ({siteConfig.branches.length})
          </h2>
          <button
            type="button"
            onClick={addBranch}
            data-hint="Add another Elab branch location"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-[6px] border border-(--color-brand-blue) bg-(--color-nav-active-bg) px-3 text-xs font-bold text-(--color-brand-navy)"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Branch
          </button>
        </div>

        {siteConfig.branches.map((br) => (
          <div
            key={br.id}
            className="space-y-3 rounded-[8px] border border-(--color-border) bg-(--color-surface) p-4"
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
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
                className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-xs"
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
                className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-xs"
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
                className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-xs"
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
                className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-xs"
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
                className="min-h-9 rounded border border-(--color-border) bg-white px-3 text-xs"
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
                className="inline-flex min-h-9 items-center justify-center gap-1 rounded border border-red-200 bg-white px-3 text-xs font-semibold text-(--color-primary)"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-(--color-brand-navy)">
                Google Map Embed URL or Full &lt;iframe ...&gt; Snippet (Footer Map)
              </label>
              <input
                type="text"
                placeholder='Paste <iframe src="https://www.google.com/maps/embed?pb=..."> or https://www.google.com/maps/embed?...'
                value={br.googleMapEmbedUrl ?? ""}
                onChange={(e) =>
                  onSiteConfigUpdated({
                    ...siteConfig,
                    branches: siteConfig.branches.map((b) =>
                      b.id === br.id ? { ...b, googleMapEmbedUrl: e.target.value } : b
                    ),
                  })
                }
                className="mt-1 min-h-9 w-full rounded border border-(--color-border) bg-white px-3 font-mono text-xs"
              />
            </div>
          </div>
        ))}

        {notice && (
          <p
            className={`rounded p-3 text-xs font-semibold ${
              notice.ok
                ? "bg-emerald-50 text-(--color-eco)"
                : "bg-red-50 text-(--color-primary)"
            }`}
          >
            {notice.text}
          </p>
        )}

        <button
          type="button"
          disabled={saving}
          onClick={saveSite}
          data-hint="Save hero, photos, contacts and branch maps"
          className="inline-flex min-h-11 items-center gap-2 rounded-[6px] bg-(--color-primary) px-6 text-sm font-bold text-white disabled:opacity-50"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? "Saving..." : "Save Site & Branches"}
        </button>
      </div>
    </div>
  );
}