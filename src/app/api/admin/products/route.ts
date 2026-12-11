import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  deleteAdminProduct,
  listAdminProducts,
  recordUserActivity,
  upsertAdminProduct,
} from "@/features/admin/auth-store";
import { isSafeMediaUrl } from "@/features/admin/editorial";
import { jsonError, withAdminAuth } from "@/features/admin/http";
import { ProductFactSheetSchema } from "@/features/catalog/schema";

export async function GET() {
  return withAdminAuth({ capability: "catalog:write" }, async () => {
    return NextResponse.json({ ok: true, products: listAdminProducts() });
  });
}

export async function POST(request: Request) {
  return withAdminAuth({ capability: "catalog:write" }, async (session) => {
    const body: unknown = await request.json();
    const parsed = ProductFactSheetSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid product data.");
    }

    const cleanImages = (parsed.data.imageUrls ?? [])
      .map((u) => u.trim())
      .filter(Boolean);

    for (const imgUrl of cleanImages) {
      if (!isSafeMediaUrl(imgUrl)) {
        return jsonError(400, `Invalid product image URL: "${imgUrl}"`);
      }
    }

    const cleanSds = parsed.data.sdsUrl?.trim() || null;
    if (cleanSds && !isSafeMediaUrl(cleanSds)) {
      return jsonError(400, "Invalid SDS PDF URL.");
    }

    const cleanTds = parsed.data.tdsPdfUrl?.trim() || null;
    if (cleanTds && !isSafeMediaUrl(cleanTds)) {
      return jsonError(400, "Invalid TDS PDF URL.");
    }

    const { product: saved, persistence } = upsertAdminProduct({
      ...parsed.data,
      imageUrls: cleanImages,
      sdsUrl: cleanSds,
      tdsPdfUrl: cleanTds,
    });

    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: session.role,
      action: "SAVED_PRODUCT",
      target: `${saved.canonicalName} (${saved.code})`,
    });

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${saved.slug}`);
    return NextResponse.json({
      ok: true,
      product: saved,
      persisted: persistence.ok,
      persistenceError: persistence.error,
      products: listAdminProducts(),
    });
  });
}

export async function DELETE(request: Request) {
  return withAdminAuth({ capability: "catalog:write" }, async (session) => {
    const body = (await request.json()) as { slug?: unknown };
    const slug = typeof body.slug === "string" ? body.slug.trim() : "";
    if (!slug) {
      return jsonError(400, "Product slug is required.");
    }

    const { deleted, persistence } = deleteAdminProduct(slug);
    if (!deleted) {
      return jsonError(404, "Product not found.");
    }

    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: session.role,
      action: "DELETED_PRODUCT",
      target: slug,
    });

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${slug}`);
    return NextResponse.json({
      ok: true,
      persisted: persistence.ok,
      persistenceError: persistence.error,
      products: listAdminProducts(),
    });
  });
}