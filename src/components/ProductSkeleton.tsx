export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="rounded-2xl bg-surface border border-divider overflow-hidden animate-pulse"
        >
          <div className="aspect-[4/5] bg-sand" />
          <div className="p-4 space-y-2.5">
            <div className="h-3 w-20 bg-sand rounded-full" />
            <div className="h-5 w-3/4 bg-sand rounded-full" />
            <div className="h-4 w-1/3 bg-sand rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
