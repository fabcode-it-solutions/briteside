'use client';

import React, { Suspense } from 'react';
import EventsLayout from '@/components/events/EventsLayout';
import EventsListSkeleton from '@/components/events/lists/EventsListSkeleton';

export default function EventsPage() {
  return (
    <Suspense fallback={<EventsListSkeleton />}>
      <EventsLayout />
    </Suspense>
  );
}
