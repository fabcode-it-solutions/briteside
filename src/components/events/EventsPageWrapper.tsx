'use client';

import React, { Suspense, useState, useCallback, useMemo } from 'react';
import { useEvents } from '@/hooks/useEvents';
import EventsList from './lists/EventsList';
import Pagination from './lists/Pagination';
import EventsListSkeleton from './lists/EventsListSkeleton';
import CreateEventButton from './CreateEventButton';
import SearchInput from '@/components/ui/SearchInput';

interface EventsPageWrapperProps {
  initialPage?: number;
}

const EventsPageWrapper = React.memo(({ initialPage = 1 }: EventsPageWrapperProps) => {
  const [filters, setFilters] = useState({
    page: initialPage,
    limit: 12,
    search: '',
    categoryId: '',
    eventType: '',
    isFree: undefined as boolean | undefined,
  });

  const { events, loading, error, pagination, refetch } = useEvents(filters);

  const handlePageChange = useCallback((page: number) => {
    setFilters(prev => ({ ...prev, page }));
  }, []);

  const handleSearchChange = useCallback((search: string) => {
    setFilters(prev => ({ ...prev, search, page: 1 }));
  }, []);

  const handleFilterChange = useCallback(
    (key: string, value: string | number | boolean | undefined) => {
      setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
    },
    []
  );

  const memoizedEventsList = useMemo(
    () => <EventsList events={events} loading={loading} />,
    [events, loading]
  );

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">Error: {error}</div>
        <button
          onClick={refetch}
          className="px-4 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-gray-900">Discover Events</h1>
          <CreateEventButton />
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <SearchInput
            value={filters.search}
            onChange={handleSearchChange}
            placeholder="Search events..."
            className="flex-1"
            debounceMs={300}
          />

          <div className="flex gap-2">
            <select
              value={filters.eventType}
              onChange={e => handleFilterChange('eventType', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Types</option>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>

            <select
              value={filters.isFree === undefined ? '' : filters.isFree.toString()}
              onChange={e =>
                handleFilterChange(
                  'isFree',
                  e.target.value === '' ? undefined : e.target.value === 'true'
                )
              }
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Prices</option>
              <option value="true">Free</option>
              <option value="false">Paid</option>
            </select>
          </div>
        </div>
      </div>

      <Suspense fallback={<EventsListSkeleton />}>{memoizedEventsList}</Suspense>

      {pagination.totalPages > 1 && (
        <div className="mt-8">
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
});

EventsPageWrapper.displayName = 'EventsPageWrapper';

export default EventsPageWrapper;
