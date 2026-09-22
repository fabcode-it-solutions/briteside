import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import { TrendingUp } from 'lucide-react';

// Skeleton for category pills
export const CategorySkeleton = () => {
  return (
    <div className="flex gap-3 p-4 pb-2 justify-center">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => (
        <div
          key={i}
          className="flex flex-col items-center gap-2 min-w-[72px] p-3 rounded-lg bg-muted animate-pulse"
        >
          <div className="w-8 h-8 bg-muted-foreground/20 rounded" />
          <div className="w-12 h-3 bg-muted-foreground/20 rounded" />
        </div>
      ))}
    </div>
  );
};

// Skeleton for My Events card
export const MyEventCardSkeleton = () => {
  return (
    <Card className="overflow-hidden">
      <div className="md:flex">
        {/* Image skeleton */}
        <div className="md:w-1/3">
          <div className="w-full h-48 md:h-full bg-muted animate-pulse" />
        </div>

        {/* Content skeleton */}
        <CardContent className="md:w-2/3 p-4">
          <div className="flex justify-between items-start mb-2">
            <div className="flex-1 space-y-3">
              {/* Title and badge */}
              <div className="flex items-center gap-2">
                <div className="h-6 w-48 bg-muted animate-pulse rounded" />
                <div className="h-5 w-12 bg-muted animate-pulse rounded" />
              </div>
              {/* Description */}
              <div className="space-y-2">
                <div className="h-4 w-full bg-muted animate-pulse rounded" />
                <div className="h-4 w-3/4 bg-muted animate-pulse rounded" />
              </div>
            </div>
            {/* Status badge */}
            <div className="h-6 w-20 bg-muted animate-pulse rounded" />
          </div>

          {/* Event details */}
          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 bg-muted animate-pulse rounded" />
              <div className="h-4 w-48 bg-muted animate-pulse rounded" />
            </div>
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 bg-muted animate-pulse rounded" />
              <div className="h-4 w-32 bg-muted animate-pulse rounded" />
            </div>
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 bg-muted animate-pulse rounded" />
              <div className="h-4 w-40 bg-muted animate-pulse rounded" />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <div className="h-9 w-24 bg-muted animate-pulse rounded" />
            <div className="h-9 w-28 bg-muted animate-pulse rounded" />
            <div className="h-9 w-16 bg-muted animate-pulse rounded" />
          </div>
        </CardContent>
      </div>
    </Card>
  );
};

// Skeleton for Discover Events grid
export const DiscoverEventCardSkeleton = () => {
  return (
    <Card className="overflow-hidden group">
      {/* Image skeleton */}
      <div className="relative aspect-[16/9] w-full bg-muted animate-pulse">
        <div className="absolute top-3 right-3 h-8 w-8 bg-muted-foreground/20 rounded-full" />
      </div>

      {/* Content skeleton */}
      <CardContent className="p-4 space-y-3">
        {/* Date badge */}
        <div className="flex items-center gap-2">
          <div className="h-5 w-20 bg-muted animate-pulse rounded" />
        </div>

        {/* Title */}
        <div className="space-y-2">
          <div className="h-5 w-full bg-muted animate-pulse rounded" />
          <div className="h-5 w-2/3 bg-muted animate-pulse rounded" />
        </div>

        {/* Location and price */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 bg-muted animate-pulse rounded" />
            <div className="h-4 w-32 bg-muted animate-pulse rounded" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 bg-muted animate-pulse rounded" />
            <div className="h-4 w-24 bg-muted animate-pulse rounded" />
          </div>
        </div>

        {/* Tags */}
        <div className="flex gap-2">
          <div className="h-6 w-16 bg-muted animate-pulse rounded-full" />
          <div className="h-6 w-20 bg-muted animate-pulse rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
};

// Container for multiple discover event skeletons
export const DiscoverEventsGridSkeleton = ({ count = 6 }: { count?: number }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <DiscoverEventCardSkeleton key={i} />
      ))}
    </div>
  );
};

// Skeleton for trending events carousel
export const TrendingEventCardSkeleton = () => {
  return (
    <Card className="overflow-hidden">
      <div className="relative aspect-[21/9] w-full bg-muted animate-pulse" />
      <CardContent className="p-4 space-y-2">
        <div className="h-5 w-3/4 bg-muted animate-pulse rounded" />
        <div className="h-4 w-1/2 bg-muted animate-pulse rounded" />
      </CardContent>
    </Card>
  );
};

// Full page skeleton (optional - for complete loading state)
export const EventsPageSkeleton = () => {
  return (
    <div className="space-y-6">
      {/* Tabs skeleton */}
      {/* <div className="flex gap-2 justify-center">
        <div className="h-10 w-40 bg-muted animate-pulse rounded" />
        <div className="h-10 w-40 bg-muted animate-pulse rounded" />
      </div> */}

      {/* Search and location skeleton */}
      {/* <div className="w-full max-w-4xl px-4 flex items-center gap-3 mx-auto">
        <div className="flex-1 h-10 bg-muted animate-pulse rounded" />
        <div className="h-10 w-10 bg-muted animate-pulse rounded" />
      </div> */}

      {/* Categories skeleton */}
      {/* <CategorySkeleton /> */}

      <div className="overflow-x-hidden">
        <div className="flex items-center gap-2 mb-4 overflow-hidden">
          <TrendingUp className="h-5 w-5 text-orange-500" />
          <h2 className="text-xl font-semibold">Trending Events</h2>
          <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-primary">Hot</Badge>
        </div>

        <div className="flex gap-4 overflow-x-hidden pb-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="min-w-[280px]">
              <Card className="overflow-hidden">
                <div className="h-40 bg-white/10 animate-pulse" />
                <CardContent className="p-4">
                  <div className="h-4 bg-white/10 animate-pulse rounded mb-2" />
                  <div className="h-3 bg-white/10 animate-pulse rounded mb-2 w-3/4" />
                  <div className="h-3 bg-white/10 animate-pulse rounded w-1/2" />
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      </div>

      {/* Events grid skeleton */}
      <div className="max-w-6xl mx-auto px-4">
        <DiscoverEventsGridSkeleton count={6} />
      </div>
    </div>
  );
};
