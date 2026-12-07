import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getAdminSession,
  listQuotesForSession,
  recordUserActivity,
  updateQuoteStatus,
} from "@/features/admin/auth-store";
import { hasCapability } from "@/features/admin/rbac";

const UpdateQuoteSchema = z.object({
  rfqRef: z.string().min(1),
  status: z.enum(["pending", "handled"]),
  notes: z.string().optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session || !hasCapability(session, "quotes:view")) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }
  return NextResponse.json({ ok: true, quotes: listQuotesForSession(session) });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session || !hasCapability(session, "quotes:handle")) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = UpdateQuoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Invalid quote update." }, { status: 400 });
    }

    const updated = updateQuoteStatus({
      rfqRef: parsed.data.rfqRef,
      status: parsed.data.status,
      notes: parsed.data.notes,
      actor: session,
    });

    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: session.role,
      action: parsed.data.status === "handled" ? "HANDLED_QUOTE" : "REOPENED_QUOTE",
      target: updated.rfqRef,
    });

    return NextResponse.json({
      ok: true,
      quote: updated,
      quotes: listQuotesForSession(session),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed." },
      { status: 400 }
    );
  }
}