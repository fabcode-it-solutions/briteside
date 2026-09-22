import { Suspense } from 'react';
import MyEventsWrapper from '@/components/events/MyEventsWrapper';
import EventsListSkeleton from '@/components/events/lists/EventsListSkeleton';

export default function MyEventsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Suspense fallback={<EventsListSkeleton />}>
        <MyEventsWrapper />
      </Suspense>
    </div>
  );
}
