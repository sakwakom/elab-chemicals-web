import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  getAdminSession,
  listAdminProducts,
  recordUserActivity,
  upsertAdminProduct,
} from "@/features/admin/auth-store";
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

    const saved = upsertAdminProduct(parsed.data);
    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: session.role,
      action: "SAVED_PRODUCT",
      target: `${saved.canonicalName} (${saved.code})`,
    });

    revalidatePath("/products");
    revalidatePath(`/products/${saved.slug}`);
    return NextResponse.json({ ok: true, product: saved, products: listAdminProducts() });
  } catch {
    return NextResponse.json({ ok: false, error: "Unable to save product." }, { status: 500 });
  }
}