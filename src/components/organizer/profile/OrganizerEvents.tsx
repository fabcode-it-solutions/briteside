/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState } from 'react';
import { useOrganizerEvents } from '@/hooks/useOrganizerProfile';
import SearchInput from '@/components/ui/SearchInput';
import { Calendar, MapPin, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import Link from 'next/link';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';

interface OrganizerEventsProps {
  organizerId: string;
}

const formatEventDate = (date: string) => {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const EventCard = ({ event, isPast }: { event: any; isPast?: boolean }) => (
  <Link href={`/events/${event.slug}`}>
    <Card
      className={`cursor-pointer hover:shadow-lg transition-shadow ${isPast ? 'opacity-75' : ''}`}
    >
      <CardContent className="p-4">
        <div className="flex gap-4">
          <img
            src={event.coverImages?.[0] || '/placeholder-event.jpg'}
            alt={event.title}
            className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold mb-1 truncate">{event.title}</h4>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Calendar className="h-4 w-4 flex-shrink-0" />
              <span>{formatEventDate(event.startDate)}</span>
            </div>
            {event.venue && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                <MapPin className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{event.venue.address}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4 flex-shrink-0" />
              <span>
                {event.checkInCount} {isPast ? 'attended' : 'attending'}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </Link>
);

const OrganizerEvents: React.FC<OrganizerEventsProps> = ({ organizerId }) => {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10,
    search: '',
    timeFilter: 'all',
    status: 'published',
  });

  const { events, loading, error, pagination } = useOrganizerEvents(organizerId, filters);

  const handleFilterChange = (key: string, value: string | number) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const now = new Date();
  const showSections = filters.timeFilter === 'all';
  const upcomingEvents = showSections ? events.filter(e => new Date(e.startDate) >= now) : [];
  const pastEvents = showSections ? events.filter(e => new Date(e.startDate) < now) : [];

  return (
    <div className="rounded-lg shadow-sm border border-input p-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <SearchInput
          value={filters.search}
          onChange={search => handleFilterChange('search', search)}
          placeholder="Search events..."
          className="flex-1"
          debounceMs={300}
        />
        <Select
          value={filters.timeFilter}
          onValueChange={value => handleFilterChange('timeFilter', value)}
        >
          <SelectTrigger className="w-full sm:w-[160px] focus:ring-green-500">
            <SelectValue placeholder="All Events" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Events</SelectItem>
            <SelectItem value="upcoming">Upcoming</SelectItem>
            <SelectItem value="past">Past Events</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-28 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center">
            <Calendar className="w-7 h-7 text-red-500" />
          </div>
          <div>
            <h3 className="font-semibold text-base mb-1">Failed to load events</h3>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
        </div>
      )}

      {/* Content */}
      {!loading && !error && (
        <>
          {showSections ? (
            <>
              {/* Upcoming Events */}
              {upcomingEvents.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-lg font-semibold mb-4">Upcoming Events</h3>
                  <div className="grid gap-4">
                    {upcomingEvents.map(event => (
                      <EventCard key={event.id} event={event} />
                    ))}
                  </div>
                </div>
              )}

              {/* Past Events */}
              {pastEvents.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Past Events</h3>
                  <div className="grid gap-4">
                    {pastEvents.map(event => (
                      <EventCard key={event.id} event={event} isPast />
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            // Flat list for 'upcoming' or 'past' filter
            <div className="grid gap-4">
              {events.map(event => (
                <EventCard key={event.id} event={event} isPast={filters.timeFilter === 'past'} />
              ))}
            </div>
          )}

          {/* Empty State */}
          {events.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
                <Calendar className="w-7 h-7 text-muted-foreground" />
              </div>
              <div>
                <h3 className="font-semibold text-base mb-1">No events found</h3>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                  {filters.search
                    ? `No events matched "${filters.search}". Try a different search.`
                    : filters.timeFilter === 'upcoming'
                      ? 'No upcoming events scheduled yet.'
                      : filters.timeFilter === 'past'
                        ? 'No past events to show.'
                        : 'No events have been created yet.'}
                </p>
              </div>
            </div>
          )}
        </>
      )}

      {/* Pagination */}
      {pagination.total > filters.limit && (
        <div className="flex items-center justify-between mt-8">
          <p className="text-sm text-muted-foreground">
            Showing {(pagination.page - 1) * pagination.limit + 1}–
            {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}{' '}
            events
          </p>
          <div className="flex space-x-2">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="px-3 py-2 text-sm rounded-md border border-input hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`px-3 py-2 text-sm rounded-md ${
                  pagination.page === page
                    ? 'bg-green-500 text-primary'
                    : 'border border-input hover:bg-muted'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.pages}
              className="px-3 py-2 text-sm rounded-md border border-input hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizerEvents;
