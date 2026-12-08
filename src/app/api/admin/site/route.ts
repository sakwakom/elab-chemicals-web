import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getAdminSession,
  recordUserActivity,
  updateSiteConfig,
} from "@/features/admin/auth-store";
import { isSafeMediaUrl } from "@/features/admin/editorial";
import { extractGoogleMapEmbedUrl } from "@/features/media/validation";

const safeUrlOrEmpty = z
  .string()
  .trim()
  .refine((v) => v === "" || isSafeMediaUrl(v), {
    message: "Media URL must start with / or https://.",
  });

const BranchSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1, "Each branch must have a name."),
  address: z.string().trim().max(300),
  city: z.string().trim().max(120),
  phone: z.string().trim().max(40),
  email: z.string().trim().email("Enter a valid branch email.").or(z.literal("")),
  googleMapEmbedUrl: z.string().trim().optional().default(""),
});

const CategorySchema = z.object({
  id: z.string().trim().min(1),
  slug: z.string().trim().min(1),
  name: z.string().trim().min(1),
  group: z.enum(["HYGIENE & KITCHEN", "INDUSTRIAL & SPECIALTY"]),
  division: z.string().trim().min(1),
  description: z.string().trim().max(300),
  imageUrl: safeUrlOrEmpty.optional(),
  imageAlt: z.string().trim().max(200).optional(),
});

const HeroSlideSchema = z.object({
  id: z.string().trim().min(1),
  badge: z.string().trim().min(1).max(80),
  headline: z.string().trim().min(3).max(240),
  subheadline: z.string().trim().min(3).max(500),
  primaryCtaLabel: z.string().trim().min(1).max(80),
  primaryCtaHref: z.string().trim().min(1).max(200),
  secondaryCtaLabel: z.string().trim().min(1).max(80),
  secondaryCtaHref: z.string().trim().min(1).max(200),
  visualTag: z.string().trim().max(80),
  imageSrc: z.string().trim().refine((v) => isSafeMediaUrl(v), {
    message: "Hero slide image must be a valid /images/... or https://... URL.",
  }),
  imageAlt: z.string().trim().max(200),
});

const NavSubSubSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1).max(80),
  href: z.string().trim().min(1).max(200),
});

const NavSubSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1).max(80),
  description: z.string().trim().max(160).optional(),
  href: z.string().trim().min(1).max(200),
  group: z.string().trim().max(60).optional(),
  icon: z.string().trim().max(40).optional(),
  children: z.array(NavSubSubSchema).optional(),
});

const NavMenuItemSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1).max(60),
  href: z.string().trim().min(1).max(200),
  eyebrow: z.string().trim().max(60).optional(),
  summary: z.string().trim().max(260).optional(),
  ctaLabel: z.string().trim().max(60).optional(),
  ctaHref: z.string().trim().max(200).optional(),
  subItems: z.array(NavSubSchema).optional(),
});

const SpotlightSchema = z.object({
  categorySlug: z.string().trim().min(1),
  type: z.enum(["product", "article"]),
  targetSlug: z.string().trim().min(1),
});

const SiteConfigPatchSchema = z
  .object({
    logoUrl: safeUrlOrEmpty.optional(),
    heroHeadline: z.string().trim().min(3).max(240).optional(),
    heroSubheadline: z.string().trim().min(3).max(600).optional(),
    heroSlides: z.array(HeroSlideSchema).min(1).max(8).optional(),
    homeAboutImageUrl: safeUrlOrEmpty.optional(),
    homeAboutImageAlt: z.string().trim().max(200).optional(),
    aboutStory: z.string().trim().min(3).max(2500).optional(),
    aboutHeroImageUrl: safeUrlOrEmpty.optional(),
    aboutHeroImageAlt: z.string().trim().max(200).optional(),
    aboutStoryImageUrl: safeUrlOrEmpty.optional(),
    aboutStoryImageAlt: z.string().trim().max(200).optional(),
    codeOfConductPdfUrl: safeUrlOrEmpty.nullable().optional(),
    gaMeasurementId: z.string().trim().max(40).optional(),
    primaryPhone: z.string().trim().min(5).max(40).optional(),
    primaryEmail: z.string().trim().email().optional(),
    whatsappNumber: z.string().trim().min(7).max(20).optional(),
    branches: z.array(BranchSchema).optional(),
    categories: z.array(CategorySchema).optional(),
    menuSpotlights: z.array(SpotlightSchema).optional(),
    navMenu: z.array(NavMenuItemSchema).min(1).optional(),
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

    const patchData = { ...parsed.data };

    // Normalize & validate any pasted Google Maps <iframe> snippets on branches
    if (patchData.branches) {
      const normalizedBranches = [];
      for (const br of patchData.branches) {
        const rawMap = br.googleMapEmbedUrl?.trim() ?? "";
        if (!rawMap) {
          normalizedBranches.push({ ...br, googleMapEmbedUrl: "" });
        } else {
          const validEmbed = extractGoogleMapEmbedUrl(rawMap);
          if (!validEmbed) {
            return NextResponse.json(
              {
                ok: false,
                error: `Branch "${br.name}": Google Map must be a valid Google Maps embed URL or <iframe> code.`,
              },
              { status: 400 }
            );
          }
          normalizedBranches.push({ ...br, googleMapEmbedUrl: validEmbed });
        }
      }
      patchData.branches = normalizedBranches;
    }

    const updated = updateSiteConfig(patchData);

    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: "super_admin",
      action: "UPDATED_SITE_CONFIG",
      target: "Menus, Images, Map or Site Settings",
    });

    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/products");
    revalidatePath("/contact");
    return NextResponse.json({ ok: true, siteConfig: updated });
  } catch {
    return NextResponse.json({ ok: false, error: "Update failed." }, { status: 500 });
  }
}