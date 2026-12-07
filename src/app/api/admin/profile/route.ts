import { NextResponse } from "next/server";
import { z } from "zod";
import {
  SESSION_COOKIE,
  getAdminSession,
  recordUserActivity,
  signSession,
  updateOwnProfile,
} from "@/features/admin/auth-store";

const ProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your name."),
  bio: z.string().trim().max(300),
  newPassword: z.string().optional(),
});

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = ProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid profile." },
        { status: 400 }
      );
    }

    if (parsed.data.newPassword && parsed.data.newPassword.length < 10) {
      return NextResponse.json(
        { ok: false, error: "New password must be at least 10 characters." },
        { status: 400 }
      );
    }

    updateOwnProfile({
      email: session.email,
      role: session.role,
      fullName: parsed.data.fullName,
      bio: parsed.data.bio,
      newPassword: parsed.data.newPassword || undefined,
    });

    recordUserActivity({
      actorEmail: session.email,
      actorName: parsed.data.fullName,
      actorRole: session.role,
      action: parsed.data.newPassword ? "UPDATED_PROFILE_AND_PASSWORD" : "UPDATED_PROFILE",
      target: session.email,
    });

    const refreshed = {
      ...session,
      name: parsed.data.fullName,
      bio: parsed.data.bio,
    };

    const res = NextResponse.json({ ok: true, profile: refreshed });
    res.cookies.set(SESSION_COOKIE, signSession(refreshed), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed." },
      { status: 400 }
    );
  }
}