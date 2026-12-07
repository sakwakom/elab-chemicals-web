import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { recordArticleView } from "@/features/admin/auth-store";

const ViewSchema = z.object({ articleId: z.string().min(1) });

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = ViewSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

    const ua = request.headers.get("user-agent") ?? "unknown";
    const fwd = request.headers.get("x-forwarded-for") ?? "local";
    const sessionHash = createHash("sha256").update(`${fwd}:${ua}`).digest("hex");

    recordArticleView(parsed.data.articleId, sessionHash);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}