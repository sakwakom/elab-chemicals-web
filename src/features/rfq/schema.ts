import { z } from "zod";
import { PACK_SIZE_VALUES } from "@/features/catalog/schema";

export const QuoteLineItemSchema = z.object({
  slug: z.string().min(1),
  code: z.string().min(1),
  canonicalName: z.string().min(1),
  packSize: z.enum(PACK_SIZE_VALUES),
  quantity: z.number().int().min(1).max(9999),
});

export const RfqSubmissionSchema = z
  .object({
    companyName: z.string().trim().min(2, "Please enter your company or facility name."),
    contactName: z.string().trim().min(2, "Please enter a contact person name."),
    phone: z.string().trim(),
    email: z.string().trim(),
    region: z.string().trim().optional(),
    requestCallback: z.boolean(),
    channel: z.enum(["whatsapp", "email"]),
    items: z
      .array(QuoteLineItemSchema)
      .min(
        1,
        "Your quote basket is empty. Choose a pack size (such as 5Ltrs or 20Ltrs) on any product to add it."
      ),
  })
  .superRefine((data, ctx) => {
    const hasValidPhone = data.phone.replace(/\D/g, "").length >= 9;
    const hasValidEmail = z.string().email().safeParse(data.email).success;

    if (!hasValidPhone && !hasValidEmail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["phone"],
        message:
          "Please enter a valid email address or phone number (e.g., +254 705 789 408) so our team can send your quote.",
      });
    }
    if (data.email && !hasValidEmail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["email"],
        message:
          "Please enter a valid email address or phone number (e.g., +254 705 789 408) so our team can send your quote.",
      });
    }
  });

export type QuoteLineItem = z.infer<typeof QuoteLineItemSchema>;
export type RfqSubmission = z.infer<typeof RfqSubmissionSchema>;

export function buildWhatsAppQuoteUrl(
  rfqRef: string,
  submission: RfqSubmission,
  whatsappNumber = "254705789408"
): string {
  const digits = whatsappNumber.replace(/\D/g, "") || "254705789408";
  const lines = [
    `*ELAB CHEMICALS QUOTE REQUEST (${rfqRef})*`,
    `Facility: ${submission.companyName}`,
    `Contact: ${submission.contactName}`,
    submission.phone ? `Phone: ${submission.phone}` : "",
    submission.email ? `Email: ${submission.email}` : "",
    submission.region ? `Region: ${submission.region}` : "",
    submission.requestCallback ? "Callback Requested: YES" : "",
    "",
    "*Requested Products:*",
    ...submission.items.map(
      (item, i) =>
        `${i + 1}. ${item.canonicalName} (${item.code}) — ${item.packSize} × ${item.quantity}`
    ),
  ].filter(Boolean);

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join("\n"))}`;
}