export type AdminRole = "SUPER_ADMIN" | "CATALOG_EDITOR" | "SALES_REP" | "VIEWER";

export type Permission =
  | "product:write"
  | "sds:upload"
  | "quote:read"
  | "quote:reply"
  | "blog:toggle"
  | "ledger:read";

export interface FeatureFlags {
  blogEnabled: boolean;
  analyticsWidgetEnabled: boolean;
  whatsappQuoteEnabled: boolean;
  emailQuoteEnabled: boolean;
}

const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  SUPER_ADMIN: [
    "product:write",
    "sds:upload",
    "quote:read",
    "quote:reply",
    "blog:toggle",
    "ledger:read",
  ],
  CATALOG_EDITOR: ["product:write", "sds:upload"],
  SALES_REP: ["quote:read", "quote:reply"],
  VIEWER: ["quote:read"],
};

export function canAccessFeature(params: {
  role: AdminRole;
  permission: Permission;
  feature?: keyof FeatureFlags;
  flags: FeatureFlags;
}): boolean {
  const hasRolePerm = ROLE_PERMISSIONS[params.role].includes(params.permission);
  if (!hasRolePerm) return false;
  if (params.feature && !params.flags[params.feature]) return false;
  return true;
}