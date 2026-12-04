import { Suspense } from "react";
import { cookies } from "next/headers";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import {
  getAdminSession,
  listTeamMembers,
  listUserActivities,
} from "@/features/admin/auth-store";

async function AdminGate() {
  const session = await getAdminSession();
  if (!session) {
    return <AdminLoginForm />;
  }

  const cookieStore = await cookies();
  const blogEnabled = cookieStore.get("elab_blog_enabled")?.value !== "false";

  return (
    <AdminDashboardClient
      session={session}
      initialBlogEnabled={blogEnabled}
      initialActivities={listUserActivities()}
      initialTeam={listTeamMembers()}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-6 py-12 text-sm text-[var(--color-muted)]">
          Checking admin authorization...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}