"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Archive, KeyRound, MailPlus, Save, Trash2 } from "lucide-react";
import type { TeamMemberRecord } from "@/features/admin/auth-store";
import { DEFAULT_STAFF_PERMISSIONS, type StaffPermissions } from "@/features/admin/rbac";

interface AdminTeamTabProps {
  team: TeamMemberRecord[];
  onTeamUpdated: (team: TeamMemberRecord[]) => void;
  onActivityRefresh: () => Promise<void>;
}

export function AdminTeamTab({
  team,
  onTeamUpdated,
  onActivityRefresh,
}: AdminTeamTabProps) {
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitePerms, setInvitePerms] = useState<StaffPermissions>({
    ...DEFAULT_STAFF_PERMISSIONS,
  });
  const [inviting, setInviting] = useState(false);
  const [inviteResult, setInviteResult] = useState<{
    ok: boolean;
    message: string;
    inviteUrl?: string;
  } | null>(null);
  const [tempPasswords, setTempPasswords] = useState<Record<string, string>>({});
  const [confirmDeleteEmail, setConfirmDeleteEmail] = useState<string | null>(null);
  const [busyEmail, setBusyEmail] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inviting) return;
    setInviting(true);
    setInviteResult(null);
    try {
      const res = await fetch("/api/admin/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail, permissions: invitePerms }),
      });
      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        inviteUrl?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setInviteResult({ ok: false, message: json.error ?? "Failed to send invite." });
        return;
      }
      setInviteResult({
        ok: true,
        message: json.message ?? "Invite created.",
        inviteUrl: json.inviteUrl,
      });
      setInviteEmail("");
      await onActivityRefresh();
    } catch {
      setInviteResult({ ok: false, message: "Network error sending invite." });
    } finally {
      setInviting(false);
    }
  };

  const manageStaff = async (params: {
    targetEmail: string;
    action: "update_permissions" | "reset_password" | "archive" | "unarchive" | "delete";
    permissions?: StaffPermissions;
    tempPassword?: string;
  }) => {
    if (busyEmail) return;
    setBusyEmail(params.targetEmail);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
      const json = (await res.json()) as {
        ok: boolean;
        team?: TeamMemberRecord[];
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setNotice(json.error ?? "Action failed.");
        return;
      }
      if (json.team) onTeamUpdated(json.team);
      if (params.action === "reset_password") {
        setTempPasswords((prev) => ({ ...prev, [params.targetEmail]: "" }));
      }
      if (params.action === "delete") setConfirmDeleteEmail(null);
      setNotice(`Completed ${params.action.replace("_", " ")} for ${params.targetEmail}.`);
      await onActivityRefresh();
    } catch {
      setNotice("Network error managing staff.");
    } finally {
      setBusyEmail(null);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <form
        onSubmit={handleInvite}
        className="space-y-4 rounded-[12px] border border-[var(--color-border)] bg-white p-6 xl:col-span-5"
      >
        <div className="flex items-center gap-2">
          <MailPlus className="h-5 w-5 text-[var(--color-brand-blue)]" aria-hidden="true" />
          <h2 className="text-base font-bold text-[var(--color-text)]">
            Invite Staff Member
          </h2>
        </div>

        <input
          type="email"
          required
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          placeholder="staff@elabchemicals.com"
          className="min-h-[42px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
        />

        <div className="space-y-3 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 text-xs">
          <label className="flex items-center gap-2 font-semibold">
            <input
              type="checkbox"
              checked={invitePerms.canEditCatalog}
              onChange={(e) =>
                setInvitePerms((p) => ({ ...p, canEditCatalog: e.target.checked }))
              }
            />
            Can Edit Product Catalog
          </label>

          <div>
            <label className="flex items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={invitePerms.canHandleQuotes}
                onChange={(e) =>
                  setInvitePerms((p) => ({ ...p, canHandleQuotes: e.target.checked }))
                }
              />
              Can Handle Customer Quotes
            </label>
            {invitePerms.canHandleQuotes && (
              <select
                value={invitePerms.salesQuoteScope}
                onChange={(e) =>
                  setInvitePerms((p) => ({
                    ...p,
                    salesQuoteScope: e.target.value as "all" | "assigned_only",
                  }))
                }
                className="mt-2 min-h-[36px] w-full rounded border border-[var(--color-border)] bg-white px-2.5 text-xs"
              >
                <option value="all">View &amp; Handle All Quotes</option>
                <option value="assigned_only">Assigned Quotes Only</option>
              </select>
            )}
          </div>

          <div>
            <label className="flex items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={invitePerms.isArticleWriter}
                onChange={(e) =>
                  setInvitePerms((p) => ({ ...p, isArticleWriter: e.target.checked }))
                }
              />
              Is Article Writer
            </label>
            {invitePerms.isArticleWriter && (
              <div className="mt-2 space-y-1.5 pl-6">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="invite-publish-mode"
                    checked={invitePerms.writerPublishMode === "requires_approval"}
                    onChange={() =>
                      setInvitePerms((p) => ({
                        ...p,
                        writerPublishMode: "requires_approval",
                      }))
                    }
                  />
                  <span>Requires Super Admin Approval</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="invite-publish-mode"
                    checked={invitePerms.writerPublishMode === "direct_publish"}
                    onChange={() =>
                      setInvitePerms((p) => ({
                        ...p,
                        writerPublishMode: "direct_publish",
                      }))
                    }
                  />
                  <span>Direct Publish (Immediate Live)</span>
                </label>
              </div>
            )}
          </div>
        </div>

        {inviteResult && (
          <div
            className={`rounded-[6px] p-3 text-xs ${
              inviteResult.ok
                ? "bg-emerald-50 text-[var(--color-eco)]"
                : "bg-red-50 text-[var(--color-primary)]"
            }`}
          >
            <p className="font-semibold">{inviteResult.message}</p>
            {inviteResult.inviteUrl && (
              <a
                href={inviteResult.inviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-hint="Open one-time invite link"
                className="mt-1.5 block break-all font-mono underline"
              >
                {inviteResult.inviteUrl}
              </a>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={inviting}
          data-hint="Create and email staff invite link"
          className="flex min-h-[44px] w-full items-center justify-center rounded-[6px] bg-[var(--color-brand-navy)] text-sm font-bold text-white disabled:opacity-50"
        >
          {inviting ? "Sending Invite..." : "Send Staff Invite"}
        </button>
      </form>

      <div className="space-y-4 rounded-[12px] border border-[var(--color-border)] bg-white p-6 xl:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[var(--color-text)]">
            Team Accounts ({team.length})
          </h2>
          {notice && (
            <span className="text-xs font-semibold text-[var(--color-brand-blue)]">
              {notice}
            </span>
          )}
        </div>

        <div className="space-y-3">
          {team.map((member) => {
            const isRoot = member.role === "super_admin";
            const busy = busyEmail === member.email;
            const tempPass = tempPasswords[member.email] ?? "";
            return (
              <div
                key={`${member.email}-${member.status}`}
                className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[var(--color-text)]">
                      {member.name}{" "}
                      <span className="font-mono text-xs font-normal text-[var(--color-muted)]">
                        ({member.email})
                      </span>
                    </p>
                    {member.bio && (
                      <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                        {member.bio}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-[var(--color-brand-navy)]">
                      {member.role}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                        member.status === "ACTIVE"
                          ? "bg-emerald-100 text-[var(--color-eco)]"
                          : member.status === "INVITED"
                          ? "bg-blue-100 text-[var(--color-brand-blue)]"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {member.status}
                    </span>
                  </div>
                </div>

                {!isRoot && member.status !== "INVITED" && (
                  <div className="mt-3 space-y-3 border-t border-[var(--color-border)] pt-3 text-xs">
                    <div className="flex flex-wrap gap-4">
                      <label className="inline-flex items-center gap-1.5 font-semibold">
                        <input
                          type="checkbox"
                          checked={member.permissions.canEditCatalog}
                          onChange={(e) =>
                            manageStaff({
                              targetEmail: member.email,
                              action: "update_permissions",
                              permissions: {
                                ...member.permissions,
                                canEditCatalog: e.target.checked,
                              },
                            })
                          }
                        />
                        Catalog
                      </label>
                      <label className="inline-flex items-center gap-1.5 font-semibold">
                        <input
                          type="checkbox"
                          checked={member.permissions.canHandleQuotes}
                          onChange={(e) =>
                            manageStaff({
                              targetEmail: member.email,
                              action: "update_permissions",
                              permissions: {
                                ...member.permissions,
                                canHandleQuotes: e.target.checked,
                              },
                            })
                          }
                        />
                        Quotes
                      </label>
                      {member.permissions.canHandleQuotes && (
                        <select
                          value={member.permissions.salesQuoteScope}
                          onChange={(e) =>
                            manageStaff({
                              targetEmail: member.email,
                              action: "update_permissions",
                              permissions: {
                                ...member.permissions,
                                salesQuoteScope: e.target.value as "all" | "assigned_only",
                              },
                            })
                          }
                          className="rounded border border-[var(--color-border)] bg-white px-2 py-0.5 text-xs"
                        >
                          <option value="all">All Quotes</option>
                          <option value="assigned_only">Assigned Only</option>
                        </select>
                      )}
                      <label className="inline-flex items-center gap-1.5 font-semibold">
                        <input
                          type="checkbox"
                          checked={member.permissions.isArticleWriter}
                          onChange={(e) =>
                            manageStaff({
                              targetEmail: member.email,
                              action: "update_permissions",
                              permissions: {
                                ...member.permissions,
                                isArticleWriter: e.target.checked,
                              },
                            })
                          }
                        />
                        Writer
                      </label>
                      {member.permissions.isArticleWriter && (
                        <select
                          value={member.permissions.writerPublishMode}
                          onChange={(e) =>
                            manageStaff({
                              targetEmail: member.email,
                              action: "update_permissions",
                              permissions: {
                                ...member.permissions,
                                writerPublishMode: e.target.value as
                                  | "requires_approval"
                                  | "direct_publish",
                              },
                            })
                          }
                          className="rounded border border-[var(--color-border)] bg-white px-2 py-0.5 text-xs"
                        >
                          <option value="requires_approval">Requires Approval</option>
                          <option value="direct_publish">Direct Publish</option>
                        </select>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="password"
                        minLength={10}
                        value={tempPass}
                        onChange={(e) =>
                          setTempPasswords((prev) => ({
                            ...prev,
                            [member.email]: e.target.value,
                          }))
                        }
                        placeholder="Temp password (min 10)"
                        className="min-h-[34px] rounded border border-[var(--color-border)] bg-white px-2.5 text-xs"
                      />
                      <button
                        type="button"
                        disabled={busy || tempPass.length < 10}
                        onClick={() =>
                          manageStaff({
                            targetEmail: member.email,
                            action: "reset_password",
                            tempPassword: tempPass,
                          })
                        }
                        data-hint="Set temporary password for staff"
                        className="inline-flex min-h-[34px] items-center gap-1 rounded border border-[var(--color-border)] bg-white px-2.5 font-semibold text-[var(--color-brand-navy)] disabled:opacity-50"
                      >
                        <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                        Reset
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          manageStaff({
                            targetEmail: member.email,
                            action:
                              member.status === "ARCHIVED" ? "unarchive" : "archive",
                          })
                        }
                        data-hint={
                          member.status === "ARCHIVED"
                            ? "Restore archived staff account"
                            : "Archive staff and block login"
                        }
                        className="inline-flex min-h-[34px] items-center gap-1 rounded border border-amber-300 bg-amber-50 px-2.5 font-semibold text-amber-900"
                      >
                        <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                        {member.status === "ARCHIVED" ? "Unarchive" : "Archive"}
                      </button>

                      {confirmDeleteEmail === member.email ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              manageStaff({ targetEmail: member.email, action: "delete" })
                            }
                            data-hint="Confirm permanent staff deletion"
                            className="min-h-[34px] rounded bg-[var(--color-primary)] px-2.5 font-bold text-white"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteEmail(null)}
                            data-hint="Cancel deletion"
                            className="min-h-[34px] rounded border border-[var(--color-border)] bg-white px-2 font-semibold"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setConfirmDeleteEmail(member.email)}
                          data-hint="Delete staff account"
                          className="inline-flex min-h-[34px] items-center gap-1 rounded border border-red-200 bg-red-50 px-2.5 font-semibold text-[var(--color-primary)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface AdminProfileTabProps {
  initialName: string;
  initialBio: string;
  onProfileSaved: (nextName: string, nextBio: string) => void;
  onActivityRefresh: () => Promise<void>;
}

export function AdminProfileTab({
  initialName,
  initialBio,
  onProfileSaved,
  onActivityRefresh,
}: AdminProfileTabProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setNotice(null);

    if (fullName.trim().length < 2) {
      setNotice({ type: "err", text: "Name must be at least 2 characters." });
      return;
    }
    if (newPassword && newPassword.length < 10) {
      setNotice({ type: "err", text: "New password must be at least 10 characters." });
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      setNotice({ type: "err", text: "New passwords do not match." });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          bio: bio.trim(),
          newPassword: newPassword || undefined,
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setNotice({ type: "err", text: json.error ?? "Unable to save profile." });
        return;
      }
      setNewPassword("");
      setConfirmPassword("");
      onProfileSaved(fullName.trim(), bio.trim());
      setNotice({ type: "ok", text: "Profile and security settings updated." });
      await onActivityRefresh();
      router.refresh();
    } catch {
      setNotice({ type: "err", text: "Network error saving profile." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-xl space-y-4 rounded-[12px] border border-[var(--color-border)] bg-white p-6"
    >
      <h2 className="text-base font-bold text-[var(--color-text)]">
        My Profile &amp; Security
      </h2>
      <div>
        <label className="block text-xs font-semibold text-[var(--color-muted)]">
          Full Name *
        </label>
        <input
          type="text"
          required
          minLength={2}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="mt-1 min-h-[42px] w-full rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
        />
      </div>
      <div>
        <div className="flex justify-between text-xs text-[var(--color-muted)]">
          <span className="font-semibold">Author Bio (max 300)</span>
          <span className="font-mono">{bio.length}/300</span>
        </div>
        <textarea
          rows={3}
          maxLength={300}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="mt-1 w-full rounded-[6px] border border-[var(--color-border)] px-3 py-2 text-sm"
        />
      </div>
      <div className="grid gap-4 border-t border-[var(--color-surface-alt)] pt-4 sm:grid-cols-2">
        <input
          type="password"
          minLength={10}
          placeholder="New password (min 10 chars)"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="min-h-[42px] rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
        />
        <input
          type="password"
          minLength={10}
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="min-h-[42px] rounded-[6px] border border-[var(--color-border)] px-3 text-sm"
        />
      </div>
      {notice && (
        <p
          className={`rounded p-3 text-xs font-semibold ${
            notice.type === "ok"
              ? "bg-emerald-50 text-[var(--color-eco)]"
              : "bg-red-50 text-[var(--color-primary)]"
          }`}
        >
          {notice.text}
        </p>
      )}
      <button
        type="submit"
        disabled={saving}
        data-hint="Save your bio and password"
        className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-[var(--color-primary)] px-6 text-sm font-bold text-white disabled:opacity-50"
      >
        <Save className="h-4 w-4" aria-hidden="true" />
        {saving ? "Saving..." : "Save Profile"}
      </button>
    </form>
  );
}