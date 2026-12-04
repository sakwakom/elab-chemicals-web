"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AlertCircle, CheckCircle2, KeyRound } from "lucide-react";

export function AcceptInviteClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doneEmail, setDoneEmail] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    if (!token) {
      setErrorMsg("Missing invite token. Please use the full link from your email.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/accept-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, fullName, password }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        email?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error ?? "Unable to activate account.");
        return;
      }
      setDoneEmail(json.email ?? "your account");
    } catch {
      setErrorMsg("Network error while activating account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <div className="rounded-[12px] border border-[var(--color-border)] bg-white p-6">
        <div className="flex items-center gap-2 text-[var(--color-brand-navy)]">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
          <h1 className="text-xl font-extrabold">Accept Admin Invitation</h1>
        </div>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          Set your name and password (minimum 10 characters) to activate your Elab Admin access.
        </p>

        {doneEmail ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-2 rounded-[6px] border border-[var(--color-eco)] bg-emerald-50 p-3 text-sm text-[var(--color-eco)]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Account activated for {doneEmail}. You can now sign in.</span>
            </div>
            <Link
              href="/admin"
              data-hint="Go to Elab Admin sign-in page"
              className="flex min-h-[44px] w-full items-center justify-center rounded-[6px] bg-[var(--color-primary)] text-sm font-bold text-white"
            >
              Sign In to Admin
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--color-muted)]">
                Your Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-muted)]">
                New Password (min 10 chars) *
              </label>
              <input
                type="password"
                required
                minLength={10}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-muted)]">
                Confirm Password *
              </label>
              <input
                type="password"
                required
                minLength={10}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
              />
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-[6px] border border-[var(--color-primary)] bg-red-50 p-3 text-xs text-[var(--color-primary)]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              data-hint="Save password and activate account"
              className="flex min-h-[44px] w-full items-center justify-center rounded-[6px] bg-[var(--color-primary)] text-sm font-bold text-white disabled:opacity-50"
            >
              {submitting ? "Activating..." : "Set Password & Activate"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}