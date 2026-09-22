'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/contexts/AuthContext';
import { EventWithDetails, UserEventStatus } from '@/types/event';
import TicketPage from '@/components/tickets/TicketModal';
import AddToCalendarButton from '@/components/wallet/AddToCalender';

interface Props {
  eventSlug: string;
}

export default function EventTicketPage({ eventSlug }: Props) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [loading, setLoading] = useState(true);
  const [event, setEvent] = useState<EventWithDetails | null>(null);
  const [userStatus, setUserStatus] = useState<UserEventStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const toDateStr = (d: Date) => d.toISOString().split('T')[0];
  const toTimeStr = (d: Date) =>
    d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const TicketLoadingSkeleton = () => {
    return (
      <div className="max-w-2xl mx-auto space-y-6 p-4">
        <div className="h-10 w-32 bg-muted animate-pulse rounded" />
        <div className="p-0">
          <div className="relative h-48 rounded-lg overflow-hidden bg-muted animate-pulse" />
        </div>
        <div className="mt-6 border rounded-lg">
          <div className="p-6 space-y-6">
            <div className="h-6 w-40 bg-muted animate-pulse rounded" />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="h-3 w-24 bg-muted animate-pulse rounded mb-2" />
                <div className="h-4 w-40 bg-muted animate-pulse rounded" />
              </div>
              <div>
                <div className="h-3 w-24 bg-muted animate-pulse rounded mb-2" />
                <div className="h-4 w-32 bg-muted animate-pulse rounded" />
              </div>
              <div>
                <div className="h-3 w-24 bg-muted animate-pulse rounded mb-2" />
                <div className="h-4 w-20 bg-muted animate-pulse rounded" />
              </div>
              <div>
                <div className="h-3 w-24 bg-muted animate-pulse rounded mb-2" />
                <div className="h-4 w-24 bg-muted animate-pulse rounded" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="h-3 w-28 bg-muted animate-pulse rounded mb-2" />
                <div className="h-4 w-24 bg-muted animate-pulse rounded" />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-9 w-28 bg-muted animate-pulse rounded" />
                <div className="h-9 w-28 bg-muted animate-pulse rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // useEffect(() => {
  //   if (authLoading) {
  //     return;
  //   }
  //   if (!user) {
  //     console.log('[Ticket Page] No user found, redirecting to event page');
  //     router.push(`/events/${eventSlug}`); // Using slug
  //     return;
  //   }

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('[Ticket Page] Fetching event and ticket data...');

      const eventResult = await apiClient.get(`/events/slug/${eventSlug}`);
      console.log('[Ticket Page] Event result:', eventResult);

      if (eventResult.success) {
        const eventData = eventResult.data?.event || eventResult.data;
        setEvent(eventData);

        const statusResult = await apiClient.get(`/events/${eventData.id}/user-status`);
        console.log('[Ticket Page] Status result:', statusResult);

        if (statusResult.success) {
          const statusData = statusResult.data?.userStatus || statusResult.data;
          setUserStatus(statusData);
          const hasTickets =
            statusData?.tickets &&
            (Array.isArray(statusData.tickets)
              ? statusData.tickets.length > 0
              : statusData.tickets === true);

          if (!hasTickets) {
            setError('You do not have any tickets for this event.');
          }
        } else {
          throw new Error('Failed to load ticket status');
        }
      } else {
        throw new Error('Failed to load event');
      }
    } catch (err) {
      console.error('[Ticket Page] Error:', err);
      setError(err instanceof Error ? err.message : 'Failed to load tickets. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [eventSlug, user?.id]);

  useEffect(() => {
    if (authLoading) {
      return;
    }
    if (!user) {
      console.log('[Ticket Page] No user found, redirecting to event page');
      router.push(`/events/${eventSlug}`); // Using slug
      return;
    }

    fetchData();
  }, [user?.id, authLoading, eventSlug, router, fetchData]); // Changed dependency from eventId to eventSlug

  if (authLoading) {
    return <TicketLoadingSkeleton />;
  }

  if (loading) {
    return <TicketLoadingSkeleton />;
  }

  if (
    error ||
    !event ||
    !userStatus?.tickets ||
    !Array.isArray(userStatus.tickets) ||
    userStatus.tickets.length === 0
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md px-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center">
            <svg
              className="w-8 h-8 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold">{error || 'Ticket Details Unavailable'}</h2>
          <p className="text-muted-foreground">
            {error
              ? 'There was a problem loading your tickets.'
              : "We found your registration but couldn't load the ticket details."}
          </p>
          <button
            onClick={() => router.back()}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            Back to Event
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* {event.startDate && (
      <div className="max-w-2xl mx-auto px-4 pt-4">
        <AddToCalendarButton
          title={event.title}
          description={event.description ?? undefined}
          location={
            event.venue
              ? [event.venue.name, event.venue.address, event.venue.city, event.venue.state]
                  .filter(Boolean)
                  .join(', ')
              : undefined
          }
          startDate={toDateStr(new Date(event.startDate))}
          startTime={toTimeStr(new Date(event.startDate))}
          endDate={toDateStr(new Date(event.endDate ?? event.startDate))}
          endTime={toTimeStr(new Date(event.endDate ?? event.startDate))}
          label="Add to My Calendar"
          listStyle="modal"
        />
      </div>
    )} */}
      <TicketPage
        tickets={Array.isArray(userStatus.tickets) ? userStatus.tickets : []}
        event={event}
        virtualDetails={userStatus.virtualDetails}
      />
    </>
  );
}
