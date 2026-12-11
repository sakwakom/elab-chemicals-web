import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  deleteDynamicPage,
  listDynamicPages,
  recordUserActivity,
  upsertDynamicPage,
} from "@/features/admin/auth-store";
import { jsonError, withAdminAuth } from "@/features/admin/http";
import { DynamicPageSchema } from "@/features/admin/pages";

export async function GET() {
  return withAdminAuth({ superAdminOnly: true }, async () => {
    return NextResponse.json({ ok: true, pages: listDynamicPages() });
  });
}

export async function POST(request: Request) {
  return withAdminAuth({ superAdminOnly: true }, async (session) => {
    const body: unknown = await request.json();
    const parsed = DynamicPageSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid page data.");
    }

    try {
      const { page, persistence } = upsertDynamicPage(parsed.data);

      recordUserActivity({
        actorEmail: session.email,
        actorName: session.name,
        actorRole: "super_admin",
        action: page.status === "published" ? "PUBLISHED_PAGE" : "SAVED_PAGE_DRAFT",
        target: `/${page.slug} (${page.title})`,
      });

      revalidatePath(`/${page.slug}`);
      revalidatePath("/sitemap.xml");

      return NextResponse.json({
        ok: true,
        page,
        persisted: persistence.ok,
        persistenceError: persistence.error,
        pages: listDynamicPages(),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to save page.";
      return jsonError(msg.includes("already exists") ? 409 : 500, msg);
    }
  });
}

export async function DELETE(request: Request) {
  return withAdminAuth({ superAdminOnly: true }, async (session) => {
    const body = (await request.json()) as { id?: unknown };
    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id) return jsonError(400, "Page ID is required.");

    const { deleted, page, persistence } = deleteDynamicPage(id);
    if (!deleted || !page) return jsonError(404, "Page not found.");

    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: "super_admin",
      action: "DELETED_PAGE",
      target: `/${page.slug}`,
    });

    revalidatePath(`/${page.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({
      ok: true,
      persisted: persistence.ok,
      persistenceError: persistence.error,
      pages: listDynamicPages(),
    });
  });
}