import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createInvite,
  recordUserActivity,
} from "@/features/admin/auth-store";
import { jsonError, withAdminAuth } from "@/features/admin/http";
import { DEFAULT_STAFF_PERMISSIONS } from "@/features/admin/rbac";
import { sendTransactionalEmail } from "@/features/notifications/email";

const PermissionsSchema = z.object({
  canEditCatalog: z.boolean(),
  canHandleQuotes: z.boolean(),
  salesQuoteScope: z.enum(["all", "assigned_only"]),
  isArticleWriter: z.boolean(),
  writerPublishMode: z.enum(["requires_approval", "direct_publish"]),
});

const InviteSchema = z.object({
  email: z.string().trim().email("Enter a valid staff email address."),
  permissions: PermissionsSchema.default(DEFAULT_STAFF_PERMISSIONS),
});

export async function POST(request: Request) {
  return withAdminAuth({ superAdminOnly: true }, async (session) => {
    const body: unknown = await request.json();
    const parsed = InviteSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid invite.");
    }

    try {
      const { rawToken, invite } = createInvite({
        email: parsed.data.email,
        permissions: parsed.data.permissions,
        invitedBy: session.email,
      });

      const baseUrl = (
        process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
      ).replace(/\/+$/, "");
      const inviteUrl = `${baseUrl}/admin/accept-invite?token=${rawToken}`;

      const emailRes = await sendTransactionalEmail({
        to: [invite.email],
        subject: "Elab Chemicals Staff Invitation",
        html: `<p>You have been invited as a Staff member on Elab Chemicals Admin.</p><p><a href="${inviteUrl}">Accept Invite, Set Bio &amp; Password</a> (expires in 24h).</p>`,
      });

      recordUserActivity({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: "super_admin",
        action: "INVITED_STAFF",
        target: invite.email,
      });

      return NextResponse.json({
        ok: true,
        emailSent: emailRes.ok,
        inviteUrl: process.env.NODE_ENV === "development" ? inviteUrl : undefined,
        message: emailRes.ok
          ? `Invite link emailed to ${invite.email}.`
          : `Invite created for ${invite.email}. Check server configuration or share the setup link in dev.`,
      });
    } catch (err) {
      return jsonError(400, err instanceof Error ? err.message : "Invite failed.");
    }
  });
}