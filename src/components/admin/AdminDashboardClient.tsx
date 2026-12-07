"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Activity,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Compass,
  ExternalLink,
  Globe,
  LogOut,
  Package,
  RefreshCw,
  Shield,
  UserCog,
  Users,
} from "lucide-react";
import type {
  AdminSession,
  SiteConfig,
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
import { hasCapability, type RbacActor } from "@/features/admin/rbac";
import type { ProductFactSheet } from "@/features/catalog/schema";
import { UNIFIED_CATEGORIES } from "@/features/catalog/taxonomy";
import { AdminCatalogTab } from "./tabs/AdminCatalogTab";
import { AdminEditorialTab } from "./tabs/AdminEditorialTab";
import { AdminQuotesTab } from "./tabs/AdminQuotesTab";
import { AdminNavigationTab, AdminSiteTab } from "./tabs/AdminSiteAndNavTabs";
import { AdminProfileTab, AdminTeamTab } from "./tabs/AdminTeamAndProfileTabs";

type AdminTabKey =
  | "overview"
  | "products"
  | "quotes"
  | "articles"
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
  initialViews?: ArticleViewRecord[];
  initialSiteConfig?: SiteConfig;
  initialNowMs?: number;
}

const DEFAULT_SITE_CONFIG: SiteConfig = {
  heroHeadline: "Effective, Economical & Environmentally Friendly Hygiene Solutions",
  heroSubheadline:
    "Tailor-made industrial chemicals, CIP/SIP sanitation, and on-site technical programs.",
  aboutStory:
    "Serving food processors, hospitality, healthcare, and institutions across East Africa since 1995.",
  primaryPhone: "+254 (0) 705 789 408",
  primaryEmail: "info@elabchemicals.com",
  whatsappNumber: "254705789408",
  branches: [],
  categories: [...UNIFIED_CATEGORIES],
  menuSpotlights: [],
};

export function AdminDashboardClient({
  session,
  initialBlogEnabled,
  initialActivities,
  initialTeam,
  initialProducts = [],
  initialQuotes = [],
  initialArticles = [],
  initialViews = [],
  initialSiteConfig = DEFAULT_SITE_CONFIG,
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
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(initialSiteConfig);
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
    const res = await fetch("/api/admin/activity");
    if (res.ok) {
      const json = (await res.json()) as {
        activities: UserActivityEntry[];
        team: TeamMemberRecord[];
      };
      setActivities(json.activities);
      setTeam(json.team);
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

    const res = await fetch("/api/admin/articles", {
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
    const json = (await res.json()) as {
      ok: boolean;
      articles?: EditorialArticle[];
      error?: string;
    };
    if (!res.ok || !json.ok) {
      setOverviewNotice(json.error ?? "Approval failed.");
      return;
    }
    if (json.articles) setArticles(json.articles);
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
      hint: "Compose and publish technical articles",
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
      hint: "Manage hero, contacts and branches",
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
    <div className="min-h-screen bg-[var(--color-surface)]">
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-12">
        <aside className="flex flex-col justify-between bg-[var(--color-brand-navy)] p-6 text-white lg:min-h-screen lg:col-span-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-extrabold tracking-wide">ELAB ADMIN</span>
              <span className="rounded bg-[var(--color-eco)] px-2 py-0.5 font-mono text-[11px] font-bold uppercase">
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
                    className={`flex min-h-[42px] w-full items-center justify-between rounded-[6px] px-3 py-2 text-left text-sm transition-colors ${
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
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-[6px] border border-white/20 text-xs font-semibold text-[#e6f0fa] hover:bg-white/10"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              View Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              data-hint="Sign out of Elab Admin console"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[6px] border border-white/30 bg-white/10 text-sm font-semibold text-white hover:bg-white/20"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </aside>

        <div className="space-y-6 p-6 lg:col-span-9 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-[var(--color-text)]">
                {sidebarTabs.find((t) => t.key === activeTab)?.label ?? "Admin"}
              </h1>
              <p className="text-xs text-[var(--color-muted)]">
                Elab Chemicals Operations Portal — Two-Tier RBAC
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--color-brand-navy)]">
              <Shield className="h-4 w-4 text-[var(--color-eco)]" aria-hidden="true" />
              {isSuperAdmin ? "Super Admin · Full Access" : "Staff · Granular Access"}
            </span>
          </div>

          {activeTab === "overview" && (
            <div className="space-y-6">
              {overviewNotice && (
                <div className="flex items-center gap-2 rounded-[8px] border border-[var(--color-eco)] bg-emerald-50 p-3 text-xs font-semibold text-[var(--color-eco)]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{overviewNotice}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-4">
                  <p className="text-xs font-bold text-[var(--color-muted)] uppercase">
                    Total All-Time Reads
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[var(--color-brand-navy)]">
                    {totalReads}
                  </p>
                </div>
                <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-4">
                  <p className="text-xs font-bold text-[var(--color-muted)] uppercase">
                    Rolling 60-Day Reads
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[var(--color-eco)]">
                    {rolling60dReads}
                  </p>
                </div>
                <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-4">
                  <p className="text-xs font-bold text-[var(--color-muted)] uppercase">
                    Pending Approval
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[var(--color-primary)]">
                    {pendingApproval.length}
                  </p>
                </div>
                <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-4">
                  <p className="text-xs font-bold text-[var(--color-muted)] uppercase">
                    Pending Quotes
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[var(--color-brand-blue)]">
                    {pendingQuotesCount}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 xl:grid-cols-12">
                <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-6 xl:col-span-6">
                  <h2 className="text-base font-bold text-[var(--color-text)]">
                    Pending Super Admin Approval ({pendingApproval.length})
                  </h2>
                  {pendingApproval.length === 0 ? (
                    <p className="mt-3 text-sm text-[var(--color-muted)]">
                      No staff articles awaiting review.
                    </p>
                  ) : (
                    <ul className="mt-3 space-y-2.5">
                      {pendingApproval.map((art) => (
                        <li
                          key={art.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold">{art.title}</p>
                            <p className="text-xs text-[var(--color-muted)]">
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
                                className="min-h-[34px] rounded border border-[var(--color-border)] bg-white px-3 text-xs font-semibold"
                              >
                                Review
                              </button>
                            )}
                            {isSuperAdmin && (
                              <button
                                type="button"
                                onClick={() => quickApproveArticle(art)}
                                data-hint="Approve and publish article immediately"
                                className="min-h-[34px] rounded bg-[var(--color-eco)] px-3 text-xs font-bold text-white"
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

                <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-6 xl:col-span-6">
                  <h2 className="text-base font-bold text-[var(--color-text)]">
                    Top 5 Trending Articles (60 Days)
                  </h2>
                  <div className="mt-3 divide-y divide-[var(--color-surface-alt)]">
                    {trendingLeaderboard.map(({ article, rolling60dViews }, idx) => (
                      <div
                        key={article.id}
                        className="flex items-center justify-between gap-3 py-2.5 text-sm"
                      >
                        <span className="truncate font-semibold">
                          <span className="mr-2 font-mono text-xs text-[var(--color-brand-blue)]">
                            #{idx + 1}
                          </span>
                          {article.title}
                        </span>
                        <span className="shrink-0 rounded bg-[var(--color-nav-active-bg)] px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[var(--color-brand-navy)]">
                          {rolling60dViews} / 60d
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-[var(--color-text)]">
                    Actions Carried Out by Each User
                  </h2>
                  <button
                    type="button"
                    onClick={refreshActivityAndTeam}
                    data-hint="Refresh activity audit feed"
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[6px] border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-brand-navy)]"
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
                    className={`min-h-[36px] rounded-[6px] border px-3 text-xs font-semibold ${
                      actorFilter === "ALL"
                        ? "border-[var(--color-brand-blue)] bg-[var(--color-nav-active-bg)] text-[var(--color-brand-navy)]"
                        : "border-[var(--color-border)] bg-[var(--color-surface)]"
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
                      className={`min-h-[36px] rounded-[6px] border px-3 text-xs font-semibold ${
                        actorFilter === u.email
                          ? "border-[var(--color-brand-blue)] bg-[var(--color-nav-active-bg)] text-[var(--color-brand-navy)]"
                          : "border-[var(--color-border)] bg-[var(--color-surface)]"
                      }`}
                    >
                      {u.email} ({u.count})
                    </button>
                  ))}
                </div>

                <div className="mt-4 max-h-72 divide-y divide-[var(--color-surface-alt)] overflow-y-auto">
                  {filteredActivities.map((act) => (
                    <div
                      key={act.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                    >
                      <div>
                        <span className="font-semibold">{act.actorName}</span>{" "}
                        <span className="rounded bg-[var(--color-surface-alt)] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[var(--color-brand-navy)]">
                          {act.actorRole}
                        </span>{" "}
                        <span className="font-mono text-xs font-bold text-[var(--color-brand-blue)]">
                          {act.action}
                        </span>{" "}
                        <span className="text-xs text-[var(--color-muted)]">
                          → {act.target}
                        </span>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-[var(--color-muted)]">
                        {act.timestamp}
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

          {activeTab === "navigation" && isSuperAdmin && (
            <AdminNavigationTab
              siteConfig={siteConfig}
              products={products}
              publishedArticles={publishedArticles}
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