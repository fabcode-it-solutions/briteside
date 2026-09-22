'use client';

import React from 'react';
import EventLikeButton from './EventLikeButton';
import EventShareButton from './EventShareButton';

interface EventInteractionsProps {
  eventId: string;
  eventSlug?: string;
  eventTitle: string;
  initialLiked?: boolean;
  initialLikeCount?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal';
  layout?: 'horizontal' | 'vertical';
}

const EventInteractions = React.memo<EventInteractionsProps>(
  ({
    eventId,
    eventSlug,
    eventTitle,
    initialLiked = false,
    initialLikeCount = 0,
    size = 'md',
    variant = 'default',
    layout = 'horizontal',
  }) => {
    const containerClasses =
      layout === 'horizontal' ? 'flex items-center gap-3' : 'flex flex-col gap-2';

    return (
      <div className={containerClasses}>
        <EventLikeButton
          eventId={eventId}
          initialLiked={initialLiked}
          initialCount={initialLikeCount}
          size={size}
          variant={variant}
        />
        <EventShareButton
          eventSlug={eventSlug}
          eventTitle={eventTitle}
          size={size}
          variant={variant}
        />
      </div>
    );
  }
);

EventInteractions.displayName = 'EventInteractions';

export default EventInteractions;
