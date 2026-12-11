"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Compass,
  ExternalLink,
  FilePlus2,
  Globe,
  LogOut,
  Package,
  RefreshCw,
  Search,
  Shield,
  UserCog,
  Users,
} from "lucide-react";
import type {
  AdminSession,
  DynamicPage,
  SiteConfig,
  SiteTrafficMetrics,
  StoredQuote,
  TeamMemberRecord,
  UserActivityEntry,
} from "@/features/admin/auth-store";
import {
  countTrendingViews,
  getTrendingArticles,
  validateArticleForPublish,
  type ArticleViewRecord,
  type EditorialArticle,
} from "@/features/admin/editorial";
import { safeFetchJson } from "@/lib/fetch-json";
import { hasCapability, type RbacActor } from "@/features/admin/rbac";
import { DEFAULT_SITE_CONFIG } from "@/features/admin/site-defaults";
import type { ProductFactSheet } from "@/features/catalog/schema";
import { AdminCatalogTab } from "./tabs/AdminCatalogTab";
import { AdminEditorialTab } from "./tabs/AdminEditorialTab";
import { AdminPagesTab } from "./tabs/AdminPagesTab";
import { AdminQuotesTab } from "./tabs/AdminQuotesTab";
import { AdminNavigationTab, AdminSiteTab } from "./tabs/AdminSiteAndNavTabs";
import { AdminProfileTab, AdminTeamTab } from "./tabs/AdminTeamAndProfileTabs";

type AdminTabKey =
  | "overview"
  | "products"
  | "quotes"
  | "articles"
  | "pages"
  | "navigation"
  | "site"
  | "team"
  | "profile";

interface AdminDashboardClientProps {
  session: AdminSession;
  initialBlogEnabled: boolean;
  initialActivities: UserActivityEntry[];
  initialTeam: TeamMemberRecord[];
  initialProducts?: ProductFactSheet[];
  initialQuotes?: StoredQuote[];
  initialArticles?: EditorialArticle[];
  initialDynamicPages?: DynamicPage[];
  initialViews?: ArticleViewRecord[];
  initialSiteConfig?: SiteConfig;
  initialTrafficMetrics?: SiteTrafficMetrics;
  initialNowMs?: number;
}

const FALLBACK_METRICS: SiteTrafficMetrics = {
  visitors7d: 0,
  visitors30d: 0,
  pageviews7d: 0,
  pageviews30d: 0,
  dailySeries: [],
  topPages: [],
  topSearches: [],
  quoteTotal: 0,
  quoteWhatsapp: 0,
  quoteEmail: 0,
};

function formatIsoDisplay(iso: string): string {
  if (!iso.includes("T")) return iso;
  return iso.slice(0, 16).replace("T", " ") + " UTC";
}

export function AdminDashboardClient({
  session,
  initialBlogEnabled,
  initialActivities,
  initialTeam,
  initialProducts = [],
  initialQuotes = [],
  initialArticles = [],
  initialDynamicPages = [],
  initialViews = [],
  initialSiteConfig = DEFAULT_SITE_CONFIG,
  initialTrafficMetrics = FALLBACK_METRICS,
  initialNowMs = 0,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const actor: RbacActor = {
    role: session.role,
    status: "ACTIVE",
    permissions: session.permissions,
  };

  const isSuperAdmin = session.role === "super_admin";
  const canEditCatalog = hasCapability(actor, "catalog:write");
  const canViewQuotes = hasCapability(actor, "quotes:view");
  const canHandleQuotes = hasCapability(actor, "quotes:handle");
  const canWriteArticles = hasCapability(actor, "articles:write");
  const canPublishArticles = hasCapability(actor, "articles:publish");
  const canFeatureArticles = hasCapability(actor, "articles:feature");

  const [activeTab, setActiveTab] = useState<AdminTabKey>("overview");
  const [blogEnabled, setBlogEnabled] = useState(initialBlogEnabled);
  const [activities, setActivities] = useState<UserActivityEntry[]>(initialActivities);
  const [team, setTeam] = useState<TeamMemberRecord[]>(initialTeam);
  const [products, setProducts] = useState<ProductFactSheet[]>(initialProducts);
  const [quotes, setQuotes] = useState<StoredQuote[]>(initialQuotes);
  const [articles, setArticles] = useState<EditorialArticle[]>(initialArticles);
  const [dynamicPages, setDynamicPages] = useState<DynamicPage[]>(initialDynamicPages);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(initialSiteConfig);
  const [traffic, setTraffic] = useState<SiteTrafficMetrics>(initialTrafficMetrics);
  const [displayName, setDisplayName] = useState(session.name);
  const [displayBio, setDisplayBio] = useState(session.bio ?? "");
  const [actorFilter, setActorFilter] = useState("ALL");
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [overviewNotice, setOverviewNotice] = useState<string | null>(null);

  const totalReads = useMemo(
    () => articles.reduce((sum, a) => sum + (a.viewCountTotal ?? 0), 0),
    [articles]
  );

  const rolling60dReads = useMemo(() => {
    if (!initialNowMs) return initialViews.length;
    return articles.reduce(
      (sum, a) => sum + countTrendingViews(a.id, initialViews, initialNowMs),
      0
    );
  }, [articles, initialViews, initialNowMs]);

  const trendingLeaderboard = useMemo(() => {
    const refMs = initialNowMs || Number.MAX_SAFE_INTEGER;
    return getTrendingArticles(articles, initialViews, refMs, 5);
  }, [articles, initialViews, initialNowMs]);

  const pendingApproval = useMemo(
    () => articles.filter((a) => a.status === "pending_approval"),
    [articles]
  );

  const publishedArticles = useMemo(
    () => articles.filter((a) => a.status === "published"),
    [articles]
  );

  const pendingQuotesCount = useMemo(
    () => quotes.filter((q) => q.status === "pending").length,
    [quotes]
  );

  const maxDailyViews = useMemo(
    () => Math.max(1, ...traffic.dailySeries.map((d) => d.views)),
    [traffic.dailySeries]
  );

  const actionCountsByUser = useMemo(() => {
    const map = new Map<string, { email: string; name: string; count: number }>();
    for (const act of activities) {
      const prev = map.get(act.actorEmail);
      if (prev) prev.count += 1;
      else map.set(act.actorEmail, { email: act.actorEmail, name: act.actorName, count: 1 });
    }
    return Array.from(map.values());
  }, [activities]);

  const filteredActivities = useMemo(() => {
    if (actorFilter === "ALL") return activities;
    return activities.filter((a) => a.actorEmail === actorFilter);
  }, [activities, actorFilter]);

  const refreshActivityAndTeam = async () => {
    const [actRes, trafficRes] = await Promise.all([
      safeFetchJson<{
        ok: boolean;
        activities: UserActivityEntry[];
        team: TeamMemberRecord[];
      }>("/api/admin/activity"),
      safeFetchJson<{ ok: boolean; metrics?: SiteTrafficMetrics }>(
        "/api/analytics/pageview"
      ),
    ]);
    if (actRes.ok) {
      setActivities(actRes.data.activities);
      setTeam(actRes.data.team);
    }
    if (trafficRes.ok && trafficRes.data.metrics) {
      setTraffic(trafficRes.data.metrics);
    }
  };

  const quickApproveArticle = async (art: EditorialArticle) => {
    if (!isSuperAdmin) return;
    const validationErr = validateArticleForPublish(art);
    if (validationErr) {
      setSelectedArticleId(art.id);
      setActiveTab("articles");
      setOverviewNotice(`Cannot approve "${art.title}" yet: ${validationErr}`);
      return;
    }

    const res = await safeFetchJson<{
      ok: boolean;
      articles?: EditorialArticle[];
      error?: string;
    }>("/api/admin/articles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: art.id,
        title: art.title,
        slug: art.slug,
        excerpt: art.excerpt,
        heroImageUrl: art.heroImageUrl,
        categorySlug: art.categorySlug,
        tags: art.tags,
        relatedProductSlugs: art.relatedProductSlugs,
        blocks: art.blocks,
        status: "published",
        isFeatured: art.isFeatured,
        featuredForMenu: art.featuredForMenu,
      }),
    });

    if (!res.ok) {
      setOverviewNotice(res.error);
      return;
    }
    if (res.data.articles) setArticles(res.data.articles);
    setOverviewNotice(`Approved and published "${art.title}".`);
    await refreshActivityAndTeam();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  const sidebarTabs: Array<{
    key: AdminTabKey;
    label: string;
    icon: React.ReactNode;
    visible: boolean;
    badge?: number;
    hint: string;
  }> = [
    {
      key: "overview",
      label: "Dashboard Overview",
      icon: <Activity className="h-4 w-4" aria-hidden="true" />,
      visible: true,
      hint: "View analytics, trending and team activity",
    },
    {
      key: "products",
      label: "Products & Catalog",
      icon: <Package className="h-4 w-4" aria-hidden="true" />,
      visible: canEditCatalog,
      badge: products.length,
      hint: "Create and edit catalog formulations",
    },
    {
      key: "quotes",
      label: "Quote Requests",
      icon: <ClipboardList className="h-4 w-4" aria-hidden="true" />,
      visible: canViewQuotes,
      badge: pendingQuotesCount || undefined,
      hint: "Handle customer quote requests",
    },
    {
      key: "articles",
      label: "Editorial & Blog",
      icon: <BookOpen className="h-4 w-4" aria-hidden="true" />,
      visible: canWriteArticles,
      badge: pendingApproval.length || undefined,
      hint: "Compose, publish and delete articles",
    },
    {
      key: "pages",
      label: "Pages & Templates",
      icon: <FilePlus2 className="h-4 w-4" aria-hidden="true" />,
      visible: isSuperAdmin,
      badge: dynamicPages.length || undefined,
      hint: "Build new menu pages without code",
    },
    {
      key: "navigation",
      label: "Menus & Spotlights",
      icon: <Compass className="h-4 w-4" aria-hidden="true" />,
      visible: isSuperAdmin,
      hint: "Edit Mega Menu categories and spotlights",
    },
    {
      key: "site",
      label: "Site & Branches",
      icon: <Globe className="h-4 w-4" aria-hidden="true" />,
      visible: isSuperAdmin,
      hint: "Manage hero, images, contacts and maps",
    },
    {
      key: "team",
      label: "Staff & Permissions",
      icon: <Users className="h-4 w-4" aria-hidden="true" />,
      visible: isSuperAdmin,
      badge: team.length,
      hint: "Invite staff and manage permissions",
    },
    {
      key: "profile",
      label: "My Profile",
      icon: <UserCog className="h-4 w-4" aria-hidden="true" />,
      visible: true,
      hint: "Update your bio and password",
    },
  ];

  return (
    <div className="min-h-screen bg-(--color-surface)">
      <div className="mx-auto grid max-w-360 lg:grid-cols-12">
        <aside className="flex flex-col justify-between bg-(--color-brand-navy) p-6 text-white lg:min-h-screen lg:col-span-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-extrabold tracking-wide">ELAB ADMIN</span>
              <span className="rounded bg-(--color-eco) px-2 py-0.5 font-mono text-[11px] font-bold uppercase">
                {session.role}
              </span>
            </div>

            <div className="mt-4 rounded-[8px] bg-white/10 p-3 text-xs">
              <p className="font-bold text-white">{displayName}</p>
              <p className="truncate text-[#e6f0fa]">{session.email}</p>
            </div>

            <nav aria-label="Admin sections" className="mt-6 space-y-1.5">
              {sidebarTabs
                .filter((t) => t.visible)
                .map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    data-hint={tab.hint}
                    className={`flex min-h-10 w-full items-center justify-between rounded-[6px] px-3 py-2 text-left text-sm transition-colors ${
                      activeTab === tab.key
                        ? "bg-[#165b9c] font-bold text-white"
                        : "text-[#e6f0fa] hover:bg-white/10"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {tab.icon}
                      <span>{tab.label}</span>
                    </span>
                    {tab.badge !== undefined && (
                      <span className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                ))}
            </nav>
          </div>

          <div className="mt-8 space-y-2 border-t border-white/15 pt-4">
            <Link
              href="/"
              data-hint="Open public Elab Chemicals website"
              className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[6px] border border-white/20 text-xs font-semibold text-[#e6f0fa] hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              View Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              data-hint="Sign out of Elab Admin console"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[6px] border border-white/30 bg-white/10 text-sm font-semibold text-white hover:bg-white/20"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </aside>

        <div className="space-y-6 p-6 lg:col-span-9 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-(--color-text)">
                {sidebarTabs.find((t) => t.key === activeTab)?.label ?? "Admin"}
              </h1>
              <p className="text-xs text-(--color-muted)">
                Elab Chemicals Operations Portal — Two-Tier RBAC
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-(--color-border) bg-white px-3 py-1.5 text-xs font-semibold text-(--color-brand-navy)">
              <Shield className="h-4 w-4 text-(--color-eco)" aria-hidden="true" />
              {isSuperAdmin ? "Super Admin · Full Access" : "Staff · Granular Access"}
            </span>
          </div>

          {activeTab === "overview" && (
            <div className="space-y-6">
              {overviewNotice && (
                <div className="flex items-center gap-2 rounded-[8px] border border-(--color-eco) bg-emerald-50 p-3 text-xs font-semibold text-(--color-eco)">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{overviewNotice}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-(--color-border) bg-white p-4">
                  <p className="text-xs font-bold text-(--color-muted) uppercase">
                    Visitors (7d / 30d)
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-(--color-brand-navy)">
                    {traffic.visitors7d}{" "}
                    <span className="text-sm font-semibold text-(--color-muted)">
                      / {traffic.visitors30d}
                    </span>
                  </p>
                </div>
                <div className="rounded-xl border border-(--color-border) bg-white p-4">
                  <p className="text-xs font-bold text-(--color-muted) uppercase">
                    Pageviews (7d / 30d)
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-(--color-brand-blue)">
                    {traffic.pageviews7d}{" "}
                    <span className="text-sm font-semibold text-(--color-muted)">
                      / {traffic.pageviews30d}
                    </span>
                  </p>
                </div>
                <div className="rounded-xl border border-(--color-border) bg-white p-4">
                  <p className="text-xs font-bold text-(--color-muted) uppercase">
                    Article Reads (60d / All)
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-(--color-eco)">
                    {rolling60dReads}{" "}
                    <span className="text-sm font-semibold text-(--color-muted)">
                      / {totalReads}
                    </span>
                  </p>
                </div>
                <div className="rounded-xl border border-(--color-border) bg-white p-4">
                  <p className="text-xs font-bold text-(--color-muted) uppercase">
                    Quotes (WA / Email)
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-(--color-primary)">
                    {traffic.quoteTotal}{" "}
                    <span className="text-xs font-semibold text-(--color-muted)">
                      ({traffic.quoteWhatsapp} WA · {traffic.quoteEmail} EM)
                    </span>
                  </p>
                </div>
              </div>

              <div className="grid gap-6 xl:grid-cols-12">
                <div className="rounded-xl border border-(--color-border) bg-white p-6 xl:col-span-6">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-base font-bold text-(--color-text)">
                      <BarChart3 className="h-4 w-4 text-(--color-brand-blue)" aria-hidden="true" />
                      14-Day Site Traffic Trend
                    </h2>
                    <span className="font-mono text-[11px] text-(--color-muted)">
                      {siteConfig.gaMeasurementId
                        ? `GA4: ${siteConfig.gaMeasurementId}`
                        : "First-Party Telemetry"}
                    </span>
                  </div>

                  <div className="mt-5 flex h-36 items-end gap-1.5 border-b border-(--color-border) pb-2">
                    {traffic.dailySeries.map((day) => {
                      const pct = Math.max(8, Math.round((day.views / maxDailyViews) * 100));
                      return (
                        <div
                          key={day.label}
                          title={`${day.label}: ${day.views} views`}
                          className="flex flex-1 flex-col items-center justify-end gap-1"
                        >
                          <div
                            className="w-full rounded-t bg-(--color-brand-blue)/85 transition-all hover:bg-(--color-primary)"
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-1.5 flex justify-between font-mono text-[10px] text-(--color-muted)">
                    <span>{traffic.dailySeries[0]?.label ?? ""}</span>
                    <span>Today</span>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:col-span-6">
                  <div className="rounded-xl border border-(--color-border) bg-white p-5">
                    <h2 className="text-sm font-bold text-(--color-text)">
                      Top Pages (30 Days)
                    </h2>
                    <ul className="mt-3 space-y-2 text-xs">
                      {traffic.topPages.map((p) => (
                        <li key={p.path} className="flex items-center justify-between gap-2">
                          <span className="truncate font-mono text-(--color-brand-navy)">
                            {p.path}
                          </span>
                          <span className="rounded bg-(--color-surface-alt) px-2 py-0.5 font-mono font-bold tabular-nums">
                            {p.views}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-(--color-border) bg-white p-5">
                    <h2 className="flex items-center gap-1.5 text-sm font-bold text-(--color-text)">
                      <Search className="h-3.5 w-3.5 text-(--color-brand-blue)" aria-hidden="true" />
                      Top Catalogue Searches
                    </h2>
                    <ul className="mt-3 space-y-2 text-xs">
                      {traffic.topSearches.map((s) => (
                        <li key={s.query} className="flex items-center justify-between gap-2">
                          <span className="truncate font-medium text-(--color-text)">
                            &ldquo;{s.query}&rdquo;
                          </span>
                          <span className="rounded bg-(--color-nav-active-bg) px-2 py-0.5 font-mono font-bold tabular-nums text-(--color-brand-navy)">
                            {s.count}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 xl:grid-cols-12">
                <div className="rounded-xl border border-(--color-border) bg-white p-6 xl:col-span-6">
                  <h2 className="text-base font-bold text-(--color-text)">
                    Pending Super Admin Approval ({pendingApproval.length})
                  </h2>
                  {pendingApproval.length === 0 ? (
                    <p className="mt-3 text-sm text-(--color-muted)">
                      No staff articles awaiting review.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2.5">
                      {pendingApproval.map((art) => (
                        <li
                          key={art.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-(--color-border) bg-(--color-surface) p-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold">{art.title}</p>
                            <p className="text-xs text-(--color-muted)">
                              {art.authorName} · {art.categorySlug}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            {canWriteArticles && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedArticleId(art.id);
                                  setActiveTab("articles");
                                }}
                                data-hint="Open article in composer"
                                className="min-h-8 rounded border border-(--color-border) bg-white px-3 text-xs font-semibold"
                              >
                                Review
                              </button>
                            )}
                            {isSuperAdmin && (
                              <button
                                type="button"
                                onClick={() => quickApproveArticle(art)}
                                data-hint="Approve and publish article immediately"
                                className="min-h-8 rounded bg-(--color-eco) px-3 text-xs font-bold text-white"
                              >
                                Review &amp; Approve
                              </button>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-xl border border-(--color-border) bg-white p-6 xl:col-span-6">
                  <h2 className="text-base font-bold text-(--color-text)">
                    Top 5 Trending Articles (60 Days)
                  </h2>
                  <div className="mt-3 divide-y divide-(--color-surface-alt)">
                    {trendingLeaderboard.map(({ article, rolling60dViews }, idx) => (
                      <div
                        key={article.id}
                        className="flex items-center justify-between gap-3 py-2.5 text-sm"
                      >
                        <span className="truncate font-semibold">
                          <span className="mr-2 font-mono text-xs text-(--color-brand-blue)">
                            #{idx + 1}
                          </span>
                          {article.title}
                        </span>
                        <span className="shrink-0 rounded bg-(--color-nav-active-bg) px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-(--color-brand-navy)">
                          {rolling60dViews} / 60d
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-(--color-border) bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-(--color-text)">
                    Actions Carried Out by Each User
                  </h2>
                  <button
                    type="button"
                    onClick={refreshActivityAndTeam}
                    data-hint="Refresh activity audit feed"
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-[6px] border border-(--color-border) px-3 text-xs font-semibold text-(--color-brand-navy)"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Refresh ({activities.length})
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActorFilter("ALL")}
                    data-hint="Show actions from all users"
                    className={`min-h-9 rounded-[6px] border px-3 text-xs font-semibold ${
                      actorFilter === "ALL"
                        ? "border-(--color-brand-blue) bg-(--color-nav-active-bg) text-(--color-brand-navy)"
                        : "border-(--color-border) bg-(--color-surface)"
                    }`}
                  >
                    All Users ({activities.length})
                  </button>
                  {actionCountsByUser.map((u) => (
                    <button
                      key={u.email}
                      type="button"
                      onClick={() => setActorFilter(u.email)}
                      data-hint="Filter actions by selected user"
                      className={`min-h-9 rounded-[6px] border px-3 text-xs font-semibold ${
                        actorFilter === u.email
                          ? "border-(--color-brand-blue) bg-(--color-nav-active-bg) text-(--color-brand-navy)"
                          : "border-(--color-border) bg-(--color-surface)"
                      }`}
                    >
                      {u.email} ({u.count})
                    </button>
                  ))}
                </div>

                <div className="mt-4 max-h-72 divide-y divide-(--color-surface-alt) overflow-y-auto">
                  {filteredActivities.map((act) => (
                    <div
                      key={act.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                    >
                      <div>
                        <span className="font-semibold">{act.actorName}</span>{" "}
                        <span className="rounded bg-(--color-surface-alt) px-1.5 py-0.5 font-mono text-[11px] font-bold text-(--color-brand-navy)">
                          {act.actorRole}
                        </span>{" "}
                        <span className="font-mono text-xs font-bold text-(--color-brand-blue)">
                          {act.action}
                        </span>{" "}
                        <span className="text-xs text-(--color-muted)">
                          → {act.target}
                        </span>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-(--color-muted)">
                        {formatIsoDisplay(act.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "products" && canEditCatalog && (
            <AdminCatalogTab
              products={products}
              categories={siteConfig.categories}
              onProductsUpdated={setProducts}
              onActivityRefresh={refreshActivityAndTeam}
            />
          )}

          {activeTab === "quotes" && canViewQuotes && (
            <AdminQuotesTab
              quotes={quotes}
              canHandleQuotes={canHandleQuotes}
              whatsappNumber={siteConfig.whatsappNumber}
              primaryEmail={siteConfig.primaryEmail}
              primaryPhone={siteConfig.primaryPhone}
              onContactsUpdated={setSiteConfig}
              onQuotesUpdated={setQuotes}
              onActivityRefresh={refreshActivityAndTeam}
            />
          )}

          {activeTab === "articles" && canWriteArticles && (
            <AdminEditorialTab
              key={selectedArticleId ?? "default"}
              session={session}
              articles={articles}
              products={products}
              categories={siteConfig.categories}
              whatsappNumber={siteConfig.whatsappNumber}
              canPublishArticles={canPublishArticles}
              canFeatureArticles={canFeatureArticles}
              initialArticleId={selectedArticleId}
              onArticlesUpdated={setArticles}
              onActivityRefresh={refreshActivityAndTeam}
            />
          )}

          {activeTab === "pages" && isSuperAdmin && (
            <AdminPagesTab
              pages={dynamicPages}
              products={products}
              onPagesUpdated={setDynamicPages}
              onActivityRefresh={refreshActivityAndTeam}
            />
          )}

          {activeTab === "navigation" && isSuperAdmin && (
            <AdminNavigationTab
              siteConfig={siteConfig}
              products={products}
              publishedArticles={publishedArticles}
              dynamicPages={dynamicPages}
              onOpenPagesBuilder={() => setActiveTab("pages")}
              onSiteConfigUpdated={setSiteConfig}
              onActivityRefresh={refreshActivityAndTeam}
            />
          )}

          {activeTab === "site" && isSuperAdmin && (
            <AdminSiteTab
              siteConfig={siteConfig}
              blogEnabled={blogEnabled}
              onBlogToggled={setBlogEnabled}
              onSiteConfigUpdated={setSiteConfig}
              onActivityRefresh={refreshActivityAndTeam}
            />
          )}

          {activeTab === "team" && isSuperAdmin && (
            <AdminTeamTab
              team={team}
              onTeamUpdated={setTeam}
              onActivityRefresh={refreshActivityAndTeam}
            />
          )}

          {activeTab === "profile" && (
            <AdminProfileTab
              initialName={displayName}
              initialBio={displayBio}
              onProfileSaved={(name, bio) => {
                setDisplayName(name);
                setDisplayBio(bio);
              }}
              onActivityRefresh={refreshActivityAndTeam}
            />
          )}
        </div>
      </div>
    </div>
  );
}