import { NextResponse } from "next/server";
import { z } from "zod";
import {
  adminManageStaff,
  getAdminSession,
  listTeamMembers,
  recordUserActivity,
} from "@/features/admin/auth-store";

const ManageUserSchema = z.object({
  targetEmail: z.string().email(),
  action: z.enum(["update_permissions", "reset_password", "archive", "unarchive", "delete"]),
  permissions: z
    .object({
      canEditCatalog: z.boolean(),
      canHandleQuotes: z.boolean(),
      salesQuoteScope: z.enum(["all", "assigned_only"]),
      isArticleWriter: z.boolean(),
      writerPublishMode: z.enum(["requires_approval", "direct_publish"]),
    })
    .optional(),
  tempPassword: z.string().optional(),
});

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session || session.role !== "super_admin") {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = ManageUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
    }

    adminManageStaff(parsed.data);
    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: "super_admin",
      action: `USER_${parsed.data.action.toUpperCase()}`,
      target: parsed.data.targetEmail,
    });

    return NextResponse.json({ ok: true, team: listTeamMembers() });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Action failed." },
      { status: 400 }
    );
  }
}