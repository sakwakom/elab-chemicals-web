"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react";

const MIN_PASSWORD_LENGTH = 10;
const MAX_BIO_LENGTH = 300;

export function AcceptInviteClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doneEmail, setDoneEmail] = useState<string | null>(null);

  const isPasswordValid = password.length >= MIN_PASSWORD_LENGTH;
  const doPasswordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    if (!token.trim()) {
      setErrorMsg("Missing invite token. Please use the full link from your email.");
      return;
    }
    if (fullName.trim().length < 2) {
      setErrorMsg("Enter your full name (minimum 2 characters).");
      return;
    }
    if (bio.trim().length > MAX_BIO_LENGTH) {
      setErrorMsg(`Bio must be ${MAX_BIO_LENGTH} characters or fewer.`);
      return;
    }
    if (!isPasswordValid) {
      setErrorMsg(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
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
        body: JSON.stringify({
          token: token.trim(),
          fullName: fullName.trim(),
          bio: bio.trim(),
          password,
        }),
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
          <h1 className="text-xl font-extrabold">Accept Staff Invitation</h1>
        </div>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          Set your name, short professional bio, and password (minimum 10 characters) to activate your Elab Admin access.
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
              <label
                htmlFor="accept-fullname"
                className="block text-xs font-semibold text-[var(--color-muted)]"
              >
                Your Full Name *
              </label>
              <input
                id="accept-fullname"
                type="text"
                required
                minLength={2}
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Jane Wanjiku"
                className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="accept-bio"
                  className="block text-xs font-semibold text-[var(--color-muted)]"
                >
                  Short Bio / Technical Role
                </label>
                <span className="font-mono text-[11px] tabular-nums text-[var(--color-muted)]">
                  {bio.length}/{MAX_BIO_LENGTH}
                </span>
              </div>
              <textarea
                id="accept-bio"
                rows={3}
                maxLength={MAX_BIO_LENGTH}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="e.g. CIP & Food Safety Specialist — Dairy & Beverage Division."
                className="mt-1 w-full rounded-[6px] border border-[var(--color-border)] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="accept-password"
                className="block text-xs font-semibold text-[var(--color-muted)]"
              >
                New Password (min {MIN_PASSWORD_LENGTH} chars) *
              </label>
              <div className="relative mt-1">
                <input
                  id="accept-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={MIN_PASSWORD_LENGTH}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] pr-11 pl-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  data-hint="Toggle password visibility"
                  data-hint-align="right"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-text)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              <p
                className={`mt-1 text-xs ${
                  password.length === 0
                    ? "text-[var(--color-muted)]"
                    : isPasswordValid
                    ? "text-[var(--color-eco)]"
                    : "text-[var(--color-primary)]"
                }`}
              >
                {password.length === 0
                  ? `At least ${MIN_PASSWORD_LENGTH} characters required.`
                  : isPasswordValid
                  ? "Password length requirement met."
                  : `${MIN_PASSWORD_LENGTH - password.length} more character(s) needed.`}
              </p>
            </div>

            <div>
              <label
                htmlFor="accept-confirm-password"
                className="block text-xs font-semibold text-[var(--color-muted)]"
              >
                Confirm Password *
              </label>
              <div className="relative mt-1">
                <input
                  id="accept-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={MIN_PASSWORD_LENGTH}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] pr-11 pl-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  data-hint="Toggle confirm password visibility"
                  data-hint-align="right"
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-text)]"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {confirmPassword.length > 0 && !doPasswordsMatch && (
                <p className="mt-1 text-xs text-[var(--color-primary)]">
                  Passwords do not match.
                </p>
              )}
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
              data-hint="Save profile and activate account"
              className="flex min-h-[44px] w-full items-center justify-center rounded-[6px] bg-[var(--color-primary)] text-sm font-bold text-white disabled:opacity-50"
            >
              {submitting ? "Activating..." : "Save Profile & Activate"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}