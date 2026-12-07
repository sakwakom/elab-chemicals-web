import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import {
  getAdminSession,
  getServerNowMs,
  getSiteConfig,
  listAdminProducts,
  listAllArticles,
  listArticleViews,
  listQuotesForSession,
  listTeamMembers,
  listUserActivities,
} from "@/features/admin/auth-store";
import { hasCapability, type RbacActor } from "@/features/admin/rbac";

async function AdminGate() {
  await connection();

  const session = await getAdminSession();
  if (!session) {
    return <AdminLoginForm />;
  }

  const cookieStore = await cookies();
  const blogEnabled = cookieStore.get("elab_blog_enabled")?.value !== "false";

  const actor: RbacActor = {
    role: session.role,
    status: "ACTIVE",
    permissions: session.permissions,
  };

  const canSeeProducts =
    session.role === "super_admin" ||
    hasCapability(actor, "catalog:write") ||
    hasCapability(actor, "articles:write");

  const allArticles = listAllArticles();
  const visibleArticles =
    session.role === "super_admin" || hasCapability(actor, "articles:write")
      ? allArticles
      : allArticles.filter((a) => a.status === "published");

  return (
    <AdminDashboardClient
      session={session}
      initialBlogEnabled={blogEnabled}
      initialActivities={listUserActivities()}
      initialTeam={session.role === "super_admin" ? listTeamMembers() : []}
      initialProducts={canSeeProducts ? listAdminProducts() : []}
      initialQuotes={listQuotesForSession(session)}
      initialArticles={visibleArticles}
      initialViews={listArticleViews()}
      initialSiteConfig={getSiteConfig()}
      initialNowMs={getServerNowMs()}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-360 px-6 py-12 text-sm text-(--color-muted)">
          Checking admin authorization...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}