import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { BLOG_POSTS } from "@/components/home/home-data";

export default function BlogIndexPage() {
  const blogEnabled = true;
  if (!blogEnabled) notFound();

  const allPosts = [
    {
      meta: BLOG_POSTS.featured.tag,
      title: BLOG_POSTS.featured.title,
      excerpt: BLOG_POSTS.featured.excerpt,
      href: BLOG_POSTS.featured.href,
    },
    ...BLOG_POSTS.recent.map((post) => ({
      meta: post.meta,
      title: post.title,
      excerpt: "Technical hygiene & plant engineering guidance from Elab Chemicals Ltd.",
      href: post.href,
    })),
  ];

  return (
    <div className="bg-[var(--color-surface)] py-12">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-8">
        <h1 className="text-2xl font-extrabold text-[var(--color-text)] sm:text-4xl">
          Technical Notes &amp; Industry Updates
        </h1>
        <p className="mt-2 text-base text-[var(--color-muted)]">
          Practical sanitation, CIP validation, and water treatment insights from our Thika lab.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {allPosts.map((post) => (
            <article
              key={post.href}
              className="flex flex-col justify-between rounded-[12px] border border-[var(--color-border)] bg-white p-6"
            >
              <div>
                <p className="text-xs font-bold text-[var(--color-eco)] uppercase">
                  {post.meta}
                </p>
                <h2 className="mt-2 text-base font-bold text-[var(--color-text)]">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--color-muted)]">{post.excerpt}</p>
              </div>
              <Link
                href={post.href}
                className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[var(--color-brand-blue)]"
              >
                Read Guide
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}