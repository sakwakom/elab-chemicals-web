export type AdminRole = "super_admin" | "staff";

export type WriterPublishMode = "requires_approval" | "direct_publish";
export type SalesQuoteScope = "all" | "assigned_only";
export type ArticleStatus = "draft" | "pending_approval" | "published";

export interface StaffPermissions {
  canEditCatalog: boolean;
  canHandleQuotes: boolean;
  salesQuoteScope: SalesQuoteScope;
  isArticleWriter: boolean;
  writerPublishMode: WriterPublishMode;
}

export const DEFAULT_STAFF_PERMISSIONS: StaffPermissions = {
  canEditCatalog: false,
  canHandleQuotes: false,
  salesQuoteScope: "assigned_only",
  isArticleWriter: false,
  writerPublishMode: "requires_approval",
};

export const SUPER_ADMIN_PERMISSIONS: StaffPermissions = {
  canEditCatalog: true,
  canHandleQuotes: true,
  salesQuoteScope: "all",
  isArticleWriter: true,
  writerPublishMode: "direct_publish",
};

export interface RbacActor {
  role: AdminRole;
  status?: "ACTIVE" | "ARCHIVED";
  permissions: StaffPermissions;
}

export type AdminCapability =
  | "catalog:write"
  | "quotes:view"
  | "quotes:handle"
  | "articles:write"
  | "articles:publish"
  | "articles:feature"
  | "site:manage"
  | "users:manage";

export function hasCapability(actor: RbacActor, cap: AdminCapability): boolean {
  if (actor.status === "ARCHIVED") return false;
  if (actor.role === "super_admin") return true;

  switch (cap) {
    case "catalog:write":
      return actor.permissions.canEditCatalog;
    case "quotes:view":
    case "quotes:handle":
      return actor.permissions.canHandleQuotes;
    case "articles:write":
      return actor.permissions.isArticleWriter;
    case "articles:publish":
      return (
        actor.permissions.isArticleWriter &&
        actor.permissions.writerPublishMode === "direct_publish"
      );
    case "articles:feature":
    case "site:manage":
    case "users:manage":
      return false;
  }
}

export function canTransitionArticleStatus(
  actor: RbacActor,
  targetStatus: ArticleStatus
): boolean {
  if (!hasCapability(actor, "articles:write")) return false;
  if (targetStatus === "published") {
    return hasCapability(actor, "articles:publish");
  }
  return true;
}