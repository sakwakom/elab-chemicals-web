export interface SendEmailInput {
  to: string[];
  subject: string;
  html: string;
  replyTo?: string;
}

export interface SendEmailResult {
  ok: boolean;
  error?: string;
}

export async function sendTransactionalEmail(
  input: SendEmailInput
): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY is not configured." };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL ?? "Elab Chemicals <admin@elabchemicals.com>",
        to: input.to,
        reply_to: input.replyTo,
        subject: input.subject,
        html: input.html,
      }),
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("[elab-email-error]", res.status, detail);
      return { ok: false, error: `Email provider returned ${res.status}.` };
    }

    return { ok: true };
  } catch (err) {
    console.error("[elab-email-exception]", err);
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Email request failed.",
    };
  }
}