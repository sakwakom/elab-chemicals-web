"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { BranchLocation } from "@/features/admin/auth-store";

const TOPIC_MAP: Record<string, string> = {
  quote: "Custom Product Quote",
  audit: "Free Site Hygiene Audit",
  "water-audit": "Boiler & Cooling Water Assessment",
  sds: "Safety Data Sheet (SDS) Request",
  custom: "Custom Formulation Inquiry",
};

interface ContactFormClientProps {
  primaryPhone?: string;
  primaryEmail?: string;
  whatsappNumber?: string;
  branches?: BranchLocation[];
}

export function ContactFormClient({
  primaryPhone = "",
  primaryEmail = "",
  whatsappNumber = "",
  branches = [],
}: ContactFormClientProps) {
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

  const waDigits = whatsappNumber.replace(/\D/g, "");
  const cleanPhone = primaryPhone.replace(/[^\d+]/g, "");
  const mainBranch = branches[0];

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
      const ct = res.headers.get("content-type") ?? "";
      if (!ct.includes("application/json")) {
        setErrorMsg(`Request failed (HTTP ${res.status}). Please call ${primaryPhone || "our office"}.`);
        return;
      }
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
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message} — Please call ${primaryPhone || "our office"}.`
          : "Network error submitting inquiry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-(--color-surface) py-12">
      <div className="mx-auto grid max-w-360 gap-8 px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-6 lg:col-span-5">
          <div>
            <p className="text-xs font-bold tracking-wider text-(--color-brand-blue) uppercase">
              {mainBranch?.name || "THIKA HEAD OFFICE & LAB"}
            </p>
            <h1 className="mt-2 text-2xl font-extrabold text-(--color-text) sm:text-4xl">
              Speak With Our Technical Team
            </h1>
            <p className="mt-3 text-base text-(--color-muted)">
              Request product pricing, book a plant CIP/hygiene walkthrough, or
              schedule a boiler and cooling-water analysis.
            </p>
          </div>

          <div className="space-y-4 rounded-xl border border-(--color-border) bg-white p-6 text-sm">
            {branches.length > 0 ? (
              branches.map((br) => (
                <div key={br.id} className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-(--color-brand-blue)" aria-hidden="true" />
                  <div>
                    <p className="font-bold text-(--color-text)">{br.name}</p>
                    <p className="text-(--color-muted)">
                      {br.address}{br.city ? `, ${br.city}` : ""}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-(--color-brand-blue)" aria-hidden="true" />
                <div>
                  <p className="font-bold text-(--color-text)">Address</p>
                  <p className="text-(--color-muted)">
                    Kenyatta Avenue, Munene Area, P.O. Box 1068 - 01000, Thika, Kenya
                  </p>
                </div>
              </div>
            )}

            {cleanPhone && (
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-(--color-brand-blue)" aria-hidden="true" />
                <div>
                  <p className="font-bold text-(--color-text)">Phone</p>
                  <a
                    href={`tel:${cleanPhone}`}
                    className="font-semibold tabular-nums text-(--color-brand-navy) hover:underline"
                  >
                    {primaryPhone}
                  </a>
                </div>
              </div>
            )}

            {primaryEmail && (
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-(--color-brand-blue)" aria-hidden="true" />
                <div>
                  <p className="font-bold text-(--color-text)">Email</p>
                  <a
                    href={`mailto:${primaryEmail}`}
                    className="text-(--color-brand-blue) hover:underline"
                  >
                    {primaryEmail}
                  </a>
                </div>
              </div>
            )}
          </div>

          {waDigits ? (
            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center justify-center gap-2 rounded-[6px] bg-(--color-eco) px-5 text-base font-bold text-white"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              Chat Directly on WhatsApp
            </a>
          ) : (
            <p className="text-xs text-(--color-muted)">
              WhatsApp chat is temporarily unavailable — please use the inquiry form.
            </p>
          )}
        </div>

        {/* Right Form (16px text-base prevents iOS Safari zoom) */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-(--color-border) bg-white p-6 lg:col-span-7"
        >
          <h2 className="text-base font-bold text-(--color-text)">
            Send a Technical or Quote Request
          </h2>

          <div>
            <label className="block text-xs font-semibold text-(--color-muted)">
              Inquiry Topic
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-[6px] border border-(--color-border) bg-(--color-surface) px-3 text-base"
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
              <label className="block text-xs font-semibold text-(--color-muted)">
                Company / Facility *
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-[6px] border border-(--color-border) px-3 text-base"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-(--color-muted)">
                Contact Name *
              </label>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-[6px] border border-(--color-border) px-3 text-base"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-(--color-muted)">
                Phone / WhatsApp *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={primaryPhone || "+254 ..."}
                className="mt-1 min-h-11 w-full rounded-[6px] border border-(--color-border) px-3 text-base tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-(--color-muted)">
                Work Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-[6px] border border-(--color-border) px-3 text-base"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-(--color-muted)">
              Plant Details / Requirement *
            </label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us your industry, pack sizes needed, or water/CIP system details..."
              className="mt-1 w-full rounded-[6px] border border-(--color-border) p-3 text-base"
            />
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-[6px] border border-(--color-primary) bg-red-50 p-3 text-sm text-(--color-primary)">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2 rounded-[6px] border border-(--color-eco)] bg-emerald-50 p-3 text-sm text-(--color-eco)">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-[6px] bg-(--color-primary) px-6 text-base font-bold text-white hover:bg-(--color-primary-hover) disabled:opacity-60"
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