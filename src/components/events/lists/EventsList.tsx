'use client';

import React, { Suspense } from 'react';
import { EventWithDetails } from '@/types/event';
import EventCard from '../cards/EventCard';
import EventsListSkeleton from './EventsListSkeleton';

interface EventsListProps {
  events: EventWithDetails[];
  loading?: boolean;
}

const EventsList = React.memo(({ events, loading }: EventsListProps) => {
  if (loading) {
    return <EventsListSkeleton />;
  }

  if (events.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
          <svg
            className="w-12 h-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
        <p className="text-gray-500">Try adjusting your search criteria or create a new event.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {events.map(event => (
        <Suspense key={event.id} fallback={<EventCardSkeleton />}>
          <EventCard event={event} />
        </Suspense>
      ))}
    </div>
  );
});

const EventCardSkeleton = React.memo(() => (
  <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100 animate-pulse">
    <div className="h-48 bg-gray-200" />
    <div className="p-4 space-y-3">
      <div className="h-6 bg-gray-200 rounded" />
      <div className="h-4 bg-gray-200 rounded w-3/4" />
      <div className="h-4 bg-gray-200 rounded w-1/2" />
    </div>
  </div>
));

EventCardSkeleton.displayName = 'EventCardSkeleton';
EventsList.displayName = 'EventsList';

export default EventsList;
