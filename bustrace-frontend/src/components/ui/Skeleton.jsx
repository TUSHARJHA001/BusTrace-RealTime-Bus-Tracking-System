export default function Skeleton({ className = "" }) {
  return <div className={`skeleton rounded ${className}`} />;
}

export function BusCardSkeleton() {
  return (
    <div className="glass-light rounded-xl p-4">
      <div className="flex justify-between mb-3">
        <div>
          <Skeleton className="h-4 w-24 mb-2" />
          <Skeleton className="h-3 w-32" />
        </div>
        <Skeleton className="h-8 w-16" />
      </div>
      <Skeleton className="h-3 w-full mb-2" />
      <Skeleton className="h-2 w-full mb-3" />
      <div className="flex justify-between">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-4 w-12" />
      </div>
    </div>
  );
}

export function ReviewSkeleton() {
  return (
    <div className="glass-light rounded-xl p-3 mb-2">
      <div className="flex justify-between mb-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-16" />
      </div>
      <Skeleton className="h-3 w-full" />
    </div>
  );
}
