import { Card, CardContent } from '@/components/ui/Card';
import React from 'react';

const EventsListSkeleton = React.memo(() => {
  return (
    <Card className="overflow-hidden">
      <div className="md:flex">
        <div className="md:w-1/3">
          <div className="w-full h-48 md:h-full bg-muted animate-pulse" />
        </div>
        <CardContent className="md:w-2/3 p-4">
          <div className="space-y-3">
            {/* Title and badge */}
            <div className="flex justify-between items-start">
              <div className="flex-1 space-y-2">
                <div className="h-5 bg-muted rounded w-3/4 animate-pulse" />
                <div className="h-4 bg-muted rounded w-full animate-pulse" />
              </div>
              <div className="h-6 w-20 bg-muted rounded-full animate-pulse" />
            </div>

            {/* Event details */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 bg-muted rounded animate-pulse" />
                <div className="h-4 bg-muted rounded w-48 animate-pulse" />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 bg-muted rounded animate-pulse" />
                <div className="h-4 bg-muted rounded w-32 animate-pulse" />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 bg-muted rounded animate-pulse" />
                <div className="h-4 bg-muted rounded w-40 animate-pulse" />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-2">
              <div className="h-9 w-28 bg-muted rounded animate-pulse" />
              <div className="h-9 w-24 bg-muted rounded animate-pulse" />
            </div>
          </div>
        </CardContent>
      </div>
    </Card>
  );
});

EventsListSkeleton.displayName = 'EventsListSkeleton';

export default EventsListSkeleton;
