import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getAdminSession,
  getServerNowMs,
  getSiteTrafficMetrics,
  recordSitePageview,
  recordSiteSearch,
} from "@/features/admin/auth-store";

const TelemetrySchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("pageview"),
    path: z.string().trim().min(1).max(160),
  }),
  z.object({
    type: z.literal("search"),
    query: z.string().trim().min(1).max(80),
    resultsCount: z.number().int().min(0).max(5000),
  }),
]);

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }
  return NextResponse.json({
    ok: true,
    metrics: getSiteTrafficMetrics(getServerNowMs()),
  });
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = TelemetrySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    if (parsed.data.type === "pageview") {
      if (parsed.data.path.startsWith("/admin")) {
        return NextResponse.json({ ok: true });
      }
      const ua = request.headers.get("user-agent") ?? "unknown";
      const ip = request.headers.get("x-forwarded-for") ?? "local";
      const dayKey = new Date().toISOString().slice(0, 10);
      const sessionHash = createHash("sha256")
        .update(`${dayKey}|${ip}|${ua}`)
        .digest("hex")
        .slice(0, 16);

      recordSitePageview(parsed.data.path, sessionHash);
    } else {
      recordSiteSearch(parsed.data.query, parsed.data.resultsCount);
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
