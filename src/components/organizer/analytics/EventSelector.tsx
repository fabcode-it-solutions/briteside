'use client';

import React from 'react';
import { useOrganizerEvents } from '@/hooks/useAnalytics';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';

interface EventSelectorProps {
  selectedEventId: string | null;
  onEventSelect: (eventId: string) => void;
}

const EventSelector: React.FC<EventSelectorProps> = ({ selectedEventId, onEventSelect }) => {
  const { data: eventsData, loading } = useOrganizerEvents({
    limit: 100, // Get all events for selector
    sortBy: 'startDate',
    sortOrder: 'desc',
  });

  if (loading) {
    return (
      <div className="relative">
        <div className="min-w-64 h-10 flex items-center justify-between px-3 border rounded-md bg-background animate-pulse">
          <div className="h-4 w-32 bg-muted rounded" />
          <div className="h-4 w-4 bg-muted rounded" />
        </div>
      </div>
    );
  }

  const events = eventsData?.events || [];
  const selectedEvent = events.find(event => event.id === selectedEventId);

  return (
    <div className="relative">
      <Select value={selectedEventId || ''} onValueChange={onEventSelect}>
        <SelectTrigger className="min-w-64">
          <SelectValue placeholder="Select an event..." />
        </SelectTrigger>
        <SelectContent>
          {events.map(event => (
            <SelectItem key={event.id} value={event.id}>
              {event.title} ({new Date(event.startDate).toLocaleDateString()})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default EventSelector;
