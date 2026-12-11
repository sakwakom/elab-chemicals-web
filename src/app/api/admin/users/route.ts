import { NextResponse } from "next/server";
import { z } from "zod";
import {
  adminManageStaff,
  listTeamMembers,
  recordUserActivity,
} from "@/features/admin/auth-store";
import { jsonError, withAdminAuth } from "@/features/admin/http";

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
  return withAdminAuth({ superAdminOnly: true }, async (session) => {
    const body: unknown = await request.json();
    const parsed = ManageUserSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, "Invalid request.");
    }

    try {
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
      return jsonError(400, err instanceof Error ? err.message : "Action failed.");
    }
  });
}