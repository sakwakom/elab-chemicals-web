import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getAdminSession,
  listAllArticles,
  recordUserActivity,
  upsertArticle,
} from "@/features/admin/auth-store";
import {
  isAllowedSocialEmbedUrl,
  validateArticleForPublish,
  type EditorialArticle,
} from "@/features/admin/editorial";
import { canTransitionArticleStatus, hasCapability } from "@/features/admin/rbac";

const ArticleInputSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(3),
  slug: z.string().trim().min(2),
  excerpt: z.string().trim().max(180),
  heroImageUrl: z.string().trim(),
  categorySlug: z.string().trim(),
  tags: z.array(z.string()),
  relatedProductSlugs: z.array(z.string()).default([]),
  blocks: z.array(z.any()),
  status: z.enum(["draft", "pending_approval", "published"]),
  isFeatured: z.boolean().default(false),
  featuredForMenu: z.boolean().default(false),
});

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session || !hasCapability(session, "articles:write")) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = ArticleInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid article." },
        { status: 400 }
      );
    }

    // Invariant I1: Server enforces editorial authorization
    if (!canTransitionArticleStatus(session, parsed.data.status)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Your Staff Writer mode requires Super Admin approval before publishing live.",
        },
        { status: 403 }
      );
    }

    // Validate social embed URLs (Property 3)
    for (const blk of parsed.data.blocks) {
      if (blk?.type === "social" && !isAllowedSocialEmbedUrl(String(blk.url ?? ""))) {
        return NextResponse.json(
          { ok: false, error: "Embed URL must be HTTPS from YouTube, X, or Facebook." },
          { status: 400 }
        );
      }
    }

    // Invariant I2: Required Hero Image + Category + Tags on publish
    if (parsed.data.status === "published") {
      const validationErr = validateArticleForPublish(parsed.data);
      if (validationErr) {
        return NextResponse.json({ ok: false, error: validationErr }, { status: 400 });
      }
    }

    const canFeature = hasCapability(session, "articles:feature");
    const existing = listAllArticles().find((a) => a.id === parsed.data.id);

    const payload: EditorialArticle = {
      ...parsed.data,
      blocks: parsed.data.blocks,
      isFeatured: canFeature ? parsed.data.isFeatured : existing?.isFeatured ?? false,
      featuredForMenu: canFeature
        ? parsed.data.featuredForMenu
        : existing?.featuredForMenu ?? false,
      authorEmail: existing?.authorEmail ?? session.email,
      authorName: existing?.authorName ?? session.name,
      approvedByEmail:
        parsed.data.status === "published" && session.role === "super_admin"
          ? session.email
          : existing?.approvedByEmail ?? null,
      publishedAt: existing?.publishedAt ?? null,
      socialPublishedAt: existing?.socialPublishedAt ?? null,
      viewCountTotal: existing?.viewCountTotal ?? 0,
    };

    const { article, shouldBroadcastSocial } = upsertArticle(payload);

    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: session.role,
      action:
        article.status === "published"
          ? "PUBLISHED_ARTICLE"
          : article.status === "pending_approval"
          ? "SUBMITTED_ARTICLE_FOR_APPROVAL"
          : "SAVED_ARTICLE_DRAFT",
      target: article.title,
    });

    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/news/${article.slug}`);

    return NextResponse.json({
      ok: true,
      article,
      shouldBroadcastSocial,
      articles: listAllArticles(),
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Unable to save article." }, { status: 500 });
  }
}