import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createPasswordResetToken,
  recordUserActivity,
} from "@/features/admin/auth-store";

const ForgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid work email address."),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = ForgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Enter a valid email address.",
        },
        { status: 400 }
      );
    }

    const created = createPasswordResetToken(parsed.data.email);
    let emailSent = false;
    let devResetUrl: string | undefined;

    if (created) {
      const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
      const resetUrl = `${baseUrl}/admin/reset-password?token=${created.rawToken}`;

      if (process.env.RESEND_API_KEY) {
        const emailRes = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL ?? "admin@elabchemicals.com",
            to: [created.email],
            subject: "Reset Your Elab Chemicals Admin Password",
            html: `<p>Hello ${created.name},</p><p>We received a request to reset your Elab Chemicals Admin password. Click below to set a new password (expires in 1 hour):</p><p><a href="${resetUrl}">Reset Admin Password</a></p><p>If you did not request this, you can safely ignore this email.</p>`,
          }),
        });
        emailSent = emailRes.ok;
      }

      if (process.env.NODE_ENV !== "production") {
        devResetUrl = resetUrl;
      }

      recordUserActivity({
        actorEmail: created.email,
        actorName: created.name,
        actorRole: created.role,
        action: "REQUESTED_PASSWORD_RESET",
        target: created.email,
      });
    }

    return NextResponse.json({
      ok: true,
      emailSent,
      resetUrl: devResetUrl,
      message:
        "If an active account exists for that email, a password reset link has been sent (valid for 1 hour).",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to process password reset request." },
      { status: 500 }
    );
  }
}