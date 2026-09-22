import { cn } from '@/lib/utils';

function SkeletonCell({ className }: { className?: string }) {
  return <div className={cn('h-4 rounded bg-muted animate-pulse', className)} />;
}

export function AdminTableSkeleton({ rows = 8, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="rounded-lg border overflow-hidden">
      <div className="flex gap-4 border-b bg-muted/30 px-4 py-3">
        {Array.from({ length: cols }).map((_, i) => (
          <SkeletonCell key={i} className="h-3 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 border-b last:border-0 px-4 py-3.5 items-center">
          {Array.from({ length: cols }).map((_, j) => (
            <div key={j} className="flex-1 space-y-1.5">
              <SkeletonCell className={j === 0 ? 'w-3/4' : 'w-full'} />
              {j === 0 ? <SkeletonCell className="w-1/2 h-3" /> : null}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function AdminStatsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-lg border bg-card p-6 space-y-3 animate-pulse">
          <div className="flex items-center justify-between">
            <SkeletonCell className="h-3 w-24" />
            <SkeletonCell className="h-5 w-5 rounded" />
          </div>
          <SkeletonCell className="h-7 w-16" />
          <SkeletonCell className="h-3 w-32" />
        </div>
      ))}
    </div>
  );
}

export function AdminDetailSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-4 w-24 rounded bg-muted" />
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded bg-muted" />
          <div className="h-4 w-32 rounded bg-muted" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-16 rounded-md bg-muted" />
          <div className="h-9 w-20 rounded-md bg-muted" />
          <div className="h-9 w-20 rounded-md bg-muted" />
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border bg-card p-6 space-y-4">
          <div className="h-5 w-36 rounded bg-muted" />
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex justify-between">
              <div className="h-4 w-24 rounded bg-muted" />
              <div className="h-4 w-32 rounded bg-muted" />
            </div>
          ))}
        </div>
        <div className="rounded-lg border bg-card p-6 space-y-4">
          <div className="h-5 w-36 rounded bg-muted" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex justify-between">
              <div className="h-4 w-24 rounded bg-muted" />
              <div className="h-4 w-32 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
