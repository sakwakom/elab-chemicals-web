import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  deleteArticle,
  listAllArticles,
  recordUserActivity,
  upsertArticle,
} from "@/features/admin/auth-store";
import {
  canActorMutateArticle,
  isAllowedSocialEmbedUrl,
  isSafeMediaUrl,
  validateArticleForPublish,
  type EditorialArticle,
} from "@/features/admin/editorial";
import { jsonError, withAdminAuth } from "@/features/admin/http";
import { hasCapability } from "@/features/admin/rbac";

const ArticleBlockSchema = z.discriminatedUnion("type", [
  z.object({
    id: z.string().min(1),
    type: z.literal("richtext"),
    heading: z.string().max(240).optional(),
    body: z.string().max(20000),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("image"),
    url: z.string().trim().refine(isSafeMediaUrl, {
      message: "Inline image URL must start with / or https://.",
    }),
    caption: z.string().max(300),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("social"),
    platform: z.enum(["x", "youtube", "facebook"]),
    url: z.string().trim().refine(isAllowedSocialEmbedUrl, {
      message: "Embed URL must be HTTPS from YouTube, X, or Facebook.",
    }),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("whatsapp"),
    ctaLabel: z.string().trim().min(1).max(160),
    prefilledMessage: z.string().max(500),
    phoneNumber: z.string().trim().max(20),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("product"),
    productSlug: z.string().trim().min(1).max(120),
  }),
]);

const ArticleInputSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(3),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens."),
  excerpt: z.string().trim().max(180),
  heroImageUrl: z.string().trim(),
  categorySlug: z.string().trim(),
  tags: z.array(z.string().trim()).transform((items) => items.filter(Boolean)),
  relatedProductSlugs: z.array(z.string().trim()).default([]),
  blocks: z.array(ArticleBlockSchema),
  status: z.enum(["draft", "pending_approval", "published"]),
  isFeatured: z.boolean().default(false),
  featuredForMenu: z.boolean().default(false),
});

export async function GET() {
  return withAdminAuth({ capability: "articles:write" }, async () => {
    return NextResponse.json({ ok: true, articles: listAllArticles() });
  });
}

export async function POST(request: Request) {
  return withAdminAuth({ capability: "articles:write" }, async (session) => {
    const body: unknown = await request.json();
    const parsed = ArticleInputSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, parsed.error.issues[0]?.message ?? "Invalid article.");
    }

    const existing = listAllArticles().find((a) => a.id === parsed.data.id);

    const authCheck = canActorMutateArticle(
      session,
      session.email,
      existing,
      parsed.data.status
    );
    if (!authCheck.ok) {
      return jsonError(403, authCheck.reason);
    }

    if (parsed.data.heroImageUrl && !isSafeMediaUrl(parsed.data.heroImageUrl)) {
      return jsonError(400, "Hero image URL must start with / or https://.");
    }

    if (parsed.data.status === "published") {
      const validationErr = validateArticleForPublish(parsed.data);
      if (validationErr) {
        return jsonError(400, validationErr);
      }
    }

    const canFeature = hasCapability(session, "articles:feature");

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

    try {
      const { article, shouldBroadcastSocial, persistence } = upsertArticle(payload);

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
        persisted: persistence.ok,
        persistenceError: persistence.error,
        articles: listAllArticles(),
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to save article.";
      return jsonError(message.includes("already exists") ? 409 : 500, message);
    }
  });
}

export async function DELETE(request: Request) {
  return withAdminAuth({ capability: "articles:write" }, async (session) => {
    const body = (await request.json()) as { id?: unknown };
    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!id) {
      return jsonError(400, "Article ID is required.");
    }

    const existing = listAllArticles().find((a) => a.id === id);
    if (!existing) {
      return jsonError(404, "Article not found.");
    }

    const authCheck = canActorMutateArticle(
      session,
      session.email,
      existing,
      existing.status
    );
    if (!authCheck.ok) {
      return jsonError(403, authCheck.reason);
    }

    const { deleted, article, persistence } = deleteArticle(id);
    if (!deleted || !article) {
      return jsonError(404, "Article not found.");
    }

    recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: session.role,
      action: "DELETED_ARTICLE",
      target: article.title,
    });

    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/news/${article.slug}`);

    return NextResponse.json({
      ok: true,
      persisted: persistence.ok,
      persistenceError: persistence.error,
      articles: listAllArticles(),
    });
  });
}