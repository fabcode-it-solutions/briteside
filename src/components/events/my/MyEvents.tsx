'use client';

import React, { useState } from 'react';
import MyEventsTabs from './MyEventsTabs';
import EventGrid from '../shared/EventGrid';
import { useMyEvents } from '@/hooks/useEvents';
import { useUserStore } from '@/stores/userStore';

const MyEvents = React.memo(() => {
  const [timeFilter, setTimeFilter] = useState<'all' | 'upcoming' | 'past'>('all');
  const { organizer } = useUserStore();

  const { events, loading, error, pagination, loadMore, hasMore } = useMyEvents({
    timeFilter,
    organizerId: organizer?.id,
  });
  console.log(events, 'events>>>');
  return (
    <div className="space-y-6">
      <MyEventsTabs activeFilter={timeFilter} onFilterChange={setTimeFilter} />
      <EventGrid
        events={events}
        loading={loading}
        onLoadMore={loadMore}
        hasMore={hasMore}
        emptyMessage="You haven't created any events yet."
      />
    </div>
  );
});

MyEvents.displayName = 'MyEvents';

export default MyEvents;
