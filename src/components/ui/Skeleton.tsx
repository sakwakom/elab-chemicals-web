interface SkeletonBlockProps {
  className?: string;
}

export function SkeletonBlock({ className = "h-4 w-full" }: SkeletonBlockProps) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-(--color-surface-alt) ${className}`}
    />
  );
}

export function PageShellSkeleton() {
  return (
    <div className="mx-auto max-w-360 space-y-8 px-6 py-12 lg:px-8">
      <div className="rounded-xl border border-(--color-border) bg-white p-8">
        <SkeletonBlock className="h-4 w-36" />
        <SkeletonBlock className="mt-4 h-9 w-3/4 max-w-xl" />
        <SkeletonBlock className="mt-3 h-4 w-full max-w-2xl" />
        <SkeletonBlock className="mt-2 h-4 w-2/3 max-w-xl" />
        <div className="mt-6 flex gap-3">
          <SkeletonBlock className="h-11 w-44" />
          <SkeletonBlock className="h-11 w-40" />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-(--color-border) bg-white p-5"
          >
            <SkeletonBlock className="h-40 w-full rounded-lg" />
            <SkeletonBlock className="mt-4 h-5 w-2/3" />
            <SkeletonBlock className="mt-2 h-4 w-full" />
            <SkeletonBlock className="mt-1.5 h-4 w-5/6" />
            <SkeletonBlock className="mt-5 h-10 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function FactSheetSkeleton() {
  return (
    <div className="mx-auto max-w-360 px-6 py-12 lg:px-8">
      <SkeletonBlock className="h-4 w-56" />
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-xl border border-(--color-border) bg-white p-6">
            <SkeletonBlock className="h-6 w-40" />
            <SkeletonBlock className="mt-4 h-9 w-2/3" />
            <SkeletonBlock className="mt-3 h-4 w-full" />
            <SkeletonBlock className="mt-6 h-52 w-full rounded-lg" />
          </div>
          <div className="rounded-xl border border-(--color-border) bg-white p-6">
            <SkeletonBlock className="h-5 w-48" />
            <SkeletonBlock className="mt-4 h-32 w-full" />
          </div>
        </div>
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border border-(--color-border) bg-white p-6">
            <SkeletonBlock className="h-5 w-36" />
            <SkeletonBlock className="mt-4 h-11 w-full" />
            <SkeletonBlock className="mt-3 h-12 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}