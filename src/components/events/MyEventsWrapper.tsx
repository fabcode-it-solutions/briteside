'use client';

import React, { Suspense, useState, useCallback, useMemo } from 'react';
import { useMyEvents } from '@/hooks/useEvents';
import EventsList from './lists/EventsList';
import EventsListSkeleton from './lists/EventsListSkeleton';
import Link from 'next/link';
import { Plus, Filter } from 'lucide-react';

const MyEventsWrapper = React.memo(() => {
  const [statusFilter, setStatusFilter] = useState<string>('');
  const { events, loading, error, refetch } = useMyEvents(
    statusFilter ? { status: statusFilter } : {}
  );
  console.log(events, 'events');
  const handleStatusChange = useCallback((status: string) => {
    setStatusFilter(status);
  }, []);

  const eventCounts = useMemo(() => {
    return {
      all: events.length,
      draft: events.filter(e => e.eventStatus === 'draft').length,
      published: events.filter(e => e.eventStatus === 'published').length,
    };
  }, [events]);

  const memoizedEventsList = useMemo(
    () => <EventsList events={events} loading={loading} />,
    [events, loading]
  );

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">Error: {error}</div>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Events</h1>
          <p className="text-gray-600">Manage your events and track their performance</p>
        </div>
        <Link
          href="/events/create"
          className="inline-flex items-center px-4 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create Event
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="mb-6">
        <div className="border-b border-input">
          <nav className="-mb-px flex space-x-8">
            {[
              { key: '', label: 'All Events', count: eventCounts.all },
              { key: 'draft', label: 'Drafts', count: eventCounts.draft },
              { key: 'published', label: 'Published', count: eventCounts.published },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => handleStatusChange(tab.key)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  statusFilter === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
                {tab.count > 0 && (
                  <span
                    className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                      statusFilter === tab.key
                        ? 'bg-blue-100 text-blue-600'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <Suspense fallback={<EventsListSkeleton />}>{memoizedEventsList}</Suspense>

      {events.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <Plus className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No events yet</h3>
          <p className="text-gray-500 mb-4">Get started by creating your first event.</p>
          <Link
            href="/events/create"
            className="inline-flex items-center px-4 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-5 h-5 mr-2" />
            Create Your First Event
          </Link>
        </div>
      )}
    </div>
  );
});

MyEventsWrapper.displayName = 'MyEventsWrapper';

export default MyEventsWrapper;
