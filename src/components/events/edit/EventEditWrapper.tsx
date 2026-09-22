// components/events/edit/EventEditWrapper.tsx

'use client';

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useEvent, useEventSlug } from '@/hooks/useEvents';
import EventEditForm from './EventEditForm';
import EventDetailsSkeleton from '../details/EventDetailsSkeleton';
import EventNotFound from '../details/EventNotFound';
import { Button } from '@/components/ui/Button';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface EventEditWrapperProps {
  eventSlug: string; // Changed from eventId to eventSlug
}

const EventEditWrapper = React.memo(({ eventSlug }: EventEditWrapperProps) => {
  const router = useRouter();
  const { user } = useAuth();
  const { eventId } = useEventSlug(eventSlug); // Now passing slug
  const { event, loading, error } = useEvent(eventId!); // Using eventId derived from slug
  if (loading) {
    return <EventDetailsSkeleton />;
  }

  if (error || !event) {
    return <EventNotFound />;
  }

  // Check if user is the organizer
  const isOrganizer = user?.id === event.organizer?.userId;

  if (!isOrganizer) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
        <p className="text-gray-600">You don&apos;t have permission to edit this event.</p>
      </div>
    );
  }

  // Check if event starts in more than 3 days
  const eventStartDate = new Date(event.startDate);
  const threeDaysFromNow = new Date();
  threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

  if (eventStartDate <= threeDaysFromNow) {
    return (
      <div className="max-w-2xl mx-auto text-center h-full overflow-hidden flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold  text-primary dark:text-white mb-4">Edit Not Allowed</h1>
        <p className="text-primary">Events cannot be edited within 3 days of the start date.</p>
        <Button variant="secondary" onClick={() => router.back()} className="mt-7">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Events
        </Button>
      </div>
    );
  }

  // Transform event data to match EventForEdit interface
  const eventForEdit = {
    ...event,
    coverImages: event.coverImages || [],
    categoryIds:
      event.categories && event.categories.length > 0
        ? event.categories.map(cat => cat.id)
        : event.categoryIds || (event.category?.id ? [event.category.id] : []),
    eventType:
      event.eventType === 'public' || event.eventType === 'private'
        ? event.eventType
        : ('public' as 'public' | 'private'),
    sessions: Array.isArray(event.sessions)
      ? event.sessions.map((s, idx) => ({
          id: s.id,
          title: s.title,
          description: s.description,
          date: s.date,
          startTime: s.startTime,
          endTime: s.endTime,
        }))
      : undefined,
    tickets: event.tickets?.map(ticket => ({
      name: ticket.name,
      description: ticket.description,
      price: parseFloat(ticket.price),
      quantityAvailable: ticket.quantityAvailable,
      salesStart: new Date().toISOString(), // Default values since not in EventWithDetails
      salesEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      minTicketsPerOrder: 1,
      maxTicketsPerOrder: 10,
    })),
    merchandise: event.merchandise?.map(item => ({
      name: item.name,
      price: parseFloat(item.price),
      quantityAvailable: item.quantityAvailable,
    })),
    venue: event.venue
      ? {
          id: event.venue.id,
          name: event.venue.name,
          address: event.venue.address,
          city: event.venue.city,
          state: event.venue.state,
          country: event.venue.country,
          isVerified: false,
          createdBy: '',
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      : undefined,
    organizer: event.organizer
      ? {
          user: {
            id: event.organizer.userId || '',
          },
        }
      : undefined,
    isRefundable: event.isRefundable,
    refundCutoffDays: event.refundCutoffDays,
  };
  console.log(eventForEdit, 'eventForEdit');
  return <EventEditForm event={eventForEdit} />;
});

EventEditWrapper.displayName = 'EventEditWrapper';

export default EventEditWrapper;
