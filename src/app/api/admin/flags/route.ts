import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  recordUserActivity,
  updateSiteConfig,
} from "@/features/admin/auth-store";
import { jsonError, withAdminAuth } from "@/features/admin/http";

const FlagSchema = z.object({
  blogEnabled: z.boolean(),
});

export async function POST(request: Request) {
  return withAdminAuth({ superAdminOnly: true }, async (session) => {
    const body: unknown = await request.json();
    const parsed = FlagSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, "Invalid blog flag payload.");
    }

    const { siteConfig, persistence } = updateSiteConfig({
      blogEnabled: parsed.data.blogEnabled,
    });

    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: "super_admin",
      action: "TOGGLED_BLOG_MENU",
      target: siteConfig.blogEnabled ? "Blog ON" : "Blog OFF",
    });

    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({
      ok: true,
      blogEnabled: siteConfig.blogEnabled,
      persisted: persistence.ok,
      persistenceError: persistence.error,
    });
  });
}