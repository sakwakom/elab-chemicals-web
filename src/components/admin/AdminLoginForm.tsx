"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, Lock } from "lucide-react";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  return (
    <div className="bg-[var(--color-surface)] py-16">
      <div className="mx-auto max-w-md rounded-[12px] border border-[var(--color-border)] bg-white p-6">
        <div className="flex items-center gap-2 text-[var(--color-brand-navy)]">
          <Lock className="h-5 w-5" aria-hidden="true" />
          <h1 className="text-xl font-extrabold">Elab Admin Sign In</h1>
        </div>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          Restricted area. Sign in with the overall admin account or your invited staff credentials.
        </p>

        <form onSubmit={handleLogin} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--color-muted)]">
              Work Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@elabchemicals.com"
              className="mt-1 min-h-[44px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--color-muted)]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
            data-hint="Sign in to restricted admin dashboard"
            className="flex min-h-[44px] w-full items-center justify-center rounded-[6px] bg-[var(--color-brand-navy)] text-sm font-bold text-white disabled:opacity-50"
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {process.env.NODE_ENV !== "production" && (
          <p className="mt-4 rounded-[6px] bg-[var(--color-surface)] p-3 text-xs text-[var(--color-muted)]">
            Dev default overall admin: <span className="font-mono">admin@elabchemicals.com</span> /{" "}
            <span className="font-mono">ElabAdmin2026!</span> (Set{" "}
            <span className="font-mono">ADMIN_ROOT_EMAIL</span> &amp;{" "}
            <span className="font-mono">ADMIN_ROOT_PASSWORD</span> in{" "}
            <span className="font-mono">.env.local</span> before production.)
          </p>
        )}
      </div>
    </div>
  );
}