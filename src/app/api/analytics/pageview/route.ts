import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getServerNowMs,
  getSiteTrafficMetrics,
  recordSitePageview,
  recordSiteSearch,
} from "@/features/admin/auth-store";
import { jsonError, withAdminAuth } from "@/features/admin/http";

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
  return withAdminAuth({}, async () => {
    return NextResponse.json({
      ok: true,
      metrics: getSiteTrafficMetrics(getServerNowMs()),
    });
  });
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = TelemetrySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid telemetry payload.");
    }

    if (parsed.data.type === "pageview") {
      if (parsed.data.path.startsWith("/admin")) {
        return NextResponse.json({ ok: true });
      }
      const ua = request.headers.get("user-agent") ?? "unknown";
      const ip =
        request.headers.get("x-real-ip")?.trim() ||
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        "local";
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
    return jsonError(500, "Unable to record telemetry.");
  }
}