import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createInvite,
  getAdminSession,
  recordUserActivity,
} from "@/features/admin/auth-store";

const InviteSchema = z.object({
  email: z.string().trim().email("Enter a valid staff email address."),
  role: z.enum(["CATALOG_EDITOR", "SALES_REP"]),
});

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { ok: false, error: "Only the overall admin can invite new users." },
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
      role: parsed.data.role,
      invitedBy: session.email,
    });

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const inviteUrl = `${baseUrl}/admin/accept-invite?token=${rawToken}`;

    // Send email via Resend when RESEND_API_KEY is configured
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
          subject: "You have been invited to Elab Chemicals Admin",
          html: `<p>You were invited as <strong>${invite.role}</strong>.</p><p><a href="${inviteUrl}">Accept Invite &amp; Set Password</a> (expires in 24 hours).</p>`,
        }),
      });
      emailSent = emailRes.ok;
    }

    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: session.role,
      action: "INVITED_USER",
      target: `${invite.email} (${invite.role})`,
    });

    return NextResponse.json({
      ok: true,
      emailSent,
      inviteUrl: process.env.NODE_ENV !== "production" ? inviteUrl : undefined,
      message: emailSent
        ? `Invite link emailed to ${invite.email}.`
        : `Invite created for ${invite.email}. Share the one-time setup link below (Resend key not set in dev).`,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Invite failed." },
      { status: 400 }
    );
  }
}