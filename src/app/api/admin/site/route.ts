import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getAdminSession,
  recordUserActivity,
  updateSiteConfig,
} from "@/features/admin/auth-store";

const BranchSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1, "Each branch must have a name."),
  address: z.string().trim().max(300),
  city: z.string().trim().max(120),
  phone: z.string().trim().max(40),
  email: z.string().trim().email("Enter a valid branch email.").or(z.literal("")),
});

const CategorySchema = z.object({
  id: z.string().trim().min(1),
  slug: z.string().trim().min(1),
  name: z.string().trim().min(1),
  group: z.enum(["HYGIENE & KITCHEN", "INDUSTRIAL & SPECIALTY"]),
  division: z.string().trim().min(1),
  description: z.string().trim().max(300),
});

const SpotlightSchema = z.object({
  categorySlug: z.string().trim().min(1),
  type: z.enum(["product", "article"]),
  targetSlug: z.string().trim().min(1),
});

const SiteConfigPatchSchema = z
  .object({
    heroHeadline: z.string().trim().min(3).max(240).optional(),
    heroSubheadline: z.string().trim().min(3).max(600).optional(),
    aboutStory: z.string().trim().min(3).max(2500).optional(),
    primaryPhone: z.string().trim().min(5).max(40).optional(),
    primaryEmail: z.string().trim().email().optional(),
    whatsappNumber: z.string().trim().min(7).max(20).optional(),
    branches: z.array(BranchSchema).optional(),
    categories: z.array(CategorySchema).optional(),
    menuSpotlights: z.array(SpotlightSchema).optional(),
  })
  .strict();

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session || session.role !== "super_admin") {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = SiteConfigPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Invalid site configuration.",
        },
        { status: 400 }
      );
    }

    const updated = updateSiteConfig(parsed.data);

    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: "super_admin",
      action: "UPDATED_SITE_CONFIG",
      target: "Menus, Site Content or Branches",
    });

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/contact");
    return NextResponse.json({ ok: true, siteConfig: updated });
  } catch {
    return NextResponse.json({ ok: false, error: "Update failed." }, { status: 500 });
  }
}