export function SkeletonBlock({ className = "h-4 w-full" }) {
  return (
    <div
      className={`animate-pulse rounded-cockpit bg-cockpit-raised ${className}`}
      aria-hidden="true"
    />
  );
}

export function TaskRowSkeleton({ count = 3 }) {
  return (
    <div className="space-y-2" aria-label="Loading tasks">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center justify-between gap-4 rounded-cockpit-lg border border-cockpit-border bg-cockpit-surface p-4"
        >
          <div className="flex-1 space-y-2">
            <SkeletonBlock className="h-4 w-2/5" />
            <SkeletonBlock className="h-3 w-3/4" />
          </div>
          <SkeletonBlock className="h-9 w-24 shrink-0" />
        </div>
      ))}
    </div>
  );
}
