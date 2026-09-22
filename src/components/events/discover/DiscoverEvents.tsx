'use client';

import React, { useState, useMemo } from 'react';
import { useDiscoverEvents, useTrendingEvents } from '@/hooks/useEvents';
import { SearchFilters } from '../searchPopup/EventSearchPopup';

import { Tabs, TabsContent } from '@/components/ui/tabs';
import TimeFilterTabs from './TimeFilter';
import EventsGridSection from '../shared/EventGrid';
import TrendingEventsCarousel from './TrendingEventCarousel';
import { EventsPageSkeleton } from './DiscoverEventsSkeleton';

interface DiscoverEventsProps {
  searchQuery: string;
  selectedCategory: string;
  filters?: Partial<SearchFilters>;
}

interface DiscoverEventsFilters {
  search?: string;
  categoryId?: string;
  timeFilter?: string;
  dateRange?: string;
  priceFilter?: string;
  eventMode?: string;
  eventType?: string;
  lat?: number;
  lng?: number;
  distance?: string;
  city?: string;
  state?: string;
  country?: string;
}

const DiscoverEvents = React.memo<DiscoverEventsProps>(
  ({ searchQuery, selectedCategory, filters: externalFilters = {} }) => {
    const [timeFilter, setTimeFilter] = useState<'all' | 'today' | 'weekend'>('all');

    const filters = useMemo(() => {
      // Convert SearchFilters to API format
      const baseFilters: DiscoverEventsFilters = {
        search: externalFilters.query || searchQuery,
        // Only use timeFilter if no specific date range is selected from popup
        timeFilter: externalFilters.date && externalFilters.date !== 'any' ? undefined : timeFilter,
      };

      // Only add categoryId if not "all" and not empty
      const categoryValue =
        externalFilters.category !== 'all'
          ? externalFilters.category || selectedCategory
          : selectedCategory;
      if (categoryValue && categoryValue !== 'all' && categoryValue !== '') {
        baseFilters.categoryId = categoryValue;
      }

      // Add location filters if present
      if (externalFilters.lat) baseFilters.lat = externalFilters.lat;
      if (externalFilters.lng) baseFilters.lng = externalFilters.lng;
      if (externalFilters.country) baseFilters.country = externalFilters.country;
      if (externalFilters.state) baseFilters.state = externalFilters.state;
      if (externalFilters.city) baseFilters.city = externalFilters.city;

      // Add distance filter
      if (externalFilters.distance && externalFilters.distance !== 'any') {
        baseFilters.distance = externalFilters.distance;
      }

      // Add price filter (convert to range format)
      if (externalFilters.price && externalFilters.price !== 'any') {
        if (externalFilters.price === 'free') {
          baseFilters.eventType = 'free';
        } else {
          baseFilters.priceFilter = externalFilters.price;
        }
      }

      // Add event mode filter (in-person/virtual)
      if (externalFilters.eventType && externalFilters.eventType.length > 0) {
        const modes = externalFilters.eventType.filter(t => t !== 'any');
        if (modes.length > 0) {
          baseFilters.eventMode = modes.join(',');
        }
      }

      // Add date range filter
      if (externalFilters.date && externalFilters.date !== 'any') {
        if (externalFilters.date === 'choose' && externalFilters.customDate) {
          // Format date as YYYY-MM-DD in local time to prevent timezone shifts
          const d = externalFilters.customDate;
          const year = d.getFullYear();
          const month = String(d.getMonth() + 1).padStart(2, '0');
          const day = String(d.getDate()).padStart(2, '0');
          baseFilters.dateRange = `${year}-${month}-${day}`;
        } else {
          // Hyphens are already replaced in EventSearchPopup, but keeping this safe
          baseFilters.dateRange = externalFilters.date.replace(/-/g, '_');
        }
      }

      return baseFilters;
    }, [
      searchQuery,
      selectedCategory,
      timeFilter,
      externalFilters.query,
      externalFilters.category,
      externalFilters.lat,
      externalFilters.lng,
      externalFilters.country,
      externalFilters.state,
      externalFilters.city,
      externalFilters.distance,
      externalFilters.price,
      externalFilters.eventType,
      externalFilters.date,
      externalFilters.customDate,
    ]);

    const { events, loading, error, loadMore, hasMore } = useDiscoverEvents(filters);
    const {
      events: trendingEvents,
      loading: trendingLoading,
      error: trendingError,
    } = useTrendingEvents({
      limit: 10,
      categoryId: selectedCategory,
    });

    // Only show full page skeleton on initial load (no events yet)
    if (loading && events.length === 0 && !trendingEvents.length) {
      return <EventsPageSkeleton />;
    }

    if (error) {
      return (
        <div className="text-center py-12">
          <p className="text-red-500">Error loading events: {error}</p>
        </div>
      );
    }

    return (
      <div className="space-y-8">
        <TrendingEventsCarousel
          events={trendingEvents}
          loading={trendingLoading && trendingEvents.length === 0}
          error={trendingError}
        />

        <Tabs
          value={timeFilter}
          onValueChange={v => setTimeFilter(v as 'all' | 'today' | 'weekend')}
          className="w-full"
        >
          <TimeFilterTabs value={timeFilter} onValueChange={setTimeFilter} />

          <TabsContent value="all" className="mt-6">
            <EventsGridSection
              events={events}
              loading={loading}
              hasMore={hasMore}
              onLoadMore={loadMore}
            />
          </TabsContent>

          <TabsContent value="today" className="mt-6">
            <EventsGridSection
              events={events}
              loading={loading}
              hasMore={hasMore}
              onLoadMore={loadMore}
              emptyTitle="No events today"
              emptyMessage="There are no events happening today."
            />
          </TabsContent>

          <TabsContent value="weekend" className="mt-6">
            <EventsGridSection
              events={events}
              loading={loading}
              hasMore={hasMore}
              onLoadMore={loadMore}
              emptyTitle="No weekend events"
              emptyMessage="There are no events this weekend."
            />
          </TabsContent>
        </Tabs>
      </div>
    );
  }
);

DiscoverEvents.displayName = 'DiscoverEvents';

export default DiscoverEvents;
