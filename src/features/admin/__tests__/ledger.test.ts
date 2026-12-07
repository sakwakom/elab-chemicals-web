import fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { ProductFactSheet } from "../../catalog/schema";
import {
  applyIdempotentSocialPublish,
  canActorMutateArticle,
  countTrendingViews,
  getSidebarProductsForArticle,
  getSimilarArticles,
  isAllowedSocialEmbedUrl,
  isSafeMediaUrl,
  SIXTY_DAYS_MS,
  validateArticleForPublish,
  type EditorialArticle,
} from "../editorial";
import { AppendOnlyLedger } from "../ledger";
import {
  canTransitionArticleStatus,
  DEFAULT_STAFF_PERMISSIONS,
  hasCapability,
  SUPER_ADMIN_PERMISSIONS,
  type ArticleStatus,
  type RbacActor,
} from "../rbac";

describe("Five-Rule Append-Only Ledger", () => {
  it("enforces balanced postings, monotonic seqIds, and append-only reversals", () => {
    const ledger = new AppendOnlyLedger();
    for (let i = 1; i <= 50; i++) {
      const amount = BigInt(i * 5000);
      ledger.postTransaction({
        txGroupId: `tx-${i}`,
        eventType: "SAMPLE_ALLOCATION",
        actorRole: "super_admin",
        referenceId: `RFQ-${1000 + i}`,
        postings: [
          { accountCode: "THIKA_STOCK", direction: "CREDIT", amountScaled: amount },
          { accountCode: "CLIENT_SAMPLE", direction: "DEBIT", amountScaled: amount },
        ],
      });
    }

    const before = ledger.getAll().length;
    ledger.reverseTransaction("tx-1", "super_admin", "tx-rev-1");
    const all = ledger.getAll();
    expect(all.length).toBe(before + 2);

    let debits = BigInt(0);
    let credits = BigInt(0);
    for (let idx = 0; idx < all.length; idx++) {
      if (idx > 0) expect(all[idx].seqId > all[idx - 1].seqId).toBe(true);
      if (all[idx].direction === "DEBIT") debits += all[idx].amountScaled;
      else credits += all[idx].amountScaled;
    }
    expect(debits).toBe(credits);
  });

  it("rejects unbalanced transactions", () => {
    const ledger = new AppendOnlyLedger();
    expect(() =>
      ledger.postTransaction({
        txGroupId: "bad-tx",
        eventType: "SAMPLE_ALLOCATION",
        actorRole: "super_admin",
        referenceId: "RFQ-9999",
        postings: [
          { accountCode: "A", direction: "DEBIT", amountScaled: BigInt(100) },
          { accountCode: "B", direction: "CREDIT", amountScaled: BigInt(99) },
        ],
      })
    ).toThrow(/Unbalanced transaction/);
  });
});

describe("Editorial & RBAC Property-Based Invariants (fast-check)", () => {
  it("Property 1 (I1): Two-tier authorization safety across arbitrary staff permission tuples", () => {
    fc.assert(
      fc.property(
        fc.constantFrom<"super_admin" | "staff">("super_admin", "staff"),
        fc.boolean(),
        fc.constantFrom<"requires_approval" | "direct_publish">(
          "requires_approval",
          "direct_publish"
        ),
        fc.constantFrom<"ACTIVE" | "ARCHIVED">("ACTIVE", "ARCHIVED"),
        (role, isArticleWriter, writerPublishMode, status) => {
          const actor: RbacActor = {
            role,
            status,
            permissions:
              role === "super_admin"
                ? SUPER_ADMIN_PERMISSIONS
                : { ...DEFAULT_STAFF_PERMISSIONS, isArticleWriter, writerPublishMode },
          };

          if (status === "ARCHIVED") {
            expect(hasCapability(actor, "articles:write")).toBe(false);
            expect(canTransitionArticleStatus(actor, "published")).toBe(false);
            return;
          }

          if (role === "staff" && !isArticleWriter) {
            expect(canTransitionArticleStatus(actor, "draft")).toBe(false);
            expect(canTransitionArticleStatus(actor, "published")).toBe(false);
          }

          if (
            role === "staff" &&
            isArticleWriter &&
            writerPublishMode === "requires_approval"
          ) {
            expect(canTransitionArticleStatus(actor, "pending_approval")).toBe(true);
            expect(canTransitionArticleStatus(actor, "published")).toBe(false);
          }

          if (
            role === "super_admin" ||
            (isArticleWriter && writerPublishMode === "direct_publish")
          ) {
            expect(canTransitionArticleStatus(actor, "published")).toBe(true);
          }
        }
      )
    );
  });

  it("Property 1b (I1 Ownership & Live Lock): Staff writers cannot overwrite others or unpublish live guides", () => {
    fc.assert(
      fc.property(
        fc.constantFrom<"super_admin" | "staff">("super_admin", "staff"),
        fc.constantFrom<"requires_approval" | "direct_publish">(
          "requires_approval",
          "direct_publish"
        ),
        fc.constantFrom("alice@elab.com", "bob@elab.com"),
        fc.constantFrom("alice@elab.com", "bob@elab.com"),
        fc.constantFrom<ArticleStatus>("draft", "pending_approval", "published"),
        fc.constantFrom<ArticleStatus>("draft", "pending_approval", "published"),
        (role, writerPublishMode, actorEmail, ownerEmail, existingStatus, targetStatus) => {
          const actor: RbacActor = {
            role,
            status: "ACTIVE",
            permissions:
              role === "super_admin"
                ? SUPER_ADMIN_PERMISSIONS
                : { ...DEFAULT_STAFF_PERMISSIONS, isArticleWriter: true, writerPublishMode },
          };

          const result = canActorMutateArticle(
            actor,
            actorEmail,
            { authorEmail: ownerEmail, status: existingStatus },
            targetStatus
          );

          if (role === "super_admin") {
            expect(result.ok).toBe(true);
            return;
          }

          if (actorEmail !== ownerEmail) {
            expect(result.ok).toBe(false);
            return;
          }

          if (
            writerPublishMode === "requires_approval" &&
            (existingStatus === "published" || targetStatus === "published")
          ) {
            expect(result.ok).toBe(false);
          } else {
            expect(result.ok).toBe(true);
          }
        }
      )
    );
  });

  it("Property 2 (I2 & I3): Self-exclusion, max 3 similar articles, max 4 sidebar products", () => {
    const sample: EditorialArticle = {
      id: "a1",
      title: "Test",
      slug: "test",
      excerpt: "Short",
      heroImageUrl: "/images/elab-logo.jpg",
      categorySlug: "cip-sip-sanitizers",
      tags: ["dairy", "biofilm"],
      relatedProductSlugs: [],
      blocks: [],
      status: "published",
      isFeatured: false,
      featuredForMenu: false,
      authorEmail: "a@b.com",
      authorName: "A",
      approvedByEmail: null,
      publishedAt: "2026-12-01T00:00:00Z",
      socialPublishedAt: null,
      viewCountTotal: 0,
    };

    const sampleProduct: ProductFactSheet = {
      slug: "p0",
      code: "72000",
      canonicalName: "Product 0",
      searchAliases: [],
      categoryId: "cip-sip-sanitizers",
      categoryLabel: "CIP & SIP Sanitizers",
      tags: ["dairy"],
      shortSummary: "Summary",
      activeChemistry: "Alkaline",
      applicationMode: "Concentrate (On-Site Dosing Validation)",
      keyBenefits: ["Clean"],
      applications: [],
      safeSurfaces: ["Stainless Steel"],
      avoidSurfaces: [],
      packSizes: ["20Ltrs"],
      ppeSummary: "Gloves",
      storageNote: "Cool",
      sdsUrl: null,
    };

    fc.assert(
      fc.property(fc.integer({ min: -5, max: 25 }), (fuzzedLimit) => {
        const pool = Array.from({ length: 12 }, (_, idx) => ({
          ...sample,
          id: idx === 0 ? "a1" : `a${idx + 1}`,
          slug: `s${idx}`,
          tags: idx % 2 === 0 ? ["dairy"] : ["brewery"],
        }));
        const similar = getSimilarArticles(sample, pool, fuzzedLimit);
        expect(similar.length).toBeLessThanOrEqual(3);
        expect(similar.some((x) => x.id === sample.id)).toBe(false);

        const productPool = Array.from({ length: 10 }, (_, idx) => ({
          ...sampleProduct,
          slug: `p-${idx}`,
          code: `7200${idx}`,
        }));
        const sidebar = getSidebarProductsForArticle(sample, productPool, fuzzedLimit);
        expect(sidebar.length).toBeLessThanOrEqual(4);
      })
    );
  });

  it("Property 2b (I2 Media & Tag Safety): Rejects unsafe heroImageUrl and whitespace-only tags", () => {
    fc.assert(
      fc.property(
        fc.constantFrom(
          "",
          "   ",
          "javascript:alert(1)",
          "data:text/html,<script>alert(1)</script>",
          "http://insecure.example.com/img.png",
          "//evil.example.com/img.png"
        ),
        (badUrl) => {
          expect(isSafeMediaUrl(badUrl)).toBe(false);
          expect(
            validateArticleForPublish({
              title: "Valid Title",
              heroImageUrl: badUrl,
              categorySlug: "cip-sip-sanitizers",
              tags: ["dairy"],
              excerpt: "Valid excerpt",
            })
          ).not.toBeNull();
        }
      )
    );

    expect(isSafeMediaUrl("/images/elab-logo.jpg")).toBe(true);
    expect(isSafeMediaUrl("https://elabchemicals.com/images/hero.webp")).toBe(true);
    expect(
      validateArticleForPublish({
        title: "Valid Title",
        heroImageUrl: "/images/elab-logo.jpg",
        categorySlug: "cip-sip-sanitizers",
        tags: ["", "   "],
        excerpt: "Valid excerpt",
      })
    ).not.toBeNull();
  });

  it("Property 3: Embed sanitizer only permits HTTPS YouTube/X/Facebook origins", () => {
    expect(isAllowedSocialEmbedUrl("https://www.youtube.com/watch?v=123")).toBe(true);
    expect(isAllowedSocialEmbedUrl("https://x.com/elab/status/1")).toBe(true);
    expect(isAllowedSocialEmbedUrl("javascript:alert(1)")).toBe(false);
    expect(isAllowedSocialEmbedUrl("http://youtube.com/watch?v=123")).toBe(false);
    expect(isAllowedSocialEmbedUrl("https://evil.example.com")).toBe(false);
  });

  it("Property 4 (I4) & I5: 60-day trending boundary & social broadcast idempotency", () => {
    const now = Date.UTC(2026, 11, 5);
    const views = [
      { articleId: "a1", sessionHash: "h1", viewedAtMs: now - SIXTY_DAYS_MS - 1 },
      { articleId: "a1", sessionHash: "h2", viewedAtMs: now - SIXTY_DAYS_MS + 1 },
    ];
    expect(countTrendingViews("a1", views, now)).toBe(1);

    const draft: EditorialArticle = {
      id: "a1",
      title: "T",
      slug: "t",
      excerpt: "E",
      heroImageUrl: "/h.jpg",
      categorySlug: "cip-sip-sanitizers",
      tags: ["dairy"],
      relatedProductSlugs: [],
      blocks: [],
      status: "published",
      isFeatured: false,
      featuredForMenu: false,
      authorEmail: "a@b.com",
      authorName: "A",
      approvedByEmail: null,
      publishedAt: null,
      socialPublishedAt: null,
      viewCountTotal: 0,
    };

    const first = applyIdempotentSocialPublish("pending_approval", draft, "2026-12-05T10:00:00Z");
    expect(first.shouldBroadcastSocial).toBe(true);
    const second = applyIdempotentSocialPublish("published", first.updated, "2026-12-05T11:00:00Z");
    expect(second.shouldBroadcastSocial).toBe(false);
  });
});