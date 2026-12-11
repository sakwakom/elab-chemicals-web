import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyWebhookSignature } from "@/features/admin/webhooks";

const EmailWebhookSchema = z.object({
  eventId: z.string().min(1),
  rfqRef: z.string().min(1),
  status: z.enum(["delivered", "bounced", "complained"]),
});

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-elab-signature") ?? "";
  const secret = process.env.WEBHOOK_SECRET?.trim();

  if (!secret) {
    return NextResponse.json(
      { ok: false, error: "Webhook verification is not configured." },
      { status: 503 }
    );
  }

  if (!signature || !verifyWebhookSignature(rawBody, signature, secret)) {
    return NextResponse.json({ ok: false, error: "Invalid signature" }, { status: 401 });
  }

  try {
    const parsed = EmailWebhookSchema.safeParse(JSON.parse(rawBody));
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Invalid payload" }, { status: 400 });
    }

    const flagForPhoneCall = parsed.data.status !== "delivered";
    return NextResponse.json({
      ok: true,
      rfqRef: parsed.data.rfqRef,
      status: parsed.data.status,
      flagForPhoneCall,
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed JSON" }, { status: 400 });
  }
}