import { NextResponse } from "next/server";
import { z } from "zod";
import {
  SESSION_COOKIE,
  authenticateUser,
  recordUserActivity,
  signSession,
} from "@/features/admin/auth-store";
import { isHttpsRequest } from "@/features/admin/http";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Enter a valid email and password." },
        { status: 400 }
      );
    }

    const session = authenticateUser(parsed.data.email, parsed.data.password);
    if (!session) {
      return NextResponse.json(
        { ok: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: session.role,
      action: "SIGNED_IN",
      target: "Elab Admin Console",
    });

    const response = NextResponse.json({ ok: true, role: session.role });
    response.cookies.set(SESSION_COOKIE, signSession(session), {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsRequest(request),
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return response;
  } catch (err) {
    console.error("[elab-login-error]", err);
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Sign-in failed.",
      },
      { status: 500 }
    );
  }
}