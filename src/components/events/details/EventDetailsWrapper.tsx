/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import EventDetailsContent from './EventDetailsContent';
import EventDetailsSkeleton from './EventDetailsSkeleton';
import { EventWithDetails, UserEventStatus } from '@/types/event';
import { apiClient } from '@/lib/api-client';
import EventNotFound from '@/app/(userActivity)/events/[slug]/not-found';

interface EventDetailsWrapperProps {
  eventSlug: string;
  ssrEvent: EventWithDetails | null;
  initialUserStatus?: UserEventStatus | null;
}

export default function EventDetailsWrapper({
  eventSlug,
  ssrEvent,
  initialUserStatus,
}: EventDetailsWrapperProps) {
  const router = useRouter();
  const [event, setEvent] = useState<EventWithDetails | null>(ssrEvent);
  const [loading, setLoading] = useState(!ssrEvent);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ssrEvent) {
      setEvent(ssrEvent);
      setLoading(false);
      return;
    }

    async function fetchEvent() {
      try {
        setLoading(true);
        setError(null);

        // Fixed: /events/slug/:slug
        const response = await apiClient.get(`/events/slug/${eventSlug}`);

        if (response.success) {
          const eventData = response.data?.event || response.data;
          setEvent(eventData);
        } else {
          setError('Failed to load event');
        }
      } catch (err: any) {
        console.error('Error fetching event:', err);
        setError(err?.message || 'Failed to load event');
      } finally {
        setLoading(false);
      }
    }
    fetchEvent();
  }, [eventSlug, ssrEvent]);

  if (loading) {
    return <EventDetailsSkeleton />;
  }

  if (error || !event) {
    return <EventNotFound />;
  }

  return <EventDetailsContent event={event} initialUserStatus={initialUserStatus} />;
}
