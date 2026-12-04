import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CategoryCarousel } from "@/components/home/CategoryCarousel";
import { HeroSlider } from "@/components/home/HeroSlider";
import { BLOG_POSTS, WHY_CHOOSE_ELAB } from "@/components/home/home-data";

export default function HomePage() {
  const blogEnabled = true;

  return (
    <div>
      {/* 1. Unobstructed Hero Slider */}
      <HeroSlider />

      {/* 2. Modernized About Elab Split Section */}
      <section className="mx-auto grid max-w-[1440px] items-center gap-8 px-6 py-12 lg:grid-cols-12 lg:px-8 lg:py-16">
        <div className="lg:col-span-5">
          <div className="flex h-60 flex-col items-center justify-center rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface-alt)] p-6 text-center">
            <span className="rounded-[6px] bg-[var(--color-brand-navy)] px-3 py-1 text-xs font-bold tracking-wider text-white uppercase">
              THIKA PLANT &amp; QUALITY LAB
            </span>
            <p className="mt-4 text-base font-bold text-[var(--color-brand-navy)]">
              Serving East African Food, Hospitality &amp; Healthcare Since 1995
            </p>
            <p className="mt-1 text-sm text-[var(--color-muted)]">
              In-house titration, formulation &amp; hygiene compliance testing
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <p className="text-xs font-bold tracking-wider text-[var(--color-brand-blue)] uppercase">
            WHO WE ARE
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[var(--color-text)]">
            Precision Chemistry &amp; Infection Control Since 1995
          </h2>
          <p className="mt-3 text-base text-[var(--color-muted)]">
            Elab Chemicals Ltd partners with food &amp; beverage processors, dairy
            plants, hospitals, and institutions across Kenya through the{" "}
            <strong className="font-semibold text-[var(--color-text)]">3Es</strong>:
            Effective formulations, Economical cost-in-use, and Environmentally
            friendly processes.
          </p>
          <Link
            href="/about"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 text-base font-bold text-[var(--color-primary)] hover:underline"
          >
            Read the Elab Story
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 3. Scrollable Photo-Driven Products & Services Carousel */}
      <CategoryCarousel />

      {/* 4. Why Choose Elab Split Bento Grid */}
      <section className="mx-auto grid max-w-[1440px] items-start gap-8 px-6 py-12 lg:grid-cols-12 lg:px-8 lg:py-16">
        <div className="lg:col-span-4">
          <h2 className="text-2xl font-bold text-[var(--color-text)]">
            Precision Chemistry.
            <br />
            Measurable Savings.
          </h2>
          <p className="mt-3 text-sm text-[var(--color-muted)]">
            On-site engineering support, optimal water-to-product ratios, and
            SLA-backed hygiene programs tailored to your plant.
          </p>
          <Link
            href="/about"
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-[var(--color-brand-blue)] px-4 text-sm font-semibold text-[var(--color-brand-blue)] hover:bg-[var(--color-nav-active-bg)]"
          >
            Explore Our Approach
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          {WHY_CHOOSE_ELAB.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-4 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] bg-[var(--color-nav-active-bg)] font-mono text-sm font-bold text-[var(--color-brand-blue)]">
                {item.tag}
              </span>
              <div>
                <h3 className="text-base font-bold text-[var(--color-text)]">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-[var(--color-muted)]">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Get Expert Consultancy Banner */}
      <section className="bg-[var(--color-eco)] text-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-8 lg:px-8">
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
            className="inline-flex min-h-[48px] items-center gap-2 rounded-[6px] bg-white px-6 text-base font-bold text-[var(--color-eco)] transition-opacity hover:opacity-95"
          >
            Book an On-Site Audit
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 6. Conditional Latest From Us Blog Section */}
      {blogEnabled && (
        <section className="bg-[var(--color-surface)] py-12">
          <div className="mx-auto max-w-[1440px] px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-[var(--color-text)]">
                Latest From Us
              </h2>
              <Link
                href="/blog"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-[var(--color-border)] bg-white px-4 text-sm font-semibold text-[var(--color-brand-navy)] hover:border-[var(--color-brand-blue)]"
              >
                See All News
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              {/* Featured */}
              <article className="flex flex-col justify-between rounded-[12px] border border-[var(--color-border)] bg-white p-5 lg:col-span-5">
                <div>
                  <span className="text-xs font-bold tracking-wider text-[var(--color-eco)] uppercase">
                    {BLOG_POSTS.featured.tag}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-[var(--color-text)]">
                    {BLOG_POSTS.featured.title}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--color-muted)]">
                    {BLOG_POSTS.featured.excerpt}
                  </p>
                </div>
                <Link
                  href={BLOG_POSTS.featured.href}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[var(--color-brand-blue)]"
                >
                  Read Article
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>

              {/* Recent */}
              <div className="space-y-4 lg:col-span-4">
                {BLOG_POSTS.recent.map((post) => (
                  <Link
                    key={post.href}
                    href={post.href}
                    className="block rounded-[12px] border border-[var(--color-border)] bg-white p-4 hover:border-[var(--color-brand-blue)]"
                  >
                    <p className="text-xs font-semibold text-[var(--color-muted)]">
                      {post.meta}
                    </p>
                    <p className="mt-1 text-sm font-bold text-[var(--color-text)]">
                      {post.title}
                    </p>
                  </Link>
                ))}
              </div>

              {/* Trending */}
              <aside className="rounded-[12px] border border-[var(--color-border)] bg-white p-5 lg:col-span-3">
                <p className="text-xs font-bold tracking-wider text-[var(--color-brand-navy)] uppercase">
                  WHAT&apos;S TRENDING
                </p>
                <ul className="mt-3 space-y-2.5">
                  {BLOG_POSTS.trending.map((guide) => (
                    <li key={guide.href}>
                      <Link
                        href={guide.href}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-brand-blue)] hover:underline"
                      >
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        {guide.label}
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