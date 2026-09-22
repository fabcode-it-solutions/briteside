'use client';

import React from 'react';
import { Calendar, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/Carouse';

import { EventWithDetails } from '@/types/event';
import TrendingEventCard from './TrendingEvents';

interface TrendingEventsCarouselProps {
  events: EventWithDetails[];
  loading?: boolean;
  error?: string | null;
}

const TrendingEventsCarousel = React.memo<TrendingEventsCarouselProps>(
  ({ events, loading = false, error = null }) => {
    // Loading state
    if (loading) {
      return (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-orange-500" />
            <h2 className="text-xl font-semibold">Trending Events</h2>
            <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-primary">Hot</Badge>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="min-w-[280px]">
                <Card className="overflow-hidden">
                  <div className="h-40 bg-white/20 animate-pulse" />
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
      );
    }
    if (error) {
      return null;
    }

    if (events.length === 0) {
      return (
        <div>
          {' '}
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No trending events found</h3>
            <p className="text-muted-foreground">Try adjusting your filters or search query.</p>
          </div>
        </div>
      );
    }

    const showNavigation = events.length > 4;
    return (
      <div>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-5 w-5 text-orange-500" />
          <h2 className="text-xl font-semibold">Trending Events</h2>
          <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-primary">Hot</Badge>
        </div>

        <Carousel className="w-full">
          <CarouselContent className="-ml-2 md:-ml-4">
            {events.map(event => (
              <CarouselItem key={event.id} className="pl-2 md:pl-4 basis-[280px] md:basis-[320px]">
                <TrendingEventCard event={event} />
              </CarouselItem>
            ))}
          </CarouselContent>
          {showNavigation && (
            <>
              <CarouselPrevious className="-left-4" />
              <CarouselNext className="-right-4" />
            </>
          )}
        </Carousel>
      </div>
    );
  }
);

TrendingEventsCarousel.displayName = 'TrendingEventsCarousel';

export default TrendingEventsCarousel;
