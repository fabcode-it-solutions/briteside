/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import React from 'react';
import { Calendar, ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/Button';

import { EventWithDetails } from '@/types/event';
import DiscoverEventCard from './EventCard';

interface EventsGridSectionProps {
  events: EventWithDetails[];
  loading: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  emptyTitle?: string;
  emptyMessage?: string;
}

const EventCardSkeleton = () => (
  <div className="bg-card rounded-lg overflow-hidden animate-pulse">
    <div className="h-48 bg-muted" />
    <div className="p-4 space-y-3">
      <div className="h-4 bg-muted rounded w-3/4" />
      <div className="h-3 bg-muted rounded w-1/2" />
      <div className="h-3 bg-muted rounded w-2/3" />
    </div>
  </div>
);

const EventsGridSection = React.memo<EventsGridSectionProps>(
  ({
    events,
    loading,
    hasMore,
    onLoadMore,
    emptyTitle = 'No events found',
    emptyMessage = 'Try adjusting your filters or search query.',
  }) => {
    const scrollToTop = () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (loading && events.length === 0) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      );
    }

    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map(event => (
            <DiscoverEventCard key={event.id} event={event} />
          ))}
        </div>

        {events.length === 0 && !loading && (
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">{emptyTitle}</h3>
            <p className="text-muted-foreground">{emptyMessage}</p>
          </div>
        )}

        {/* Load More Section */}
        {events.length > 0 && (hasMore || events.length >= 12) && (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
            {hasMore && (
              <Button onClick={onLoadMore} disabled={loading} className="min-w-[200px]">
                {loading ? 'Loading...' : 'Load More Events'}
              </Button>
            )}

            {/* {events.length >= 12 && (
              <Button 
                onClick={scrollToTop} 
                variant="ghost"
                className="min-w-[200px]"
              >
                <ArrowUp className="h-4 w-4 mr-2" />
                Back to Top
              </Button>
            )} */}
          </div>
        )}
      </>
    );
  }
);

EventsGridSection.displayName = 'EventsGridSection';

export default EventsGridSection;
