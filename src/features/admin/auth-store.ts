import {
  createHash,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "crypto";
import { cookies } from "next/headers";
import type { AdminRole } from "./rbac";

export const SESSION_COOKIE = "elab_admin_session";

export interface AdminSession {
  email: string;
  name: string;
  role: AdminRole;
  exp: number;
}

export interface StoredAdminUser {
  id: string;
  email: string;
  name: string;
  role: Exclude<AdminRole, "VIEWER">;
  passwordHash: string;
  createdAt: string;
}

export interface StoredInvite {
  id: string;
  email: string;
  role: "CATALOG_EDITOR" | "SALES_REP";
  tokenHash: string;
  invitedBy: string;
  expiresAt: number;
  used: boolean;
}

export interface UserActivityEntry {
  id: string;
  actorEmail: string;
  actorName: string;
  actorRole: AdminRole;
  action: string;
  target: string;
  timestamp: string;
}

export function getRootAdminEmail(): string {
  return (process.env.ADMIN_ROOT_EMAIL ?? "admin@elabchemicals.com").toLowerCase();
}

function getRootAdminPassword(): string {
  const envPassword = process.env.ADMIN_ROOT_PASSWORD;
  if (process.env.NODE_ENV === "production" && !envPassword) {
    throw new Error("ADMIN_ROOT_PASSWORD must be configured in production.");
  }
  return envPassword ?? "ElabAdmin2026!";
}

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (process.env.NODE_ENV === "production" && !secret) {
    throw new Error("ADMIN_SESSION_SECRET must be configured in production.");
  }
  return secret ?? "dev-only-elab-session-secret-change-me";
}

// Dev-safe singleton store (backed by PostgreSQL tables in db/schema.sql for production)
const globalStore = globalThis as unknown as {
  __elabUsers?: StoredAdminUser[];
  __elabInvites?: StoredInvite[];
  __elabActivity?: UserActivityEntry[];
};

const usersStore = (globalStore.__elabUsers ??= []);
const invitesStore = (globalStore.__elabInvites ??= []);
const activityStore = (globalStore.__elabActivity ??= [
  {
    id: "act-1",
    actorEmail: getRootAdminEmail(),
    actorName: "Overall Admin",
    actorRole: "SUPER_ADMIN",
    action: "VERIFIED_CATALOG",
    target: "Alkatex G (72003) & Adox 19",
    timestamp: "09:15 EAT",
  },
  {
    id: "act-2",
    actorEmail: getRootAdminEmail(),
    actorName: "Overall Admin",
    actorRole: "SUPER_ADMIN",
    action: "REVIEWED_QUOTES",
    target: "Savannah Dairy (#RFQ-1042)",
    timestamp: "11:40 EAT",
  },
]);

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(":");
  if (!salt || !expectedHex) return false;
  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

export function signSession(session: AdminSession): string {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  const sig = createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expectedSig = createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as AdminSession;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  return verifySessionToken(raw);
}

export function authenticateUser(
  emailInput: string,
  passwordInput: string
): AdminSession | null {
  const email = emailInput.trim().toLowerCase();
  const rootEmail = getRootAdminEmail();
  const rootPassword = getRootAdminPassword();

  if (email === rootEmail && passwordInput === rootPassword) {
    return {
      email: rootEmail,
      name: "Overall Admin",
      role: "SUPER_ADMIN",
      exp: Date.now() + 1000 * 60 * 60 * 8,
    };
  }

  const user = usersStore.find((u) => u.email === email);
  if (!user || !verifyPassword(passwordInput, user.passwordHash)) {
    return null;
  }

  return {
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 8,
  };
}

export function createInvite(params: {
  email: string;
  role: "CATALOG_EDITOR" | "SALES_REP";
  invitedBy: string;
}): { rawToken: string; invite: StoredInvite } {
  const normalizedEmail = params.email.trim().toLowerCase();
  if (normalizedEmail === getRootAdminEmail()) {
    throw new Error("Cannot invite the overall admin email.");
  }
  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");

  const invite: StoredInvite = {
    id: randomBytes(8).toString("hex"),
    email: normalizedEmail,
    role: params.role,
    tokenHash,
    invitedBy: params.invitedBy,
    expiresAt: Date.now() + 1000 * 60 * 60 * 24,
    used: false,
  };
  invitesStore.unshift(invite);
  return { rawToken, invite };
}

export function acceptInviteToken(params: {
  rawToken: string;
  fullName: string;
  password: string;
}): StoredAdminUser {
  const tokenHash = createHash("sha256").update(params.rawToken).digest("hex");
  const invite = invitesStore.find((i) => i.tokenHash === tokenHash);

  if (!invite || invite.used || Date.now() > invite.expiresAt) {
    throw new Error("This invite link is invalid or has expired.");
  }

  invite.used = true;
  const user: StoredAdminUser = {
    id: randomBytes(8).toString("hex"),
    email: invite.email,
    name: params.fullName.trim(),
    role: invite.role,
    passwordHash: hashPassword(params.password),
    createdAt: new Date().toISOString(),
  };

  const existingIdx = usersStore.findIndex((u) => u.email === user.email);
  if (existingIdx >= 0) usersStore[existingIdx] = user;
  else usersStore.push(user);

  recordUserActivity({
    actorEmail: user.email,
    actorName: user.name,
    actorRole: user.role,
    action: "ACCEPTED_INVITE",
    target: `Activated ${user.role} account`,
  });

  return user;
}

export function recordUserActivity(input: {
  actorEmail: string;
  actorName: string;
  actorRole: AdminRole;
  action: string;
  target: string;
}): UserActivityEntry {
  const entry: UserActivityEntry = {
    id: `act-${randomBytes(4).toString("hex")}`,
    actorEmail: input.actorEmail,
    actorName: input.actorName,
    actorRole: input.actorRole,
    action: input.action,
    target: input.target,
    timestamp: new Date().toLocaleTimeString("en-KE", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
  activityStore.unshift(entry);
  return entry;
}

export function listTeamMembers(): Array<{
  email: string;
  name: string;
  role: AdminRole;
  status: "ACTIVE" | "INVITED";
}> {
  const rootEmail = getRootAdminEmail();
  const activeUsers = usersStore.map((u) => ({
    email: u.email,
    name: u.name,
    role: u.role as AdminRole,
    status: "ACTIVE" as const,
  }));
  const pendingInvites = invitesStore
    .filter((i) => !i.used && Date.now() <= i.expiresAt)
    .map((i) => ({
      email: i.email,
      name: "Pending Acceptance",
      role: i.role as AdminRole,
      status: "INVITED" as const,
    }));

  return [
    {
      email: rootEmail,
      name: "Overall Admin",
      role: "SUPER_ADMIN",
      status: "ACTIVE",
    },
    ...activeUsers,
    ...pendingInvites,
  ];
}

export function listUserActivities(): UserActivityEntry[] {
  return [...activityStore];
}