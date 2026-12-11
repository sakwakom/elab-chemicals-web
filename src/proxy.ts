import { NextResponse, type NextRequest } from "next/server";

const MUTATING_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

const globalProxy = globalThis as unknown as {
  __elabRateLimits?: Map<string, number[]>;
};
const rateLimits = (globalProxy.__elabRateLimits ??= new Map<string, number[]>());

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip")?.trim();
  return forwarded || realIp || "unknown";
}

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const cutoff = now - windowMs;
  const timestamps = (rateLimits.get(key) ?? []).filter((t) => t > cutoff);
  if (timestamps.length >= maxRequests) {
    rateLimits.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimits.set(key, timestamps);
  if (rateLimits.size > 5000) {
    rateLimits.clear();
  }
  return true;
}

function isSameOriginMutation(request: NextRequest): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") return false;

  const expectedHost = (
    request.headers.get("x-forwarded-host")?.split(",")[0] ??
    request.headers.get("host") ??
    ""
  )
    .trim()
    .toLowerCase();

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  }

  return secFetchSite === "same-origin" || secFetchSite === "same-site" || !request.cookies.has("elab_admin_session");
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method.toUpperCase();

  // 1. CSRF Origin / Sec-Fetch-Site validation on all mutating /api/admin/* calls
  if (pathname.startsWith("/api/admin") && MUTATING_METHODS.has(method)) {
    if (!isSameOriginMutation(request)) {
      return NextResponse.json(
        { ok: false, error: "Blocked by CSRF origin check." },
        { status: 403 }
      );
    }
  }

  // 2. Sliding-window rate limiting on auth & public submission endpoints
  const ip = getClientIp(request);
  if (pathname === "/api/admin/login" && method === "POST") {
    if (!checkRateLimit(`${ip}|login`, 10, 60_000)) {
      return NextResponse.json(
        { ok: false, error: "Too many sign-in attempts. Please wait 1 minute." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }
  } else if (pathname === "/api/admin/forgot-password" && method === "POST") {
    if (!checkRateLimit(`${ip}|forgot`, 5, 60_000)) {
      return NextResponse.json(
        { ok: false, error: "Too many reset requests. Please wait 1 minute." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }
  } else if (
    (pathname === "/api/rfq" || pathname === "/api/contact") &&
    method === "POST"
  ) {
    if (!checkRateLimit(`${ip}|lead`, 12, 60_000)) {
      return NextResponse.json(
        { ok: false, error: "Too many requests. Please wait a moment and try again." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }
  } else if (pathname === "/api/analytics/pageview" && method === "POST") {
    if (!checkRateLimit(`${ip}|pv`, 60, 60_000)) {
      return NextResponse.json(
        { ok: false, error: "Rate limit exceeded." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};