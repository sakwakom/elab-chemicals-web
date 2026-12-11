import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createPasswordResetToken,
  recordUserActivity,
} from "@/features/admin/auth-store";
import { sendTransactionalEmail } from "@/features/notifications/email";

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

    if (created) {
      const baseUrl = (
        process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
      ).replace(/\/+$/, "");
      const resetUrl = `${baseUrl}/admin/reset-password?token=${created.rawToken}`;

      const emailRes = await sendTransactionalEmail({
        to: [created.email],
        subject: "Reset Your Elab Chemicals Admin Password",
        html: `<p>Hello ${created.name},</p><p>We received a request to reset your Elab Chemicals Admin password. Click below to set a new password (expires in 1 hour):</p><p><a href="${resetUrl}">Reset Admin Password</a></p><p>If you did not request this, you can safely ignore this email.</p>`,
      });

      if (!emailRes.ok && process.env.NODE_ENV === "development") {
        console.info(`[elab-dev-reset-link] ${created.email}: ${resetUrl}`);
      }

      recordUserActivity({
        actorEmail: created.email,
        actorName: created.name,
        actorRole: created.role,
        action: "REQUESTED_PASSWORD_RESET",
        target: created.email,
      });
    }

    // Constant generic response prevents account enumeration and token leakage
    return NextResponse.json({
      ok: true,
      message:
        "If an active account exists for that email, a password reset link has been sent (valid for 1 hour).",
    });
  } catch (err) {
    console.error("[elab-forgot-password-error]", err);
    return NextResponse.json(
      { ok: false, error: "Unable to process password reset request." },
      { status: 500 }
    );
  }
}