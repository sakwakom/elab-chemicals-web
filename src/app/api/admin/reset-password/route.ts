import { NextResponse } from "next/server";
import { z } from "zod";
import { resetPasswordWithToken } from "@/features/admin/auth-store";

const ResetPasswordSchema = z.object({
  token: z.string().min(16, "Invalid reset token."),
  password: z.string().min(10, "Password must be at least 10 characters."),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = ResetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Invalid password reset input.",
        },
        { status: 400 }
      );
    }

    const result = resetPasswordWithToken({
      rawToken: parsed.data.token,
      newPassword: parsed.data.password,
    });

    return NextResponse.json({ ok: true, email: result.email });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "This password reset link is invalid or has expired.",
      },
      { status: 400 }
    );
  }
}