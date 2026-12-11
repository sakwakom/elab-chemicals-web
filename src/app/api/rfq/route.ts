import { NextResponse } from "next/server";
import {
  addIncomingQuote,
  generateTrackingRef,
  getSiteConfig,
} from "@/features/admin/auth-store";
import { signWebhookPayload } from "@/features/admin/webhooks";
import { sendTransactionalEmail } from "@/features/notifications/email";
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

    const rfqRef = generateTrackingRef("RFQ");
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
    const webhookSecret = process.env.WEBHOOK_SECRET?.trim();
    if (webhookUrl && webhookSecret) {
      const eventPayload = JSON.stringify({
        event: "rfq.created",
        rfqRef,
        destinationEmail: siteConfig.primaryEmail,
        destinationWhatsapp: siteConfig.whatsappNumber,
        data: parsed.data,
      });
      const signature = signWebhookPayload(eventPayload, webhookSecret);

      fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Elab-Signature": signature,
        },
        body: eventPayload,
        signal: AbortSignal.timeout(4000),
      }).catch((err) => {
        console.error("[elab-rfq-webhook-error]", rfqRef, err);
      });
    }

    let emailDelivered = false;
    if (parsed.data.channel === "email") {
      const itemsHtml = parsed.data.items
        .map(
          (i) =>
            `<li>${i.canonicalName} (${i.code}) — <strong>${i.packSize}</strong> × ${i.quantity}</li>`
        )
        .join("");
      const emailRes = await sendTransactionalEmail({
        to: [siteConfig.primaryEmail],
        replyTo: parsed.data.email || undefined,
        subject: `New Quote Request ${rfqRef} — ${parsed.data.companyName}`,
        html: `<h2>Quote Request ${rfqRef}</h2>
          <p><strong>Facility:</strong> ${parsed.data.companyName}</p>
          <p><strong>Contact:</strong> ${parsed.data.contactName} (${parsed.data.phone || "No phone"} / ${parsed.data.email || "No email"})</p>
          ${parsed.data.region ? `<p><strong>Region:</strong> ${parsed.data.region}</p>` : ""}
          ${parsed.data.requestCallback ? "<p><strong>Callback Requested:</strong> YES</p>" : ""}
          <ul>${itemsHtml}</ul>`,
      });
      emailDelivered = emailRes.ok;
    }

    const message =
      parsed.data.channel === "whatsapp"
        ? `Quote request ${rfqRef} saved. Continue in WhatsApp below.`
        : emailDelivered
        ? `Quote request ${rfqRef} sent to ${siteConfig.primaryEmail}. Our Thika sales team will respond shortly.`
        : `We saved your quote request (#${rfqRef}), but automatic email delivery is delayed. Send it immediately via WhatsApp below or call ${siteConfig.primaryPhone}.`;

    return NextResponse.json({
      ok: true,
      rfqRef,
      emailDelivered,
      message,
    });
  } catch (err) {
    console.error("[elab-rfq-error]", err);
    return NextResponse.json(
      {
        ok: false,
        error: `Something went wrong on our end while saving your quote. Please reach Elab Chemicals directly at ${siteConfig.primaryEmail}.`,
      },
      { status: 500 }
    );
  }
}