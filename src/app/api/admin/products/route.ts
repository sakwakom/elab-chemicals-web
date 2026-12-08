import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  deleteAdminProduct,
  getAdminSession,
  listAdminProducts,
  recordUserActivity,
  upsertAdminProduct,
} from "@/features/admin/auth-store";
import { isSafeMediaUrl } from "@/features/admin/editorial";
import { hasCapability } from "@/features/admin/rbac";
import { ProductFactSheetSchema } from "@/features/catalog/schema";

export async function GET() {
  const session = await getAdminSession();
  if (!session || !hasCapability(session, "catalog:write")) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }
  return NextResponse.json({ ok: true, products: listAdminProducts() });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session || !hasCapability(session, "catalog:write")) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = ProductFactSheetSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid product data." },
        { status: 400 }
      );
    }

    const cleanImages = (parsed.data.imageUrls ?? [])
      .map((u) => u.trim())
      .filter(Boolean);

    for (const imgUrl of cleanImages) {
      if (!isSafeMediaUrl(imgUrl)) {
        return NextResponse.json(
          { ok: false, error: `Invalid product image URL: "${imgUrl}"` },
          { status: 400 }
        );
      }
    }

    const cleanSds = parsed.data.sdsUrl?.trim() || null;
    if (cleanSds && !isSafeMediaUrl(cleanSds)) {
      return NextResponse.json(
        { ok: false, error: "Invalid SDS PDF URL." },
        { status: 400 }
      );
    }

    const cleanTds = parsed.data.tdsPdfUrl?.trim() || null;
    if (cleanTds && !isSafeMediaUrl(cleanTds)) {
      return NextResponse.json(
        { ok: false, error: "Invalid TDS PDF URL." },
        { status: 400 }
      );
    }

    const saved = upsertAdminProduct({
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
    return NextResponse.json({ ok: true, product: saved, products: listAdminProducts() });
  } catch {
    return NextResponse.json({ ok: false, error: "Unable to save product." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session || !hasCapability(session, "catalog:write")) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as { slug?: unknown };
    const slug = typeof body.slug === "string" ? body.slug.trim() : "";
    if (!slug) {
      return NextResponse.json({ ok: false, error: "Product slug is required." }, { status: 400 });
    }

    const deleted = deleteAdminProduct(slug);
    if (!deleted) {
      return NextResponse.json({ ok: false, error: "Product not found." }, { status: 404 });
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
    return NextResponse.json({ ok: true, products: listAdminProducts() });
  } catch {
    return NextResponse.json({ ok: false, error: "Unable to delete product." }, { status: 500 });
  }
}