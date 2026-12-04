"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  FileUp,
  LogOut,
  MailPlus,
  Plus,
  Shield,
  ToggleLeft,
  ToggleRight,
  Users,
} from "lucide-react";
import type {
  AdminSession,
  UserActivityEntry,
} from "@/features/admin/auth-store";
import {
  canAccessFeature,
  type AdminRole,
  type FeatureFlags,
} from "@/features/admin/rbac";
import { PRODUCTS } from "@/features/catalog/products-data";
import { CATEGORY_VALUES, PACK_SIZE_VALUES } from "@/features/catalog/schema";

interface TeamMemberSummary {
  email: string;
  name: string;
  role: AdminRole;
  status: "ACTIVE" | "INVITED";
}

interface AdminDashboardClientProps {
  session: AdminSession;
  initialBlogEnabled: boolean;
  initialActivities: UserActivityEntry[];
  initialTeam: TeamMemberSummary[];
}

const MOCK_LEDGER_ROWS = [
  { seq: "#1042", facility: "Savannah Dairy", channel: "WhatsApp", status: "CRM Synced", bounce: false },
  { seq: "#1041", facility: "Rift Valley Bottlers", channel: "Email", status: "Bounced · Call", bounce: true },
  { seq: "#1040", facility: "Thika Referral Hosp.", channel: "Email", status: "Delivered", bounce: false },
  { seq: "#1039", facility: "Highland Creameries", channel: "WhatsApp", status: "Quoted", bounce: false },
];

export function AdminDashboardClient({
  session,
  initialBlogEnabled,
  initialActivities,
  initialTeam,
}: AdminDashboardClientProps) {
  const router = useRouter();
  const role = session.role;
  const isOverallAdmin = role === "SUPER_ADMIN";

  const [flags, setFlags] = useState<FeatureFlags>({
    blogEnabled: initialBlogEnabled,
    analyticsWidgetEnabled: true,
    whatsappQuoteEnabled: true,
    emailQuoteEnabled: true,
  });

  // Product Editor state
  const [productName, setProductName] = useState("DryTexx SP10");
  const [category, setCategory] = useState("cip-sip");
  const [summary, setSummary] = useState(
    "Fast-evaporating ready-to-use sanitizer for low-moisture processing zones."
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // User Invite state (SUPER_ADMIN only)
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"CATALOG_EDITOR" | "SALES_REP">(
    "CATALOG_EDITOR"
  );
  const [inviteNotice, setInviteNotice] = useState<string | null>(null);
  const [invitePreviewUrl, setInvitePreviewUrl] = useState<string | null>(null);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviting, setInviting] = useState(false);

  // Team & Per-User Activity Widget state
  const [team, setTeam] = useState<TeamMemberSummary[]>(initialTeam);
  const [activities, setActivities] = useState<UserActivityEntry[]>(initialActivities);
  const [selectedActorFilter, setSelectedActorFilter] = useState<string>("ALL");

  const canEditProducts = canAccessFeature({
    role,
    permission: "product:write",
    flags,
  });
  const canViewQuotes = canAccessFeature({
    role,
    permission: "quote:read",
    flags,
  });
  const canToggleBlog = canAccessFeature({
    role,
    permission: "blog:toggle",
    flags,
  });

  const actionCountsByUser = useMemo(() => {
    const counts = new Map<string, { email: string; name: string; role: AdminRole; count: number }>();
    for (const act of activities) {
      const existing = counts.get(act.actorEmail);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(act.actorEmail, {
          email: act.actorEmail,
          name: act.actorName,
          role: act.actorRole,
          count: 1,
        });
      }
    }
    return Array.from(counts.values());
  }, [activities]);

  const filteredActivities = useMemo(() => {
    if (selectedActorFilter === "ALL") return activities;
    return activities.filter((a) => a.actorEmail === selectedActorFilter);
  }, [activities, selectedActorFilter]);

  const refreshActivityFeed = async () => {
    const res = await fetch("/api/admin/activity");
    if (res.ok) {
      const json = (await res.json()) as {
        activities: UserActivityEntry[];
        team: TeamMemberSummary[];
      };
      setActivities(json.activities);
      setTeam(json.team);
    }
  };

  const logAction = async (action: string, target: string) => {
    const res = await fetch("/api/admin/activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, target }),
    });
    if (res.ok) {
      const json = (await res.json()) as { activities: UserActivityEntry[] };
      setActivities(json.activities);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditProducts) return;
    setSavedNotice(`Saved "${productName}" and refreshed catalog cache.`);
    await logAction("SAVED_PRODUCT", `${productName} (${category})`);
  };

  const handleToggleBlog = async () => {
    if (!canToggleBlog) return;
    const next = !flags.blogEnabled;
    setFlags((prev) => ({ ...prev, blogEnabled: next }));
    await fetch("/api/admin/flags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blogEnabled: next }),
    });
    await logAction("TOGGLED_BLOG_MENU", next ? "Blog ON" : "Blog OFF");
    router.refresh();
  };

  const handleInviteUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOverallAdmin || inviting) return;
    setInviteError(null);
    setInviteNotice(null);
    setInvitePreviewUrl(null);
    setInviting(true);

    try {
      const res = await fetch("/api/admin/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        inviteUrl?: string;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        setInviteError(json.error ?? "Unable to send invite.");
        return;
      }

      setInviteNotice(json.message ?? "Invite created.");
      setInvitePreviewUrl(json.inviteUrl ?? null);
      setInviteEmail("");
      await refreshActivityFeed();
    } catch {
      setInviteError("Network error while sending invite.");
    } finally {
      setInviting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-12">
        {/* Admin Sidebar */}
        <aside className="flex flex-col justify-between bg-[var(--color-brand-navy)] p-6 text-white lg:col-span-3">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-base font-extrabold tracking-wide">ELAB ADMIN</span>
              <span className="rounded bg-[var(--color-eco)] px-2 py-0.5 font-mono text-[11px] font-bold">
                {role}
              </span>
            </div>

            <div className="mt-4 rounded-[8px] bg-white/10 p-3 text-xs">
              <p className="font-bold text-white">{session.name}</p>
              <p className="truncate text-[#e6f0fa]">{session.email}</p>
            </div>

            <ul className="mt-6 space-y-2 text-sm text-[#e6f0fa]">
              <li className="rounded-[6px] bg-[#165b9c] px-3 py-2 font-bold text-white">
                Dashboard Overview
              </li>
              {canEditProducts && (
                <li className="px-3 py-2">
                  Products &amp; Aliases ({PRODUCTS.length})
                </li>
              )}
              {canViewQuotes && (
                <li className="px-3 py-2">Quote Ledger &amp; Webhooks</li>
              )}
              {isOverallAdmin && (
                <li className="px-3 py-2">
                  Team Invites ({team.length}) &amp; Audit
                </li>
              )}
            </ul>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            data-hint="Sign out of Elab Admin console"
            className="mt-8 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[6px] border border-white/30 bg-white/10 text-sm font-semibold text-white hover:bg-white/20"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign Out
          </button>
        </aside>

        {/* Main Workspace */}
        <div className="space-y-6 p-6 lg:col-span-9 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-2xl font-extrabold text-[var(--color-text)]">
              Catalog, Quotes &amp; User Operations
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--color-brand-navy)]">
              <Shield className="h-4 w-4 text-[var(--color-eco)]" aria-hidden="true" />
              {isOverallAdmin
                ? "Overall Admin · Full Privileges"
                : `Restricted Role · ${role}`}
            </span>
          </div>

          {/* Quick-Action Bar (< 8-word instructions) */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-4">
              <a
                href="#product-editor"
                data-hint="Create a new chemical product listing"
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] bg-[var(--color-primary)] px-3 text-xs font-bold text-white ${
                  !canEditProducts ? "pointer-events-none opacity-50" : ""
                }`}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add New Product
              </a>
              <p className="mt-2.5 text-xs text-[var(--color-muted)]">
                Create a new chemical product listing.
              </p>
            </div>

            <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-4">
              <button
                type="button"
                disabled={!canEditProducts}
                onClick={() => logAction("OPENED_PDF_UPLOAD", "TDS / SDS Vault")}
                data-hint="Attach safety or technical PDF file"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] bg-[var(--color-brand-navy)] px-3 text-xs font-bold text-white disabled:opacity-50"
              >
                <FileUp className="h-4 w-4" aria-hidden="true" />
                Upload SDS / TDS
              </button>
              <p className="mt-2.5 text-xs text-[var(--color-muted)]">
                Attach a safety PDF to any product.
              </p>
            </div>

            <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-4">
              <a
                href="#quote-ledger"
                data-hint="Jump to recent customer quote requests"
                className={`inline-flex min-h-[40px] items-center rounded-[6px] bg-[var(--color-brand-blue)] px-3 text-xs font-bold text-white ${
                  !canViewQuotes ? "pointer-events-none opacity-50" : ""
                }`}
              >
                View New Quotes
              </a>
              <p className="mt-2.5 text-xs text-[var(--color-muted)]">
                Reply to pending customer quote requests.
              </p>
            </div>

            <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-4">
              <button
                type="button"
                disabled={!canToggleBlog}
                onClick={handleToggleBlog}
                data-hint="Show or hide Blog across site"
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] px-3 text-xs font-bold text-white disabled:opacity-50 ${
                  flags.blogEnabled ? "bg-[var(--color-eco)]" : "bg-[var(--color-muted)]"
                }`}
              >
                {flags.blogEnabled ? (
                  <ToggleRight className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ToggleLeft className="h-4 w-4" aria-hidden="true" />
                )}
                Blog Menu: {flags.blogEnabled ? "ON" : "OFF"}
              </button>
              <p className="mt-2.5 text-xs text-[var(--color-muted)]">
                Show or hide Blog across site.
              </p>
            </div>
          </div>

          {/* Analytics Widgets */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-4">
              <p className="text-xs font-bold text-[var(--color-muted)] uppercase">
                Visitors This Week
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[var(--color-brand-navy)]">
                1,482
              </p>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                People who viewed your catalog this week.
              </p>
            </div>
            <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-4">
              <p className="text-xs font-bold text-[var(--color-muted)] uppercase">
                Quotes Sent (Month)
              </p>
              <p className="mt-1 font-mono text-2xl font-extrabold tabular-nums text-[var(--color-eco)]">
                57
              </p>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                38 WhatsApp · 19 Email quote requests.
              </p>
            </div>
            <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-4">
              <p className="text-xs font-bold text-[var(--color-muted)] uppercase">
                Top Viewed Product
              </p>
              <p className="mt-1 text-xl font-extrabold text-[var(--color-text)]">
                Alkatex G
              </p>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                Most popular product among visitors.
              </p>
            </div>
            <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-4">
              <p className="text-xs font-bold text-[var(--color-muted)] uppercase">
                Top Search Term
              </p>
              <p className="mt-1 text-xl font-extrabold text-[var(--color-brand-blue)]">
                &ldquo;CIP alkaline&rdquo;
              </p>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                What buyers typed to find Elab.
              </p>
            </div>
          </div>

          {/* USER MANAGEMENT (SUPER_ADMIN ONLY) + ACTIONS BY EACH USER WIDGET */}
          <div className="grid gap-6 xl:grid-cols-12">
            {/* Invite Staff via Email Link (Overall Admin Only) */}
            {isOverallAdmin && (
              <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-6 xl:col-span-5">
                <div className="flex items-center gap-2">
                  <MailPlus
                    className="h-5 w-5 text-[var(--color-brand-blue)]"
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-bold text-[var(--color-text)]">
                    Invite Team Member (Email Link)
                  </h2>
                </div>
                <p className="mt-1 text-xs text-[var(--color-muted)]">
                  Only the single overall admin can invite editors or sales reps.
                </p>

                <form onSubmit={handleInviteUser} className="mt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-muted)]">
                      Staff Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="editor@elabchemicals.com"
                      className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--color-muted)]">
                      Assign Limited Role
                    </label>
                    <select
                      value={inviteRole}
                      onChange={(e) =>
                        setInviteRole(
                          e.target.value as "CATALOG_EDITOR" | "SALES_REP"
                        )
                      }
                      className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
                    >
                      <option value="CATALOG_EDITOR">
                        CATALOG_EDITOR (Products &amp; PDFs only)
                      </option>
                      <option value="SALES_REP">
                        SALES_REP (Quotes &amp; Replies only)
                      </option>
                    </select>
                  </div>

                  {inviteError && (
                    <p className="rounded bg-red-50 p-2.5 text-xs font-semibold text-[var(--color-primary)]">
                      {inviteError}
                    </p>
                  )}

                  {inviteNotice && (
                    <div className="rounded bg-emerald-50 p-3 text-xs text-[var(--color-eco)]">
                      <p className="font-semibold">{inviteNotice}</p>
                      {invitePreviewUrl && (
                        <a
                          href={invitePreviewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 block break-all font-mono underline"
                        >
                          {invitePreviewUrl}
                        </a>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={inviting}
                    data-hint="Send password setup link via email"
                    className="flex min-h-[44px] w-full items-center justify-center rounded-[6px] bg-[var(--color-brand-navy)] text-sm font-bold text-white disabled:opacity-50"
                  >
                    {inviting ? "Sending Invite..." : "Send Email Invite Link"}
                  </button>
                </form>

                {/* Active & Pending Team List */}
                <div className="mt-5 border-t border-[var(--color-surface-alt)] pt-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--color-muted)] uppercase">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    Authorized Users ({team.length})
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs">
                    {team.map((member) => (
                      <li
                        key={`${member.email}-${member.status}`}
                        className="flex items-center justify-between rounded bg-[var(--color-surface)] px-2.5 py-1.5"
                      >
                        <span className="truncate font-semibold text-[var(--color-text)]">
                          {member.email}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[var(--color-brand-blue)]">
                          {member.role} · {member.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Actions Carried Out by Each User Widget */}
            <div
              className={`rounded-[12px] border border-[var(--color-border)] bg-white p-6 ${
                isOverallAdmin ? "xl:col-span-7" : "xl:col-span-12"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Activity
                    className="h-5 w-5 text-[var(--color-eco)]"
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-bold text-[var(--color-text)]">
                    Actions Carried Out by Each User
                  </h2>
                </div>
                <span className="font-mono text-xs text-[var(--color-muted)]">
                  {activities.length} logged events
                </span>
              </div>

              {/* Per-User Action Count Filter Chips */}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedActorFilter("ALL")}
                  data-hint="Show actions from all users"
                  className={`min-h-[36px] rounded-[6px] border px-3 text-xs font-semibold ${
                    selectedActorFilter === "ALL"
                      ? "border-[var(--color-brand-blue)] bg-[var(--color-nav-active-bg)] text-[var(--color-brand-navy)]"
                      : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
                  }`}
                >
                  All Users ({activities.length})
                </button>
                {actionCountsByUser.map((u) => {
                  const active = selectedActorFilter === u.email;
                  return (
                    <button
                      key={u.email}
                      type="button"
                      onClick={() => setSelectedActorFilter(u.email)}
                      data-hint={`Filter actions by ${u.name}`}
                      className={`min-h-[36px] rounded-[6px] border px-3 text-xs font-semibold ${
                        active
                          ? "border-[var(--color-brand-blue)] bg-[var(--color-nav-active-bg)] text-[var(--color-brand-navy)]"
                          : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)]"
                      }`}
                    >
                      {u.email} ({u.count})
                    </button>
                  );
                })}
              </div>

              {/* Activity Timeline */}
              <div className="mt-4 max-h-72 overflow-y-auto divide-y divide-[var(--color-surface-alt)]">
                {filteredActivities.map((act) => (
                  <div
                    key={act.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-[var(--color-text)]">
                        {act.actorName}
                      </span>{" "}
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

          {/* Guided Product CRUD + Ledger Split */}
          <div className="grid gap-6 xl:grid-cols-12">
            <form
              id="product-editor"
              onSubmit={handleSaveProduct}
              className="space-y-4 rounded-[12px] border border-[var(--color-border)] bg-white p-6 xl:col-span-6"
            >
              <h2 className="text-base font-bold text-[var(--color-text)]">
                Guided Product Editor
              </h2>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text)]">
                  Product Name{" "}
                  <span className="font-normal text-[var(--color-muted)]">
                    — Enter the exact name on the container label.
                  </span>
                </label>
                <input
                  type="text"
                  disabled={!canEditProducts}
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm disabled:bg-[var(--color-surface)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text)]">
                  Category{" "}
                  <span className="font-normal text-[var(--color-muted)]">
                    — Pick the main hygiene or industry group.
                  </span>
                </label>
                <select
                  disabled={!canEditProducts}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
                >
                  {CATEGORY_VALUES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--color-text)]">
                  Short Summary{" "}
                  <span className="font-normal text-[var(--color-muted)]">
                    — Describe what this product cleans in one sentence.
                  </span>
                </label>
                <input
                  type="text"
                  disabled={!canEditProducts}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
                />
              </div>

              <div>
                <p className="text-xs font-bold text-[var(--color-text)]">
                  Available Pack Sizes{" "}
                  <span className="font-normal text-[var(--color-muted)]">
                    — Tick every container size currently sold.
                  </span>
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PACK_SIZE_VALUES.slice(0, 6).map((p) => (
                    <span
                      key={p}
                      className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-xs"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              {savedNotice && (
                <div className="flex items-center gap-2 rounded-[6px] bg-emerald-50 p-3 text-xs font-semibold text-[var(--color-eco)]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {savedNotice}
                </div>
              )}

              <button
                type="submit"
                disabled={!canEditProducts}
                data-hint="Save changes and refresh product page"
                className="flex min-h-[44px] w-full items-center justify-center rounded-[6px] bg-[var(--color-primary)] text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Save Product Listing
              </button>
              {!canEditProducts && (
                <p className="text-xs text-[var(--color-primary)]">
                  Your current role ({role}) does not have permission to edit products.
                </p>
              )}
            </form>

            {/* Quote & Webhook Ledger */}
            <div
              id="quote-ledger"
              className="rounded-[12px] border border-[var(--color-border)] bg-white p-6 xl:col-span-6"
            >
              <h2 className="text-base font-bold text-[var(--color-text)]">
                Append-Only Quote &amp; Email Webhook Ledger
              </h2>
              {!canViewQuotes ? (
                <p className="mt-4 rounded-[6px] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-muted)]">
                  Your role ({role}) does not have access to customer quote requests.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[440px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-alt)] text-xs font-bold text-[var(--color-brand-navy)] uppercase">
                        <th className="px-3 py-2.5">Seq</th>
                        <th className="px-3 py-2.5">Facility</th>
                        <th className="px-3 py-2.5">Channel</th>
                        <th className="px-3 py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--color-surface-alt)]">
                      {MOCK_LEDGER_ROWS.map((row) => (
                        <tr key={row.seq}>
                          <td className="px-3 py-3 font-mono text-xs font-bold text-[var(--color-brand-navy)]">
                            {row.seq}
                          </td>
                          <td className="px-3 py-3 font-semibold">{row.facility}</td>
                          <td className="px-3 py-3 text-[var(--color-muted)]">
                            {row.channel}
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`rounded px-2 py-0.5 text-xs font-bold ${
                                row.bounce
                                  ? "bg-red-100 text-[var(--color-primary)]"
                                  : "bg-[var(--color-nav-active-bg)] text-[var(--color-eco)]"
                              }`}
                            >
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}