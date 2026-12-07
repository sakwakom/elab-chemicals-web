"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from "lucide-react";

export function AdminLoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "forgot">("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [resetEmail, setResetEmail] = useState("");
  const [resetSending, setResetSending] = useState(false);
  const [resetFeedback, setResetFeedback] = useState<{
    ok: boolean;
    message: string;
    resetUrl?: string;
  } | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error ?? "Invalid credentials.");
        return;
      }
      router.refresh();
    } catch {
      setErrorMsg("Network error during sign-in.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resetSending) return;
    setResetFeedback(null);
    setResetSending(true);

    try {
      const res = await fetch("/api/admin/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        resetUrl?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setResetFeedback({
          ok: false,
          message: json.error ?? "Unable to send reset email.",
        });
        return;
      }
      setResetFeedback({
        ok: true,
        message:
          json.message ??
          "If an active account exists for that email, a reset link has been sent.",
        resetUrl: json.resetUrl,
      });
    } catch {
      setResetFeedback({
        ok: false,
        message: "Network error requesting password reset.",
      });
    } finally {
      setResetSending(false);
    }
  };

  return (
    <div className="bg-(--color-surface) py-16">
      <div className="mx-auto max-w-md rounded-xl border border-(--color-border) bg-white p-6">
        {mode === "login" ? (
          <>
            <div className="flex items-center gap-2 text-(--color-brand-navy)">
              <Lock className="h-5 w-5" aria-hidden="true" />
              <h1 className="text-xl font-extrabold">Elab Admin Sign In</h1>
            </div>
            <p className="mt-2 text-sm text-(--color-muted)">
              Restricted area. Sign in with the overall admin account or your invited staff credentials.
            </p>

            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-login-email"
                  className="block text-xs font-semibold text-(--color-muted)"
                >
                  Work Email
                </label>
                <input
                  id="admin-login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@elabchemicals.com"
                  className="mt-1 min-h-11 w-full rounded-md border border-(--color-border) px-3 text-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-login-password"
                    className="block text-xs font-semibold text-(--color-muted)"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setResetFeedback(null);
                      setMode("forgot");
                    }}
                    data-hint="Request a password reset email link"
                    data-hint-align="right"
                    className="text-xs font-semibold text-(--color-brand-blue) hover:underline"
                  >
                    Forgot / Change via Email?
                  </button>
                </div>
                <div className="relative mt-1">
                  <input
                    id="admin-login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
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
                data-hint="Sign in to restricted admin dashboard"
                className="flex min-h-11 w-full items-center justify-center rounded-md bg-(--color-brand-navy) text-sm font-bold text-white disabled:opacity-50"
              >
                {submitting ? "Signing in..." : "Sign In"}
              </button>
            </form>

            {process.env.NODE_ENV !== "production" && (
              <p className="mt-4 rounded-md bg-(--color-surface) p-3 text-xs text-(--color-muted)">
                Dev default overall admin:{" "}
                <span className="font-mono">admin@elabchemicals.com</span> /{" "}
                <span className="font-mono">ElabAdmin2026!</span> (Set{" "}
                <span className="font-mono">ADMIN_ROOT_EMAIL</span> &amp;{" "}
                <span className="font-mono">ADMIN_ROOT_PASSWORD</span> in{" "}
                <span className="font-mono">.env.local</span> before production.)
              </p>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 text-(--color-brand-navy)">
              <Mail className="h-5 w-5" aria-hidden="true" />
              <h1 className="text-xl font-extrabold">Reset Password via Email</h1>
            </div>
            <p className="mt-2 text-sm text-(--color-muted)">
              Enter your registered Elab Admin or Staff email to receive a one-time password reset link (valid for 1 hour).
            </p>

            <form onSubmit={handleRequestReset} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-reset-email"
                  className="block text-xs font-semibold text-(--color-muted)"
                >
                  Work Email *
                </label>
                <input
                  id="admin-reset-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="staff@elabchemicals.com"
                  className="mt-1 min-h-11 w-full rounded-md border border-(--color-border) px-3 text-sm"
                />
              </div>

              {resetFeedback && (
                <div
                  className={`space-y-2 rounded-md border p-3 text-xs ${
                    resetFeedback.ok
                      ? "border-(--color-eco) bg-emerald-50 text-(--color-eco)"
                      : "border-(--color-primary) bg-red-50 text-(--color-primary)"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {resetFeedback.ok ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{resetFeedback.message}</span>
                  </div>
                  {resetFeedback.resetUrl && (
                    <Link
                      href={resetFeedback.resetUrl}
                      data-hint="Open one-time password reset page"
                      className="block break-all font-mono font-semibold underline"
                    >
                      {resetFeedback.resetUrl}
                    </Link>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={resetSending}
                data-hint="Send password reset link to email"
                className="flex min-h-11 w-full items-center justify-center rounded-md bg-(--color-primary) text-sm font-bold text-white disabled:opacity-50"
              >
                {resetSending ? "Sending Reset Link..." : "Send Reset Link"}
              </button>

              <button
                type="button"
                onClick={() => setMode("login")}
                data-hint="Return to admin sign in"
                className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-md border border-(--color-border) text-xs font-semibold text-(--color-brand-navy) hover:bg-(--color-surface)"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Sign In
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}