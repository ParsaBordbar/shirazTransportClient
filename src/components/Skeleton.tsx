interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
}

export default function Skeleton({ className = "", style }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={`skeleton ${className}`}
      style={style}
    />
  );
}

export function StationCardSkeleton() {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex flex-row-reverse items-center gap-2">
        <Skeleton className="size-6 rounded-md" />
        <Skeleton className="h-4 w-32 rounded" />
      </div>

      <div className="mt-4 flex flex-col items-end gap-2">
        <Skeleton className="h-3 w-20 rounded" />
        <Skeleton className="h-3 w-40 rounded" />
        <Skeleton className="h-3 w-28 rounded" />
      </div>

      <div className="mt-4 flex flex-row-reverse flex-wrap gap-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-14 rounded-full" />
      </div>
    </div>
  );
}

export function StationsGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="در حال بارگذاری ایستگاه‌ها"
      className="grid w-full max-w-[1200px] grid-cols-1 gap-3 md:grid-cols-2 md:gap-5 lg:grid-cols-3"
    >
      {Array.from({ length: count }, (_, i) => (
        <StationCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function RouteFallback() {
  return (
    <div
      className="route-progress"
      role="status"
      aria-label="در حال بارگذاری صفحه"
    />
  );
}
