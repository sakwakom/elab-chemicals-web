import { NextResponse } from "next/server";
import { z } from "zod";
import {
  addIncomingQuote,
  generateTrackingRef,
  getSiteConfig,
} from "@/features/admin/auth-store";
import { signWebhookPayload } from "@/features/admin/webhooks";
import { sendTransactionalEmail } from "@/features/notifications/email";

const ContactSchema = z
  .object({
    topic: z.string().min(1),
    companyName: z.string().trim().min(2, "Please enter your company or facility name."),
    contactName: z.string().trim().min(2, "Please enter your name."),
    phone: z.string().trim(),
    email: z.string().trim(),
    productSlug: z.string().optional(),
    message: z.string().trim().min(5, "Please describe your requirement briefly."),
  })
  .superRefine((data, ctx) => {
    const hasPhone = data.phone.replace(/\D/g, "").length >= 9;
    const hasEmail = z.string().email().safeParse(data.email).success;
    if (!hasPhone && !hasEmail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["phone"],
        message:
          "Please enter a valid email address or phone number (e.g., +254 705 789 408) so our team can respond.",
      });
    }
  });

export async function POST(request: Request) {
  const siteConfig = getSiteConfig();

  try {
    const body: unknown = await request.json();
    const parsed = ContactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ??
            "Please check your contact form details.",
        },
        { status: 400 }
      );
    }

    const ticketRef = generateTrackingRef("INQ");

    // Persist general/technical inquiry into Quotes & Inquiries inbox
    addIncomingQuote({
      rfqRef: ticketRef,
      companyName: `${parsed.data.companyName} [${parsed.data.topic}]`,
      contactName: parsed.data.contactName,
      phone: parsed.data.phone,
      email: parsed.data.email,
      region: parsed.data.message.slice(0, 200),
      channel: "email",
      requestCallback: true,
      items: [
        {
          slug: parsed.data.productSlug || "general-inquiry",
          code: "INQ",
          canonicalName: parsed.data.topic,
          packSize: "Custom Dosage Program",
          quantity: 1,
        },
      ],
    });

    const webhookUrl = process.env.CRM_WEBHOOK_URL;
    const webhookSecret = process.env.WEBHOOK_SECRET?.trim();
    if (webhookUrl && webhookSecret) {
      const eventPayload = JSON.stringify({
        event: "contact.created",
        ticketRef,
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
        console.error("[elab-contact-webhook-error]", ticketRef, err);
      });
    }

    await sendTransactionalEmail({
      to: [siteConfig.primaryEmail],
      replyTo: parsed.data.email || undefined,
      subject: `Website Inquiry ${ticketRef}: ${parsed.data.topic} (${parsed.data.companyName})`,
      html: `<h2>Technical / Quote Inquiry ${ticketRef}</h2>
        <p><strong>Topic:</strong> ${parsed.data.topic}</p>
        <p><strong>Company:</strong> ${parsed.data.companyName}</p>
        <p><strong>Contact:</strong> ${parsed.data.contactName} (${parsed.data.phone || "No phone"} / ${parsed.data.email || "No email"})</p>
        ${parsed.data.productSlug ? `<p><strong>Product:</strong> ${parsed.data.productSlug}</p>` : ""}
        <p><strong>Details:</strong><br/>${parsed.data.message}</p>`,
    });

    return NextResponse.json({
      ok: true,
      ticketRef,
      message: `Thank you. Your inquiry (#${ticketRef}) has been logged for our Thika technical team.`,
    });
  } catch (err) {
    console.error("[elab-contact-error]", err);
    return NextResponse.json(
      {
        ok: false,
        error: `Something went wrong while sending your inquiry. Please email ${siteConfig.primaryEmail} or call ${siteConfig.primaryPhone}.`,
      },
      { status: 500 }
    );
  }
}