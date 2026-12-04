"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

const TOPIC_MAP: Record<string, string> = {
  quote: "Custom Product Quote",
  audit: "Free Site Hygiene Audit",
  "water-audit": "Boiler & Cooling Water Assessment",
  sds: "Safety Data Sheet (SDS) Request",
  custom: "Custom Formulation Inquiry",
};

export function ContactFormClient() {
  const searchParams = useSearchParams();
  const topicParam = searchParams.get("topic") ?? "quote";
  const productParam = searchParams.get("product") ?? "";

  const [topic, setTopic] = useState(TOPIC_MAP[topicParam] ?? "Custom Product Quote");
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(
    productParam ? `Inquiry regarding product: ${productParam}` : ""
  );

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          companyName,
          contactName,
          phone,
          email,
          productSlug: productParam || undefined,
          message,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error ?? "Unable to submit inquiry.");
        return;
      }
      setSuccessMsg(json.message ?? "Inquiry received.");
    } catch {
      setErrorMsg(
        "Network error. Please call +254 (0) 705 789 408 or use WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[var(--color-surface)] py-12">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Contact Info */}
        <div className="space-y-6 lg:col-span-5">
          <div>
            <p className="text-xs font-bold tracking-wider text-[var(--color-brand-blue)] uppercase">
              THIKA HEAD OFFICE &amp; LAB
            </p>
            <h1 className="mt-2 text-2xl font-extrabold text-[var(--color-text)] sm:text-4xl">
              Speak With Our Technical Team
            </h1>
            <p className="mt-3 text-base text-[var(--color-muted)]">
              Request product pricing, book a plant CIP/hygiene walkthrough, or
              schedule a boiler and cooling-water analysis.
            </p>
          </div>

          <div className="space-y-4 rounded-[12px] border border-[var(--color-border)] bg-white p-6 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-brand-blue)]" aria-hidden="true" />
              <div>
                <p className="font-bold text-[var(--color-text)]">Address</p>
                <p className="text-[var(--color-muted)]">
                  Kenyatta Avenue, Munene Area, P.O. Box 1068 - 01000, Thika, Kenya
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-brand-blue)]" aria-hidden="true" />
              <div>
                <p className="font-bold text-[var(--color-text)]">Phone</p>
                <a href="tel:+254705789408" className="font-semibold tabular-nums text-[var(--color-brand-navy)] hover:underline">
                  +254 (0) 705 789 408
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-brand-blue)]" aria-hidden="true" />
              <div>
                <p className="font-bold text-[var(--color-text)]">Email</p>
                <a href="mailto:info@elabchemicals.com" className="text-[var(--color-brand-blue)] hover:underline">
                  info@elabchemicals.com
                </a>
              </div>
            </div>
          </div>

          <a
            href="https://wa.me/254705789408"
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-[6px] bg-[var(--color-eco)] px-5 text-base font-bold text-white"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            Chat Directly on WhatsApp
          </a>
        </div>

        {/* Right Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[12px] border border-[var(--color-border)] bg-white p-6 lg:col-span-7"
        >
          <h2 className="text-base font-bold text-[var(--color-text)]">
            Send a Technical or Quote Request
          </h2>

          <div>
            <label className="block text-xs font-semibold text-[var(--color-muted)]">
              Inquiry Topic
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm"
            >
              {Object.values(TOPIC_MAP).map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--color-muted)]">
                Company / Facility *
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--color-muted)]">
                Contact Name *
              </label>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--color-muted)]">
                Phone / WhatsApp *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+254 705 789 408"
                className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--color-muted)]">
                Work Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--color-muted)]">
              Plant Details / Requirement *
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us your industry, pack sizes needed, or water/CIP system details..."
              className="mt-1 w-full rounded-[6px] border border-[var(--color-border)] p-3 text-sm"
            />
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-[6px] border border-[var(--color-primary)] bg-red-50 p-3 text-sm text-[var(--color-primary)]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2 rounded-[6px] border border-[var(--color-eco)] bg-emerald-50 p-3 text-sm text-[var(--color-eco)]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--color-primary)] px-6 text-base font-bold text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Sending...
              </>
            ) : (
              "Submit Request"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}