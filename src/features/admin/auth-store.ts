import {
  createHash,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "crypto";
import { cookies } from "next/headers";
import { PRODUCTS as SEED_PRODUCTS } from "@/features/catalog/products-data";
import type { ProductFactSheet } from "@/features/catalog/schema";
import type { QuoteLineItem } from "@/features/rfq/schema";
import {
  applyIdempotentSocialPublish,
  mergeArticleLegacySlugs,
  resolveArticleBySlugOrLegacy,
  type ArticleViewRecord,
  type EditorialArticle,
} from "./editorial";
import type { DynamicPage } from "./pages";
import {
  readPersistedCmsState,
  writePersistedCmsState,
  type PersistenceWriteResult,
} from "./persistence";
import {
  SUPER_ADMIN_PERMISSIONS,
  type AdminRole,
  type StaffPermissions,
} from "./rbac";
import {
  DEFAULT_SITE_CONFIG,
  type BranchLocation,
  type MegaMenuSpotlightRule,
  type NavMenuItem,
  type NavSubItem,
  type NavSubSubItem,
  type SiteConfig,
} from "./site-defaults";

export type {
  BranchLocation,
  DynamicPage,
  MegaMenuSpotlightRule,
  NavMenuItem,
  NavSubItem,
  NavSubSubItem,
  PersistenceWriteResult,
  SiteConfig,
};

export const SESSION_COOKIE = "elab_admin_session";

export interface AdminSession {
  email: string;
  name: string;
  bio: string;
  role: AdminRole;
  permissions: StaffPermissions;
  tokenVersion: number;
  exp: number;
}

export interface StoredAdminUser {
  id: string;
  email: string;
  name: string;
  bio: string;
  role: AdminRole;
  permissions: StaffPermissions;
  passwordHash: string;
  tokenVersion: number;
  status: "ACTIVE" | "ARCHIVED";
  createdAt: string;
}

export interface StoredInvite {
  id: string;
  email: string;
  permissions: StaffPermissions;
  tokenHash: string;
  invitedBy: string;
  expiresAt: number;
  used: boolean;
}

export interface StoredPasswordReset {
  id: string;
  email: string;
  tokenHash: string;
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

export interface StoredQuote {
  rfqRef: string;
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  region?: string;
  channel: "whatsapp" | "email";
  requestCallback: boolean;
  items: QuoteLineItem[];
  status: "pending" | "handled";
  handledByEmail: string | null;
  handledByName: string | null;
  handledAt: string | null;
  notes: string;
  createdAt: string;
}

export interface SitePageviewRecord {
  path: string;
  sessionHash: string;
  viewedAtMs: number;
}

export interface SiteSearchRecord {
  query: string;
  resultsCount: number;
  searchedAtMs: number;
}

export interface SiteTrafficMetrics {
  visitors7d: number;
  visitors30d: number;
  pageviews7d: number;
  pageviews30d: number;
  dailySeries: Array<{ label: string; views: number }>;
  topPages: Array<{ path: string; views: number }>;
  topSearches: Array<{ query: string; count: number }>;
  quoteTotal: number;
  quoteWhatsapp: number;
  quoteEmail: number;
}

export function getServerNowMs(): number {
  return Date.now();
}

export function generateTrackingRef(prefix: "RFQ" | "INQ"): string {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${day}-${suffix}`;
}

export function getRootAdminEmail(): string {
  return (process.env.ADMIN_ROOT_EMAIL ?? "admin@elabchemicals.com").toLowerCase();
}

const globalStore = globalThis as unknown as {
  __elabUsers2?: StoredAdminUser[];
  __elabInvites2?: StoredInvite[];
  __elabPasswordResets2?: StoredPasswordReset[];
  __elabActivity2?: UserActivityEntry[];
  __elabQuotes2?: StoredQuote[];
  __elabProducts2?: ProductFactSheet[];
  __elabArticles2?: EditorialArticle[];
  __elabPages2?: DynamicPage[];
  __elabViews2?: ArticleViewRecord[];
  __elabPageviews2?: SitePageviewRecord[];
  __elabSearches2?: SiteSearchRecord[];
  __elabSiteConfig2?: SiteConfig;
  __elabDevSessionSecret?: string;
  __elabRootProfile2?: {
    name: string;
    bio: string;
    passwordOverride?: string;
    tokenVersion: number;
  };
};

function isLocalDevOrTest(): boolean {
  return process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test";
}

function getRootAdminPassword(): string {
  const envPassword = process.env.ADMIN_ROOT_PASSWORD?.trim();
  if (envPassword) return envPassword;
  if (!isLocalDevOrTest()) {
    throw new Error("ADMIN_ROOT_PASSWORD environment variable must be configured.");
  }
  throw new Error(
    "ADMIN_ROOT_PASSWORD is not set in .env.local. Configure it before signing in."
  );
}

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (secret) return secret;
  if (!isLocalDevOrTest()) {
    throw new Error("ADMIN_SESSION_SECRET environment variable must be configured.");
  }
  if (!globalStore.__elabDevSessionSecret) {
    globalStore.__elabDevSessionSecret = randomBytes(32).toString("hex");
    console.warn(
      "[elab-auth] ADMIN_SESSION_SECRET missing in dev; generated ephemeral per-process secret."
    );
  }
  return globalStore.__elabDevSessionSecret;
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

const SEED_ARTICLES: EditorialArticle[] = [
  {
    id: "art-1",
    title: "Optimizing Dairy CIP Cycles to Cut Water & Energy Costs by 22%",
    slug: "optimizing-dairy-cip-cycles",
    legacySlugs: [],
    excerpt:
      "How automated conductivity dosing and Alkatex G titration checks cut thermal rinse loss in East African milk plants.",
    heroImageUrl: "/images/categories/dairy-brewery-cip-sip-stainless-tanks-sanitizer.webp",
    categorySlug: "cip-sip-sanitizers",
    tags: ["dairy", "cost-optimization", "stainless-steel"],
    relatedProductSlugs: ["alkatex-g", "supacid-pn", "paraxyl-ls"],
    blocks: [
      {
        id: "b1",
        type: "richtext",
        heading: "Why Conductivity Control Matters in Dairy CIP",
        body: "Most milk processing plants lose significant caustic detergent and heated water during uncalibrated rinse transitions. Validating Alkatex G conductivity cutoffs keeps caustic recovery sharp and protects stainless steel 304/316 circuits.",
      },
      { id: "b2", type: "product", productSlug: "alkatex-g" },
      {
        id: "b3",
        type: "whatsapp",
        ctaLabel: "Request a Free Dairy CIP Titration Audit",
        prefilledMessage:
          "Hello Elab Technical Team, we would like to book a dairy CIP audit.",
        phoneNumber: "",
      },
    ],
    status: "published",
    isFeatured: true,
    featuredForMenu: false,
    authorEmail: getRootAdminEmail(),
    authorName: "Overall Admin",
    approvedByEmail: getRootAdminEmail(),
    publishedAt: "2026-12-01T08:00:00.000Z",
    socialPublishedAt: "2026-12-01T08:00:00.000Z",
    viewCountTotal: 184,
  },
  {
    id: "art-2",
    title: "Safe Quat vs. Peracetic Acid Terminal Sanitization",
    slug: "quat-vs-paa-sanitization",
    legacySlugs: [],
    excerpt:
      "Comparing cold-rinse PAA decomposition with surface-active quaternary ammonium sanitizers in beverage and food plants.",
    heroImageUrl: "/images/hero/dairy-beverage-cip-sip-sanitizers-kenya.webp",
    categorySlug: "cip-sip-sanitizers",
    tags: ["brewery", "food-safety", "biofilm"],
    relatedProductSlugs: ["paraxyl-ls"],
    blocks: [
      {
        id: "b4",
        type: "richtext",
        heading: "Choosing Between PAA and Quat",
        body: "Closed beverage and aseptic circuits favor Paraxyl LS because peracetic acid decomposes cleanly into water, oxygen, and acetic acid without foam.",
      },
      { id: "b5", type: "product", productSlug: "paraxyl-ls" },
    ],
    status: "published",
    isFeatured: false,
    featuredForMenu: false,
    authorEmail: getRootAdminEmail(),
    authorName: "Overall Admin",
    approvedByEmail: getRootAdminEmail(),
    publishedAt: "2026-11-18T08:00:00.000Z",
    socialPublishedAt: "2026-11-18T08:00:00.000Z",
    viewCountTotal: 142,
  },
  {
    id: "art-3",
    title: "Preventing Boiler Scale & Oxygen Pitting in Steam Plants",
    slug: "preventing-boiler-scale",
    legacySlugs: [],
    excerpt:
      "Protecting feedwater tanks, boiler tubes, and condensate lines with tailored Boilerguard and Steamguard dosing.",
    heroImageUrl: "/images/categories/industrial-boiler-cooling-water-treatment-lab.webp",
    categorySlug: "process-water-treatment",
    tags: ["water-treatment", "scale-removal", "cost-optimization"],
    relatedProductSlugs: ["boilerguard-bg-63", "steamguard-301"],
    blocks: [
      {
        id: "b6",
        type: "richtext",
        heading: "Feedwater Hardness & Oxygen Control",
        body: "Even a 1mm calcium carbonate scale layer increases boiler fuel consumption noticeably. Regular feedwater testing paired with Boilerguard BG 63 keeps heat transfer surfaces clean.",
      },
      { id: "b7", type: "product", productSlug: "boilerguard-bg-63" },
    ],
    status: "published",
    isFeatured: false,
    featuredForMenu: false,
    authorEmail: getRootAdminEmail(),
    authorName: "Overall Admin",
    approvedByEmail: getRootAdminEmail(),
    publishedAt: "2026-10-25T08:00:00.000Z",
    socialPublishedAt: "2026-10-25T08:00:00.000Z",
    viewCountTotal: 119,
  },
];

const rootProfile = (globalStore.__elabRootProfile2 ??= {
  name: "Overall Admin",
  bio: "Head Office Technical & Platform Administrator — Thika.",
  tokenVersion: 1,
});

const usersStore = (globalStore.__elabUsers2 ??= []);
const invitesStore = (globalStore.__elabInvites2 ??= []);
const passwordResetsStore = (globalStore.__elabPasswordResets2 ??= []);
const activityStore = (globalStore.__elabActivity2 ??= [
  {
    id: "act-1",
    actorEmail: getRootAdminEmail(),
    actorName: "Overall Admin",
    actorRole: "super_admin",
    action: "VERIFIED_CATALOG",
    target: "Alkatex G (72003) & Adox 19 (72013)",
    timestamp: "2026-12-05T06:15:00.000Z",
  },
]);

const quotesStore = (globalStore.__elabQuotes2 ??= [
  {
    rfqRef: "RFQ-20261205-DEMO01",
    companyName: "Example Dairy Plant (Demo)",
    contactName: "Demo Procurement",
    phone: "+254 700 000 001",
    email: "demo-dairy@example.com",
    region: "Thika",
    channel: "whatsapp",
    requestCallback: false,
    items: [
      {
        slug: "alkatex-g",
        code: "72003",
        canonicalName: "Alkatex G",
        packSize: "20Ltrs",
        quantity: 4,
      },
    ],
    status: "pending",
    handledByEmail: null,
    handledByName: null,
    handledAt: null,
    notes: "",
    createdAt: "2026-12-05T06:30:00.000Z",
  },
]);

const persisted = readPersistedCmsState();

const productsStore = (globalStore.__elabProducts2 ??=
  persisted?.products && persisted.products.length > 0
    ? persisted.products
    : [...SEED_PRODUCTS]);

const articlesStore = (globalStore.__elabArticles2 ??=
  persisted?.articles && persisted.articles.length > 0
    ? persisted.articles
    : [...SEED_ARTICLES]);

const pagesStore = (globalStore.__elabPages2 ??=
  persisted?.dynamicPages ? [...persisted.dynamicPages] : []);

const viewsStore = (globalStore.__elabViews2 ??= [
  { articleId: "art-1", sessionHash: "seed-1", viewedAtMs: Date.UTC(2026, 11, 4) },
  { articleId: "art-1", sessionHash: "seed-2", viewedAtMs: Date.UTC(2026, 11, 3) },
  { articleId: "art-2", sessionHash: "seed-3", viewedAtMs: Date.UTC(2026, 11, 2) },
  { articleId: "art-3", sessionHash: "seed-4", viewedAtMs: Date.UTC(2026, 11, 1) },
]);

const DAY_MS = 24 * 60 * 60 * 1000;
const pageviewsStore = (globalStore.__elabPageviews2 ??= [
  { path: "/", sessionHash: "v-1", viewedAtMs: Date.now() - 1 * DAY_MS },
  { path: "/products", sessionHash: "v-1", viewedAtMs: Date.now() - 1 * DAY_MS },
  { path: "/products/alkatex-g", sessionHash: "v-2", viewedAtMs: Date.now() - 2 * DAY_MS },
  { path: "/about", sessionHash: "v-3", viewedAtMs: Date.now() - 3 * DAY_MS },
]);
const searchesStore = (globalStore.__elabSearches2 ??= [
  { query: "alkatex", resultsCount: 1, searchedAtMs: Date.now() - 1 * DAY_MS },
  { query: "boiler scale", resultsCount: 2, searchedAtMs: Date.now() - 2 * DAY_MS },
]);

const siteConfigStore = (globalStore.__elabSiteConfig2 ??= {
  ...structuredClone(DEFAULT_SITE_CONFIG),
  ...(persisted?.siteConfig ? structuredClone(persisted.siteConfig) : {}),
});

function persistCmsSnapshot(): PersistenceWriteResult {
  return writePersistedCmsState({
    siteConfig: siteConfigStore,
    products: productsStore,
    articles: articlesStore,
    dynamicPages: pagesStore,
  });
}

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
  const parsed = verifySessionToken(raw);
  if (!parsed) return null;

  if (parsed.role === "staff") {
    const staffUser = usersStore.find((u) => u.email === parsed.email);
    if (!staffUser || staffUser.status === "ARCHIVED") return null;
    if ((parsed.tokenVersion ?? 1) !== staffUser.tokenVersion) return null;
    return {
      ...parsed,
      name: staffUser.name,
      bio: staffUser.bio,
      permissions: staffUser.permissions,
    };
  }

  if ((parsed.tokenVersion ?? 1) !== rootProfile.tokenVersion) return null;
  return {
    ...parsed,
    name: rootProfile.name,
    bio: rootProfile.bio,
    permissions: SUPER_ADMIN_PERMISSIONS,
  };
}

export function authenticateUser(
  emailInput: string,
  passwordInput: string
): AdminSession | null {
  const email = emailInput.trim().toLowerCase();
  const rootEmail = getRootAdminEmail();
  const rootPassword = rootProfile.passwordOverride ?? getRootAdminPassword();

  if (email === rootEmail && timingSafeStringEqual(passwordInput, rootPassword)) {
    return {
      email: rootEmail,
      name: rootProfile.name,
      bio: rootProfile.bio,
      role: "super_admin",
      permissions: SUPER_ADMIN_PERMISSIONS,
      tokenVersion: rootProfile.tokenVersion,
      exp: Date.now() + 1000 * 60 * 60 * 8,
    };
  }

  const user = usersStore.find((u) => u.email === email);
  if (!user || user.status === "ARCHIVED") return null;
  if (!verifyPassword(passwordInput, user.passwordHash)) return null;

  return {
    email: user.email,
    name: user.name,
    bio: user.bio,
    role: "staff",
    permissions: user.permissions,
    tokenVersion: user.tokenVersion,
    exp: Date.now() + 1000 * 60 * 60 * 8,
  };
}

export function createInvite(params: {
  email: string;
  permissions: StaffPermissions;
  invitedBy: string;
}): { rawToken: string; invite: StoredInvite } {
  const normalizedEmail = params.email.trim().toLowerCase();
  if (normalizedEmail === getRootAdminEmail()) {
    throw new Error("Cannot invite the overall super admin email.");
  }
  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");

  const invite: StoredInvite = {
    id: randomBytes(8).toString("hex"),
    email: normalizedEmail,
    permissions: params.permissions,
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
  bio: string;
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
    bio: params.bio.trim(),
    role: "staff",
    permissions: invite.permissions,
    passwordHash: hashPassword(params.password),
    tokenVersion: 1,
    status: "ACTIVE",
    createdAt: new Date().toISOString(),
  };

  const existingIdx = usersStore.findIndex((u) => u.email === user.email);
  if (existingIdx >= 0) usersStore[existingIdx] = user;
  else usersStore.push(user);

  recordUserActivity({
    actorEmail: user.email,
    actorName: user.name,
    actorRole: "staff",
    action: "ACCEPTED_INVITE",
    target: "Activated staff account & set profile",
  });

  return user;
}

export function createPasswordResetToken(emailInput: string): {
  rawToken: string;
  email: string;
  name: string;
  role: AdminRole;
} | null {
  const email = emailInput.trim().toLowerCase();
  const rootEmail = getRootAdminEmail();

  let targetName = "";
  let targetRole: AdminRole = "staff";

  if (email === rootEmail) {
    targetName = rootProfile.name;
    targetRole = "super_admin";
  } else {
    const user = usersStore.find((u) => u.email === email && u.status === "ACTIVE");
    if (!user) return null;
    targetName = user.name;
    targetRole = "staff";
  }

  for (const existing of passwordResetsStore) {
    if (existing.email === email && !existing.used) {
      existing.used = true;
    }
  }

  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(rawToken).digest("hex");

  passwordResetsStore.unshift({
    id: randomBytes(8).toString("hex"),
    email,
    tokenHash,
    expiresAt: Date.now() + 1000 * 60 * 60,
    used: false,
  });

  return { rawToken, email, name: targetName, role: targetRole };
}

export function resetPasswordWithToken(params: {
  rawToken: string;
  newPassword: string;
}): { email: string } {
  if (params.newPassword.length < 10) {
    throw new Error("Password must be at least 10 characters.");
  }

  const tokenHash = createHash("sha256").update(params.rawToken).digest("hex");
  const record = passwordResetsStore.find((r) => r.tokenHash === tokenHash);

  if (!record || record.used || Date.now() > record.expiresAt) {
    throw new Error("This password reset link is invalid or has expired.");
  }

  record.used = true;
  const rootEmail = getRootAdminEmail();

  if (record.email === rootEmail) {
    rootProfile.passwordOverride = params.newPassword;
    rootProfile.tokenVersion += 1;
    recordUserActivity({
      actorEmail: rootEmail,
      actorName: rootProfile.name,
      actorRole: "super_admin",
      action: "RESET_PASSWORD_VIA_EMAIL",
      target: rootEmail,
    });
    return { email: rootEmail };
  }

  const user = usersStore.find((u) => u.email === record.email);
  if (!user || user.status === "ARCHIVED") {
    throw new Error("Account is no longer active.");
  }

  user.passwordHash = hashPassword(params.newPassword);
  user.tokenVersion += 1;
  recordUserActivity({
    actorEmail: user.email,
    actorName: user.name,
    actorRole: "staff",
    action: "RESET_PASSWORD_VIA_EMAIL",
    target: user.email,
  });

  return { email: user.email };
}

export function updateOwnProfile(params: {
  email: string;
  role: AdminRole;
  fullName: string;
  bio: string;
  newPassword?: string;
}): number {
  if (params.role === "super_admin") {
    rootProfile.name = params.fullName.trim();
    rootProfile.bio = params.bio.trim();
    if (params.newPassword) {
      rootProfile.passwordOverride = params.newPassword;
      rootProfile.tokenVersion += 1;
    }
    return rootProfile.tokenVersion;
  }

  const user = usersStore.find((u) => u.email === params.email);
  if (!user) throw new Error("User not found.");
  user.name = params.fullName.trim();
  user.bio = params.bio.trim();
  if (params.newPassword) {
    user.passwordHash = hashPassword(params.newPassword);
    user.tokenVersion += 1;
  }
  return user.tokenVersion;
}

export function adminManageStaff(params: {
  targetEmail: string;
  action: "update_permissions" | "reset_password" | "archive" | "unarchive" | "delete";
  permissions?: StaffPermissions;
  tempPassword?: string;
}): void {
  const email = params.targetEmail.trim().toLowerCase();
  if (email === getRootAdminEmail() && params.action !== "reset_password") {
    throw new Error("Cannot archive or delete the overall super admin.");
  }

  if (email === getRootAdminEmail() && params.action === "reset_password") {
    if (!params.tempPassword || params.tempPassword.length < 10) {
      throw new Error("Password must be at least 10 characters.");
    }
    rootProfile.passwordOverride = params.tempPassword;
    rootProfile.tokenVersion += 1;
    return;
  }

  const idx = usersStore.findIndex((u) => u.email === email);
  if (idx < 0) throw new Error("Staff account not found.");

  switch (params.action) {
    case "update_permissions":
      if (params.permissions) usersStore[idx].permissions = params.permissions;
      break;
    case "reset_password":
      if (!params.tempPassword || params.tempPassword.length < 10) {
        throw new Error("Temporary password must be at least 10 characters.");
      }
      usersStore[idx].passwordHash = hashPassword(params.tempPassword);
      usersStore[idx].tokenVersion += 1;
      break;
    case "archive":
      usersStore[idx].status = "ARCHIVED";
      usersStore[idx].tokenVersion += 1;
      break;
    case "unarchive":
      usersStore[idx].status = "ACTIVE";
      break;
    case "delete":
      usersStore.splice(idx, 1);
      break;
  }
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
    timestamp: new Date().toISOString(),
  };
  activityStore.unshift(entry);
  if (activityStore.length > 500) activityStore.pop();
  return entry;
}

export interface TeamMemberRecord {
  email: string;
  name: string;
  bio: string;
  role: AdminRole;
  permissions: StaffPermissions;
  status: "ACTIVE" | "INVITED" | "ARCHIVED";
}

export function listTeamMembers(): TeamMemberRecord[] {
  const rootEmail = getRootAdminEmail();
  const activeOrArchived: TeamMemberRecord[] = usersStore.map((u) => ({
    email: u.email,
    name: u.name,
    bio: u.bio,
    role: "staff",
    permissions: u.permissions,
    status: u.status,
  }));

  const pendingInvites: TeamMemberRecord[] = invitesStore
    .filter((i) => !i.used && Date.now() <= i.expiresAt)
    .map((i) => ({
      email: i.email,
      name: "Pending Acceptance",
      bio: "",
      role: "staff",
      permissions: i.permissions,
      status: "INVITED",
    }));

  return [
    {
      email: rootEmail,
      name: rootProfile.name,
      bio: rootProfile.bio,
      role: "super_admin",
      permissions: SUPER_ADMIN_PERMISSIONS,
      status: "ACTIVE",
    },
    ...activeOrArchived,
    ...pendingInvites,
  ];
}

export function listUserActivities(): UserActivityEntry[] {
  return [...activityStore];
}

export function addIncomingQuote(
  quote: Omit<
    StoredQuote,
    "status" | "handledByEmail" | "handledByName" | "handledAt" | "notes" | "createdAt"
  >
): StoredQuote {
  const entry: StoredQuote = {
    ...quote,
    status: "pending",
    handledByEmail: null,
    handledByName: null,
    handledAt: null,
    notes: "",
    createdAt: new Date().toISOString(),
  };
  quotesStore.unshift(entry);
  return entry;
}

export function listQuotesForSession(session: AdminSession): StoredQuote[] {
  if (session.role === "super_admin") return [...quotesStore];
  if (!session.permissions.canHandleQuotes) return [];
  if (session.permissions.salesQuoteScope === "all") return [...quotesStore];
  return quotesStore.filter((q) => q.handledByEmail === session.email);
}

export function updateQuoteStatus(params: {
  rfqRef: string;
  status: "pending" | "handled";
  notes?: string;
  actor: AdminSession;
}): StoredQuote {
  const quote = quotesStore.find((q) => q.rfqRef === params.rfqRef);
  if (!quote) throw new Error("Quote not found.");

  if (
    params.actor.role === "staff" &&
    params.actor.permissions.salesQuoteScope === "assigned_only" &&
    quote.handledByEmail !== params.actor.email
  ) {
    throw new Error("Forbidden: quote is not assigned to your account.");
  }

  quote.status = params.status;
  if (params.notes !== undefined) quote.notes = params.notes;
  if (params.status === "handled") {
    quote.handledByEmail = params.actor.email;
    quote.handledByName = params.actor.name;
    quote.handledAt = new Date().toISOString();
  } else {
    quote.handledByEmail = null;
    quote.handledByName = null;
    quote.handledAt = null;
  }
  return quote;
}

export function listAdminProducts(): ProductFactSheet[] {
  return [...productsStore];
}

export function upsertAdminProduct(
  product: ProductFactSheet
): { product: ProductFactSheet; persistence: PersistenceWriteResult } {
  const idx = productsStore.findIndex((p) => p.slug === product.slug);
  if (idx >= 0) productsStore[idx] = product;
  else productsStore.unshift(product);
  const persistence = persistCmsSnapshot();
  return { product, persistence };
}

export function deleteAdminProduct(
  slug: string
): { deleted: boolean; persistence: PersistenceWriteResult } {
  const idx = productsStore.findIndex((p) => p.slug === slug);
  if (idx < 0) return { deleted: false, persistence: { ok: true } };
  productsStore.splice(idx, 1);
  const persistence = persistCmsSnapshot();
  return { deleted: true, persistence };
}

export function listAllArticles(): EditorialArticle[] {
  return [...articlesStore];
}

export function getArticleBySlug(slug: string): EditorialArticle | undefined {
  return articlesStore.find((a) => a.slug === slug);
}

export function getArticleBySlugOrLegacy(slug: string): {
  article: EditorialArticle;
  isLegacyRedirect: boolean;
} | undefined {
  return resolveArticleBySlugOrLegacy(articlesStore, slug);
}

export function upsertArticle(
  incoming: EditorialArticle
): {
  article: EditorialArticle;
  shouldBroadcastSocial: boolean;
  persistence: PersistenceWriteResult;
} {
  const slugConflict = articlesStore.find(
    (a) =>
      a.id !== incoming.id &&
      (a.slug === incoming.slug || a.legacySlugs?.includes(incoming.slug))
  );
  if (slugConflict) {
    throw new Error(`An article with slug "${incoming.slug}" already exists.`);
  }

  const idx = articlesStore.findIndex((a) => a.id === incoming.id);
  const existing = idx >= 0 ? articlesStore[idx] : undefined;
  const prevStatus = existing ? existing.status : null;

  const normalizedIncoming = mergeArticleLegacySlugs(existing, incoming);

  const { updated, shouldBroadcastSocial } = applyIdempotentSocialPublish(
    prevStatus,
    normalizedIncoming,
    new Date().toISOString()
  );

  if (idx >= 0) articlesStore[idx] = updated;
  else articlesStore.unshift(updated);

  const persistence = persistCmsSnapshot();
  return { article: updated, shouldBroadcastSocial, persistence };
}

export function deleteArticle(
  id: string
): { deleted: boolean; article?: EditorialArticle; persistence: PersistenceWriteResult } {
  const idx = articlesStore.findIndex((a) => a.id === id);
  if (idx < 0) return { deleted: false, persistence: { ok: true } };
  const [removed] = articlesStore.splice(idx, 1);
  const persistence = persistCmsSnapshot();
  return { deleted: true, article: removed, persistence };
}

export function listDynamicPages(): DynamicPage[] {
  return structuredClone(pagesStore);
}

export function getDynamicPageBySlug(slug: string): DynamicPage | undefined {
  const clean = slug.trim().toLowerCase();
  const found = pagesStore.find((p) => p.slug === clean);
  return found ? structuredClone(found) : undefined;
}

export function upsertDynamicPage(
  incoming: DynamicPage
): { page: DynamicPage; persistence: PersistenceWriteResult } {
  const slugConflict = pagesStore.find(
    (p) => p.id !== incoming.id && p.slug === incoming.slug
  );
  if (slugConflict) {
    throw new Error(`A page with slug "/${incoming.slug}" already exists.`);
  }

  const saved: DynamicPage = {
    ...structuredClone(incoming),
    updatedAt: new Date().toISOString(),
  };
  const idx = pagesStore.findIndex((p) => p.id === saved.id);
  if (idx >= 0) pagesStore[idx] = saved;
  else pagesStore.unshift(saved);

  const persistence = persistCmsSnapshot();
  return { page: saved, persistence };
}

export function deleteDynamicPage(
  id: string
): { deleted: boolean; page?: DynamicPage; persistence: PersistenceWriteResult } {
  const idx = pagesStore.findIndex((p) => p.id === id);
  if (idx < 0) return { deleted: false, persistence: { ok: true } };
  const [removed] = pagesStore.splice(idx, 1);
  const persistence = persistCmsSnapshot();
  return { deleted: true, page: removed, persistence };
}

export function recordArticleView(articleId: string, sessionHash: string): void {
  const nowMs = Date.now();
  const todayUtc = new Date(nowMs).toISOString().slice(0, 10);
  const recentExists = viewsStore.some(
    (v) =>
      v.articleId === articleId &&
      v.sessionHash === sessionHash &&
      new Date(v.viewedAtMs).toISOString().slice(0, 10) === todayUtc
  );
  if (!recentExists) {
    viewsStore.push({ articleId, sessionHash, viewedAtMs: nowMs });
    const art = articlesStore.find((a) => a.id === articleId);
    if (art) art.viewCountTotal += 1;
  }
}

export function listArticleViews(): ArticleViewRecord[] {
  return [...viewsStore];
}

export function recordSitePageview(path: string, sessionHash: string): void {
  const cleanPath = path.startsWith("/") ? path.slice(0, 120) : "/";
  const nowMs = Date.now();
  const todayUtc = new Date(nowMs).toISOString().slice(0, 10);
  const duplicateToday = pageviewsStore.some(
    (p) =>
      p.path === cleanPath &&
      p.sessionHash === sessionHash &&
      new Date(p.viewedAtMs).toISOString().slice(0, 10) === todayUtc
  );
  if (!duplicateToday) {
    pageviewsStore.push({ path: cleanPath, sessionHash, viewedAtMs: nowMs });
    if (pageviewsStore.length > 5000) pageviewsStore.shift();
  }
}

export function recordSiteSearch(query: string, resultsCount: number): void {
  const clean = query.trim().toLowerCase().slice(0, 80);
  if (!clean) return;
  searchesStore.push({ query: clean, resultsCount, searchedAtMs: Date.now() });
  if (searchesStore.length > 2000) searchesStore.shift();
}

export function getSiteTrafficMetrics(nowMs: number): SiteTrafficMetrics {
  const cutoff7d = nowMs - 7 * DAY_MS;
  const cutoff30d = nowMs - 30 * DAY_MS;

  const views7d = pageviewsStore.filter(
    (v) => v.viewedAtMs >= cutoff7d && v.viewedAtMs <= nowMs
  );
  const views30d = pageviewsStore.filter(
    (v) => v.viewedAtMs >= cutoff30d && v.viewedAtMs <= nowMs
  );

  const visitors7d = new Set(views7d.map((v) => v.sessionHash)).size;
  const visitors30d = new Set(views30d.map((v) => v.sessionHash)).size;

  const dailySeries: Array<{ label: string; views: number }> = [];
  for (let d = 13; d >= 0; d--) {
    const dayStart = nowMs - d * DAY_MS;
    const isoDay = new Date(dayStart).toISOString().slice(0, 10);
    const count = views30d.filter(
      (v) => new Date(v.viewedAtMs).toISOString().slice(0, 10) === isoDay
    ).length;
    dailySeries.push({ label: isoDay.slice(5), views: count });
  }

  const pageCounts = new Map<string, number>();
  for (const v of views30d) {
    pageCounts.set(v.path, (pageCounts.get(v.path) ?? 0) + 1);
  }
  const topPages = Array.from(pageCounts.entries())
    .map(([path, views]) => ({ path, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  const searchCounts = new Map<string, number>();
  for (const s of searchesStore) {
    if (s.searchedAtMs >= cutoff30d) {
      searchCounts.set(s.query, (searchCounts.get(s.query) ?? 0) + 1);
    }
  }
  const topSearches = Array.from(searchCounts.entries())
    .map(([query, count]) => ({ query, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    visitors7d,
    visitors30d,
    pageviews7d: views7d.length,
    pageviews30d: views30d.length,
    dailySeries,
    topPages,
    topSearches,
    quoteTotal: quotesStore.length,
    quoteWhatsapp: quotesStore.filter((q) => q.channel === "whatsapp").length,
    quoteEmail: quotesStore.filter((q) => q.channel === "email").length,
  };
}

export function getSiteConfig(): SiteConfig {
  return {
    ...structuredClone(DEFAULT_SITE_CONFIG),
    ...structuredClone(siteConfigStore),
  };
}

export function updateSiteConfig(
  patch: Partial<SiteConfig>
): { siteConfig: SiteConfig; persistence: PersistenceWriteResult } {
  Object.assign(siteConfigStore, structuredClone(patch));
  const persistence = persistCmsSnapshot();
  return { siteConfig: getSiteConfig(), persistence };
}