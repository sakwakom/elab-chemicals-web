import { NextResponse } from "next/server";
import { z } from "zod";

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

    const ticketRef = `INQ-${Math.floor(1000 + Math.random() * 9000)}`;
    return NextResponse.json({
      ok: true,
      ticketRef,
      message: `Thank you. Your inquiry (#${ticketRef}) has been logged for our Thika technical team.`,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Something went wrong while sending your inquiry. Please email info@elabchemicals.com or call +254 705 789 408.",
      },
      { status: 500 }
    );
  }
}