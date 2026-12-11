import { NextResponse } from "next/server";
import { z } from "zod";
import {
  SESSION_COOKIE,
  recordUserActivity,
  signSession,
  updateOwnProfile,
} from "@/features/admin/auth-store";
import { isHttpsRequest, jsonError, withAdminAuth } from "@/features/admin/http";

const ProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your name."),
  bio: z.string().trim().max(300),
  newPassword: z.string().optional(),
});

export async function PATCH(request: Request) {
  return withAdminAuth({}, async (session) => {
    const body: unknown = await request.json();
    const parsed = ProfileSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid profile.");
    }

    if (parsed.data.newPassword && parsed.data.newPassword.length < 10) {
      return jsonError(400, "New password must be at least 10 characters.");
    }

    try {
      const nextTokenVersion = updateOwnProfile({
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
        tokenVersion: nextTokenVersion,
      };

      const res = NextResponse.json({ ok: true, profile: refreshed });
      res.cookies.set(SESSION_COOKIE, signSession(refreshed), {
        httpOnly: true,
        sameSite: "lax",
        secure: isHttpsRequest(request),
        path: "/",
        maxAge: 60 * 60 * 8,
      });
      return res;
    } catch (err) {
      return jsonError(400, err instanceof Error ? err.message : "Failed.");
    }
  });
}