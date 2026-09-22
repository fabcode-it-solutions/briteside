'use client';

import React, { useState } from 'react';
// import { Calendar, Filter } from "lucide-react";
import { useOrganizerOverview, useOrganizerEvents } from '@/hooks/useAnalytics';
import OverviewStats from './OverviewStats';
import EventsList from './EventsList';
import DateRangeFilter from '../shared/DateRangeFilter';
import SearchInput from '@/components/ui/SearchInput';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';

interface EventsOverviewProps {
  onEventSelect: (eventId: string) => void;
}

const EventsOverview: React.FC<EventsOverviewProps> = ({ onEventSelect }) => {
  const [dateFilters, setDateFilters] = useState<{
    dateFrom?: string;
    dateTo?: string;
  }>({});

  const [eventFilters, setEventFilters] = useState<{
    page: number;
    limit: number;
    search: string;
    status: string;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
  }>({
    page: 1,
    limit: 10,
    search: '',
    status: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const {
    data: overview,
    loading: overviewLoading,
    error: overviewError,
  } = useOrganizerOverview(dateFilters);

  const {
    data: eventsData,
    loading: eventsLoading,
    error: eventsError,
  } = useOrganizerEvents({ ...eventFilters, ...dateFilters });

  const handleDateRangeChange = (dateFrom?: string, dateTo?: string) => {
    setDateFilters({ dateFrom, dateTo });
  };

  const handleEventFiltersChange = (newFilters: Partial<typeof eventFilters>) => {
    setEventFilters(prev => ({ ...prev, ...newFilters }));
  };

  if (overviewError || eventsError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-700">{overviewError || eventsError}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xl font-semibold text-primary dark:text-white">Events Overview</h2>
          <p className="mt-1 text-sm text-primary dark:text-white/80">
            Track your event performance and analytics
          </p>
        </div>

        <DateRangeFilter
          dateFrom={dateFilters.dateFrom}
          dateTo={dateFilters.dateTo}
          onChange={handleDateRangeChange}
        />
      </div>

      {/* Overview Statistics */}
      <OverviewStats data={overview} loading={overviewLoading} />

      {/* Events List */}
      <div className="bg-background rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-primary dark:text-white">Your Events</h3>

            {/* Search and Filters */}
            <div className="flex items-center space-x-4">
              <SearchInput
                value={eventFilters.search}
                onChange={search => handleEventFiltersChange({ search, page: 1 })}
                placeholder="Search events..."
                debounceMs={400}
                className="w-64"
              />

              <Select
                value={eventFilters.status || 'all'}
                onValueChange={value =>
                  handleEventFiltersChange({ status: value === 'all' ? '' : value, page: 1 })
                }
              >
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={`${eventFilters.sortBy}-${eventFilters.sortOrder}`}
                onValueChange={value => {
                  const [sortBy, sortOrder] = value.split('-');
                  handleEventFiltersChange({ sortBy, sortOrder: sortOrder as 'asc' | 'desc' });
                }}
              >
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt-desc">Newest First</SelectItem>
                  <SelectItem value="createdAt-asc">Oldest First</SelectItem>
                  <SelectItem value="startDate-desc">Event Date (Latest)</SelectItem>
                  <SelectItem value="startDate-asc">Event Date (Earliest)</SelectItem>
                  <SelectItem value="title-asc">Name (A-Z)</SelectItem>
                  <SelectItem value="title-desc">Name (Z-A)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <EventsList
          data={eventsData}
          loading={eventsLoading}
          onEventSelect={onEventSelect}
          onPageChange={page => handleEventFiltersChange({ page })}
        />
      </div>
    </div>
  );
};

export default EventsOverview;
