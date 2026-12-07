import { NextResponse } from "next/server";
import { z } from "zod";
import { acceptInviteToken } from "@/features/admin/auth-store";

const AcceptSchema = z.object({
  token: z.string().min(16),
  fullName: z.string().trim().min(2, "Enter your full name."),
  bio: z.string().trim().max(300).default(""),
  password: z.string().min(10, "Password must be at least 10 characters."),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = AcceptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." },
        { status: 400 }
      );
    }

    const user = acceptInviteToken({
      rawToken: parsed.data.token,
      fullName: parsed.data.fullName,
      bio: parsed.data.bio,
      password: parsed.data.password,
    });

    return NextResponse.json({ ok: true, email: user.email });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Invalid invite link." },
      { status: 400 }
    );
  }
}