'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Clock, MapPin, Users, CalendarX } from 'lucide-react';
import { upcomingEvents } from '@/types/group';
import Link from 'next/link';

interface Props {
  events: upcomingEvents[];
}

export function EventsTab({ events }: Props) {
  if (!events || events.length === 0) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Upcoming Events</h3>

        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-14 text-center space-y-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
              <CalendarX className="h-7 w-7 text-muted-foreground" />
            </div>

            <div className="space-y-1">
              <p className="text-base font-medium">No upcoming events</p>
              <p className="text-sm text-muted-foreground max-w-xs">
                This group hasn’t scheduled any events yet. Check back later or stay tuned for
                updates.
              </p>
            </div>

            {/* Optional CTA – keep or remove */}
            <Button variant="outline" size="sm" disabled>
              Events coming soon
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  console.log(events, 'events');
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Upcoming Events</h3>
      {events.map(event => (
        <Card key={event.id}>
          <CardContent className="p-6 flex justify-between items-center">
            <div className="space-y-2">
              <h4 className="font-semibold">{event.title}</h4>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {new Date(event.startDate).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    weekday: 'long',
                  })}
                </span>
                {(event.venueCity || event.venueState) && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {[event.venueCity, event.venueState].filter(Boolean).join(', ')}
                  </span>
                )}
                {event.capacity != null && (
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {event.checkInCount ?? 0}/{event.capacity}
                  </span>
                )}{' '}
              </div>
            </div>
            {/* ↓ use event.slug per event, fall back to event.id if slug missing */}
            <Link href={`/events/${event.slug ?? event.id}`}>
              <Button>Attend</Button>
            </Link>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
