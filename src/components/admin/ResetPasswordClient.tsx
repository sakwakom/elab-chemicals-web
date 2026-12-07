"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
} from "lucide-react";

const MIN_PASSWORD_LENGTH = 10;

export function ResetPasswordClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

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
      setErrorMsg(
        "Missing reset token. Please open the full reset link from your email."
      );
      return;
    }
    if (!isPasswordValid) {
      setErrorMsg(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
      );
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: token.trim(),
          password,
        }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        email?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error ?? "Unable to reset password.");
        return;
      }
      setDoneEmail(json.email ?? "your account");
    } catch {
      setErrorMsg("Network error while resetting password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-(--color-surface) py-16">
      <div className="mx-auto max-w-md rounded-xl border border-(--color-border) bg-white p-6">
        <div className="flex items-center gap-2 text-(--color-brand-navy)">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
          <h1 className="text-xl font-extrabold">Set New Admin Password</h1>
        </div>
        <p className="mt-2 text-sm text-(--color-muted)">
          Choose a new password (minimum {MIN_PASSWORD_LENGTH} characters) for your Elab Admin account.
        </p>

        {doneEmail ? (
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-2 rounded-md border border-(--color-eco) bg-emerald-50 p-3 text-sm text-(--color-eco)">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Password updated for {doneEmail}. You can now sign in with your new password.
              </span>
            </div>
            <Link
              href="/admin"
              data-hint="Go to Elab Admin sign-in page"
              className="flex min-h-11 w-full items-center justify-center rounded-md bg-(--color-primary) text-sm font-bold text-white"
            >
              Sign In to Admin
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="reset-new-password"
                className="block text-xs font-semibold text-(--color-muted)"
              >
                New Password (min {MIN_PASSWORD_LENGTH} chars) *
              </label>
              <div className="relative mt-1">
                <input
                  id="reset-new-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={MIN_PASSWORD_LENGTH}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-11 w-full rounded-md border border-(--color-border) pr-11 pl-3 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  data-hint="Toggle password visibility"
                  data-hint-align="right"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-(--color-muted) hover:text-(--color-text)"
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
                    ? "text-(--color-muted)"
                    : isPasswordValid
                    ? "text-(--color-eco)"
                    : "text-(--color-primary)"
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
                htmlFor="reset-confirm-password"
                className="block text-xs font-semibold text-(--color-muted)"
              >
                Confirm New Password *
              </label>
              <div className="relative mt-1">
                <input
                  id="reset-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  minLength={MIN_PASSWORD_LENGTH}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="min-h-11 w-full rounded-md border border-(--color-border) pr-11 pl-3 text-sm"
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
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-(--color-muted) hover:text-(--color-text)"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {confirmPassword.length > 0 && !doPasswordsMatch && (
                <p className="mt-1 text-xs text-(--color-primary)">
                  Passwords do not match.
                </p>
              )}
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-md border border-(--color-primary) bg-red-50 p-3 text-xs text-(--color-primary)">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              data-hint="Save new admin password"
              className="flex min-h-11 w-full items-center justify-center rounded-md bg-(--color-primary) text-sm font-bold text-white disabled:opacity-50"
            >
              {submitting ? "Updating Password..." : "Update Password"}
            </button>

            <Link
              href="/admin"
              data-hint="Return to admin sign-in page"
              className="flex min-h-10 w-full items-center justify-center rounded-md border border-(--color-border) text-xs font-semibold text-(--color-brand-navy) hover:bg-(--color-surface)"
            >
              Back to Sign In
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}