import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createInvite,
  getAdminSession,
  recordUserActivity,
} from "@/features/admin/auth-store";
import { DEFAULT_STAFF_PERMISSIONS } from "@/features/admin/rbac";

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
  const session = await getAdminSession();
  if (!session || session.role !== "super_admin") {
    return NextResponse.json(
      { ok: false, error: "Only the overall super admin can invite staff." },
      { status: 403 }
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = InviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid invite." },
        { status: 400 }
      );
    }

    const { rawToken, invite } = createInvite({
      email: parsed.data.email,
      permissions: parsed.data.permissions,
      invitedBy: session.email,
    });

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const inviteUrl = `${baseUrl}/admin/accept-invite?token=${rawToken}`;

    let emailSent = false;
    if (process.env.RESEND_API_KEY) {
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL ?? "admin@elabchemicals.com",
          to: [invite.email],
          subject: "Elab Chemicals Staff Invitation",
          html: `<p>You have been invited as a Staff member on Elab Chemicals Admin.</p><p><a href="${inviteUrl}">Accept Invite, Set Bio &amp; Password</a> (expires in 24h).</p>`,
        }),
      });
      emailSent = emailRes.ok;
    }

    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: "super_admin",
      action: "INVITED_STAFF",
      target: invite.email,
    });

    return NextResponse.json({
      ok: true,
      emailSent,
      inviteUrl: process.env.NODE_ENV !== "production" ? inviteUrl : undefined,
      message: emailSent
        ? `Invite link emailed to ${invite.email}.`
        : `Invite created for ${invite.email}. Share the one-time setup link below.`,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Invite failed." },
      { status: 400 }
    );
  }
}