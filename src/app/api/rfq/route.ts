import { NextResponse } from "next/server";
import { addIncomingQuote, getSiteConfig } from "@/features/admin/auth-store";
import { signWebhookPayload } from "@/features/admin/webhooks";
import { RfqSubmissionSchema } from "@/features/rfq/schema";

export async function POST(request: Request) {
  const siteConfig = getSiteConfig();

  try {
    const body: unknown = await request.json();
    const parsed = RfqSubmissionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Please check your quote details and try again.",
        },
        { status: 400 }
      );
    }

    const rfqRef = `RFQ-${Math.floor(1000 + Math.random() * 9000)}`;
    addIncomingQuote({
      rfqRef,
      companyName: parsed.data.companyName,
      contactName: parsed.data.contactName,
      phone: parsed.data.phone,
      email: parsed.data.email,
      region: parsed.data.region,
      channel: parsed.data.channel,
      requestCallback: parsed.data.requestCallback,
      items: parsed.data.items,
    });
    const webhookUrl = process.env.CRM_WEBHOOK_URL;

    if (webhookUrl) {
      const eventPayload = JSON.stringify({
        event: "rfq.created",
        rfqRef,
        destinationEmail: siteConfig.primaryEmail,
        destinationWhatsapp: siteConfig.whatsappNumber,
        data: parsed.data,
      });
      const signature = signWebhookPayload(
        eventPayload,
        process.env.WEBHOOK_SECRET ?? "dev-secret"
      );

      fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Elab-Signature": signature,
        },
        body: eventPayload,
        signal: AbortSignal.timeout(4000),
      }).catch(() => {
        // Non-blocking fallback: RFQ remains saved locally/DB
      });
    }

    const emailDelivered =
      parsed.data.channel === "whatsapp" ? true : Boolean(process.env.RESEND_API_KEY);

    return NextResponse.json({
      ok: true,
      rfqRef,
      emailDelivered,
      message: emailDelivered
        ? `Quote request ${rfqRef} received. Our Thika sales team (${siteConfig.primaryEmail}) will respond shortly.`
        : `We saved your quote request (#${rfqRef}), but automatic email delivery is delayed. Send it immediately via WhatsApp below or call ${siteConfig.primaryPhone}.`,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: `Something went wrong on our end while saving your quote. Please reach Elab Chemicals directly at ${siteConfig.primaryEmail}.`,
      },
      { status: 500 }
    );
  }
}