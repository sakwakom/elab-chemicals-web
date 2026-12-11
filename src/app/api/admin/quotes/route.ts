import { NextResponse } from "next/server";
import { z } from "zod";
import {
  listQuotesForSession,
  recordUserActivity,
  updateQuoteStatus,
} from "@/features/admin/auth-store";
import { jsonError, withAdminAuth } from "@/features/admin/http";

const UpdateQuoteSchema = z.object({
  rfqRef: z.string().min(1),
  status: z.enum(["pending", "handled"]),
  notes: z.string().optional(),
});

export async function GET() {
  return withAdminAuth({ capability: "quotes:view" }, async (session) => {
    return NextResponse.json({ ok: true, quotes: listQuotesForSession(session) });
  });
}

export async function PATCH(request: Request) {
  return withAdminAuth({ capability: "quotes:handle" }, async (session) => {
    const body: unknown = await request.json();
    const parsed = UpdateQuoteSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, "Invalid quote update.");
    }

    try {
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
      return jsonError(400, err instanceof Error ? err.message : "Failed.");
    }
  });
}