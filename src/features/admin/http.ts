import { NextResponse } from "next/server";
import { getAdminSession, type AdminSession } from "./auth-store";
import { hasCapability, type AdminCapability, type RbacActor } from "./rbac";

export function jsonError(status: number, error: string) {
  return NextResponse.json({ ok: false, error }, { status });
}

export function isHttpsRequest(request: Request): boolean {
  if (process.env.SITE_IS_HTTPS === "true") return true;
  if (request.url.startsWith("https://")) return true;
  return request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() === "https";
}

/**
 * Wraps authenticated admin handlers in a unified try/catch so `getAdminSession()`
 * or cookie-scope errors ALWAYS return JSON (never Next.js HTML 500 pages).
 */
export async function withAdminAuth(
  opts: {
    superAdminOnly?: boolean;
    capability?: AdminCapability;
    allow?: (actor: RbacActor) => boolean;
  },
  handler: (session: AdminSession) => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    const session = await getAdminSession();
    if (!session) {
      return jsonError(401, "Unauthorized. Please sign in again.");
    }

    const actor: RbacActor = {
      role: session.role,
      status: "ACTIVE",
      permissions: session.permissions,
    };

    if (opts.superAdminOnly && session.role !== "super_admin") {
      return jsonError(403, "Forbidden: Super Admin access required.");
    }
    if (opts.capability && !hasCapability(actor, opts.capability)) {
      return jsonError(403, "Forbidden: insufficient permissions.");
    }
    if (opts.allow && !opts.allow(actor)) {
      return jsonError(403, "Forbidden.");
    }

    return await handler(session);
  } catch (err) {
    console.error("[elab-admin-route-error]", err);
    const message =
      err instanceof Error && err.message
        ? err.message
        : "Server authentication or processing error.";
    return jsonError(500, message);
  }
}