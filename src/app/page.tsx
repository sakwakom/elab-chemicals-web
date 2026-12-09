import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { connection } from "next/server";
import {
  ArrowRight,
  Award,
  FlaskConical,
  Leaf,
} from "lucide-react";
import { CategoryCarousel } from "@/components/home/CategoryCarousel";
import { HeroSlider } from "@/components/home/HeroSlider";
import { WHY_CHOOSE_ELAB, type ValuePillar } from "@/components/home/home-data";
import { PageShellSkeleton } from "@/components/ui/Skeleton";
import {
  getServerNowMs,
  getSiteConfig,
  listAllArticles,
  listArticleViews,
} from "@/features/admin/auth-store";
import { getTrendingArticles } from "@/features/admin/editorial";

const MONTHS_UPPER = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

function formatMonthYear(iso: string | null): string {
  if (!iso) return "GUIDE";
  const match = /^(\d{4})-(\d{2})/.exec(iso);
  if (!match) return "GUIDE";
  const month = MONTHS_UPPER[Number(match[2]) - 1] ?? match[2];
  return `${month} ${match[1]}`;
}

function SlaSealIcon() {
  return (
    <svg
      viewBox="0 0 36 36"
      className="h-8 w-8"
      fill="none"
      aria-hidden="true"
    >
      {/* Serrated rosette seal matching SLA excellence badge */}
      <path
        d="M18 2.2l2.1 2.2 2.9-.9 1.1 2.8 3 .2-.1 3 2.7 1.3-1.2 2.8 1.9 2.3-2.1 2.1.8 2.9-2.7 1.2-.2 3-3-.1-1.3 2.7-2.8-1.1-2.2 2.1-2.2-2.1-2.8 1.1-1.3-2.7-3 .1-.2-3-2.7-1.2.8-2.9-2.1-2.1 1.9-2.3-1.2-2.8 2.7-1.3-.1-3 3-.2 1.1-2.8 2.9.9L18 2.2z"
        fill="currentColor"
      />
      <circle cx="18" cy="18" r="11.5" stroke="#ffffff" strokeWidth="1.2" />
      {/* Three stars */}
      <path
        d="M12.5 11.2l.5 1.1 1.2.2-.9.8.2 1.2-1-.6-1 .6.2-1.2-.9-.8 1.2-.2.5-1.1zM18 9.6l.6 1.2 1.3.2-.9.9.2 1.3-1.2-.6-1.2.6.2-1.3-.9-.9 1.3-.2.6-1.2zM23.5 11.2l.5 1.1 1.2.2-.9.8.2 1.2-1-.6-1 .6.2-1.2-.9-.8 1.2-.2.5-1.1z"
        fill="#ffffff"
      />
      <text
        x="18"
        y="22.8"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="7.4"
        fontWeight="800"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        SLA
      </text>
    </svg>
  );
}

function PillarIcon({ id }: { id: ValuePillar["id"] }) {
  switch (id) {
    case "years":
      return (
        <div className="flex flex-col items-center justify-center leading-none">
          <Award className="h-5 w-5" aria-hidden="true" />
          <span className="mt-0.5 font-mono text-[10px] font-extrabold">30+</span>
        </div>
      );
    case "lab":
      return <FlaskConical className="h-5 w-5" aria-hidden="true" />;
    case "sla":
      return <SlaSealIcon />;
    case "three-es":
      return <Leaf className="h-5 w-5" aria-hidden="true" />;
  }
}

async function HomePageContent() {
  await connection();

  const cookieStore = await cookies();
  const blogEnabled = cookieStore.get("elab_blog_enabled")?.value !== "false";

  const siteConfig = getSiteConfig();
  const categoryNames = new Map(
    siteConfig.categories.map((c) => [c.slug, c.name.toUpperCase()])
  );

  const published = listAllArticles()
    .filter((a) => a.status === "published")
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));

  const featuredArticle =
    published.find((a) => a.isFeatured) ?? published[0] ?? null;

  const recentArticles = published
    .filter((a) => a.id !== featuredArticle?.id && !a.isFeatured)
    .slice(0, 2);

  const trendingEntries = getTrendingArticles(
    published,
    listArticleViews(),
    getServerNowMs(),
    3
  );

  return (
    <div>
      {/* 1. Dynamic Hero Slider */}
      <HeroSlider
        heroHeadline={siteConfig.heroHeadline}
        heroSubheadline={siteConfig.heroSubheadline}
        heroSlides={siteConfig.heroSlides}
      />

      {/* 2. Modernized About Elab Split Section */}
      <section className="mx-auto grid max-w-360 items-center gap-8 px-6 py-12 lg:grid-cols-12 lg:px-8 lg:py-16">
        <div className="lg:col-span-5">
          {siteConfig.homeAboutImageUrl ? (
            <div className="relative h-64 overflow-hidden rounded-xl border border-(--color-border) bg-(--color-surface-alt)">
              <Image
                src={siteConfig.homeAboutImageUrl}
                alt={siteConfig.homeAboutImageAlt || "Elab Chemicals Thika plant"}
                fill
                unoptimized={siteConfig.homeAboutImageUrl.startsWith("https://")}
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <span className="absolute bottom-3 left-3 rounded-md bg-(--color-brand-navy)/90 px-3 py-1 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-xs">
                THIKA PLANT &amp; QUALITY LAB
              </span>
            </div>
          ) : (
            <div className="flex h-60 flex-col items-center justify-center rounded-xl border border-(--color-border) bg-(--color-surface-alt) p-6 text-center">
              <span className="rounded-md bg-(--color-brand-navy) px-3 py-1 text-xs font-bold tracking-wider text-white uppercase">
                THIKA PLANT &amp; QUALITY LAB
              </span>
              <p className="mt-4 text-base font-bold text-(--color-brand-navy)">
                Serving East African Food, Hospitality &amp; Healthcare Since 1995
              </p>
              <p className="mt-1 text-sm text-(--color-muted)">
                In-house titration, formulation &amp; hygiene compliance testing
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          <p className="text-xs font-bold tracking-wider text-(--color-brand-blue) uppercase">
            WHO WE ARE
          </p>
          <h2 className="mt-2 text-2xl font-bold text-(--color-text)">
            Precision Chemistry &amp; Infection Control Since 1995
          </h2>
          <p className="mt-3 text-base text-(--color-muted)">
            {siteConfig.aboutStory}
          </p>
          <Link
            href="/about"
            data-hint="Read Elab story and Code of Conduct"
            className="mt-5 inline-flex min-h-11 items-center gap-2 text-base font-bold text-(--color-primary) hover:underline"
          >
            Read the Elab Story
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 3. Scrollable Photo-Driven Products & Services Carousel */}
      <CategoryCarousel categories={siteConfig.categories} />

      {/* 4. Why Choose Elab Split Bento Grid */}
      <section className="mx-auto grid max-w-360 items-start gap-8 px-6 py-12 lg:grid-cols-12 lg:px-8 lg:py-16">
        <div className="lg:col-span-4">
          <h2 className="text-2xl font-bold text-(--color-text)">
            Precision Chemistry.
            <br />
            Measurable Savings.
          </h2>
          <p className="mt-3 text-sm text-(--color-muted)">
            On-site engineering support, optimal water-to-product ratios, and
            SLA-backed hygiene programs tailored to your plant.
          </p>
          <Link
            href="/about"
            data-hint="Explore Elab approach and principles"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md border border-(--color-brand-blue) px-4 text-sm font-semibold text-(--color-brand-blue) hover:bg-(--color-nav-active-bg)"
          >
            Explore Our Approach
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          {WHY_CHOOSE_ELAB.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-4 rounded-xl border border-(--color-border) bg-(--color-surface) p-5"
            >
              <span
                title={item.tag}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-(--color-nav-active-bg) text-(--color-brand-blue)"
              >
                <PillarIcon id={item.id} />
              </span>
              <div>
                <h3 className="text-base font-bold text-(--color-text)">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-(--color-muted)">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Get Expert Consultancy Banner */}
      <section className="bg-(--color-eco) text-white">
        <div className="mx-auto flex max-w-360 flex-wrap items-center justify-between gap-4 px-6 py-8 lg:px-8">
          <div>
            <h2 className="text-2xl font-bold">
              Get Expert Chemical &amp; Water Consultancy
            </h2>
            <p className="mt-1 text-sm text-[#e6f0fa]">
              Book a plant hygiene walkthrough or boiler feedwater analysis with
              our Thika technical team.
            </p>
          </div>
          <Link
            href="/contact?topic=audit"
            data-hint="Book a chemical or water audit"
            className="inline-flex min-h-12 items-center gap-2 rounded-md bg-white px-6 text-base font-bold text-(--color-eco) transition-opacity hover:opacity-95"
          >
            Book an On-Site Audit
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 6. Conditional Live "Latest From Us" Blog Section */}
      {blogEnabled && published.length > 0 && (
        <section className="bg-(--color-surface) py-12">
          <div className="mx-auto max-w-360 px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-(--color-text)">
                Latest From Us
              </h2>
              <Link
                href="/blog"
                data-hint="View all technical hygiene articles"
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-(--color-border) bg-white px-4 text-sm font-semibold text-(--color-brand-navy) hover:border-(--color-brand-blue)"
              >
                See All News
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              {featuredArticle && (
                <article className="flex flex-col justify-between overflow-hidden rounded-xl border border-(--color-border) bg-white lg:col-span-5">
                  <div>
                    {featuredArticle.heroImageUrl && (
                      <div className="relative h-44 w-full bg-(--color-surface-alt)">
                        <Image
                          src={featuredArticle.heroImageUrl}
                          alt={featuredArticle.title}
                          fill
                          unoptimized={featuredArticle.heroImageUrl.startsWith("https://")}
                          sizes="(min-width: 1024px) 40vw, 100vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5">
                      <span className="text-xs font-bold tracking-wider text-(--color-eco) uppercase">
                        FEATURED · {formatMonthYear(featuredArticle.publishedAt)}
                      </span>
                      <h3 className="mt-2 text-base font-bold text-(--color-text)">
                        {featuredArticle.title}
                      </h3>
                      <p className="mt-2 text-sm text-(--color-muted)">
                        {featuredArticle.excerpt}
                      </p>
                      <Link
                        href={`/news/${featuredArticle.slug}`}
                        data-hint="Read featured technical guide"
                        className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-(--color-brand-blue)"
                      >
                        Read Article
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              <div className="space-y-4 lg:col-span-4">
                {recentArticles.map((post) => {
                  const catLabel =
                    categoryNames.get(post.categorySlug) ??
                    post.categorySlug.toUpperCase();
                  return (
                    <Link
                      key={post.id}
                      href={`/news/${post.slug}`}
                      data-hint="Read recent technical guide"
                      className="flex items-center gap-3.5 rounded-xl border border-(--color-border) bg-white p-4 hover:border-(--color-brand-blue)"
                    >
                      {post.heroImageUrl && (
                        <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-md bg-(--color-surface-alt)">
                          <Image
                            src={post.heroImageUrl}
                            alt={post.title}
                            fill
                            unoptimized={post.heroImageUrl.startsWith("https://")}
                            sizes="80px"
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-(--color-muted)">
                          {formatMonthYear(post.publishedAt)} · {catLabel}
                        </p>
                        <p className="mt-1 text-sm font-bold text-(--color-text)">
                          {post.title}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <aside className="rounded-xl border border-(--color-border) bg-white p-5 lg:col-span-3">
                <p className="text-xs font-bold tracking-wider text-(--color-brand-navy) uppercase">
                  WHAT&apos;S TRENDING
                </p>
                <ul className="mt-3 space-y-2.5">
                  {trendingEntries.map(({ article }) => (
                    <li key={article.id}>
                      <Link
                        href={`/news/${article.slug}`}
                        data-hint="Read trending technical guide"
                        className="inline-flex items-start gap-1.5 text-sm font-semibold text-(--color-brand-blue) hover:underline"
                      >
                        <ArrowRight
                          className="mt-1 h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{article.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageShellSkeleton />}>
      <HomePageContent />
    </Suspense>
  );
}