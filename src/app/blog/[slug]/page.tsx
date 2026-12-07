import { Suspense } from "react";
import { permanentRedirect } from "next/navigation";

async function BlogRedirectHandler({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return permanentRedirect(`/news/${slug}`);
}

export default function BlogArticleRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-6 py-12 text-sm text-(--color-muted)">
          Redirecting to technical guide...
        </div>
      }
    >
      <BlogRedirectHandler params={params} />
    </Suspense>
  );
}