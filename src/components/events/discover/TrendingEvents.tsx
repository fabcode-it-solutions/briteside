/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, MapPin, Users, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EventWithDetails } from '@/types/event';
import EventLikeButton from '../interactions/EventLikeButton';
import RedirectOverlay from '@/components/RedirectOverlay/RedirectOverlay';
import { useState } from 'react';
import { createPortal } from 'react-dom';

interface TrendingEventCardProps {
  event: EventWithDetails;
  limited?: number;
}

const formatDate = (dateString: string | Date) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
};

const formatTime = (dateString: string | Date) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
};

const formatPrice = (event: EventWithDetails | null | undefined) => {
  console.log(event, 'event>>');
  if (!event) return 'View Pricing';
  if (event.isFree) return 'Free';
  if (event.lowestTicketPrice) {
    const price =
      typeof event.lowestTicketPrice === 'string'
        ? parseFloat(event.lowestTicketPrice)
        : event.lowestTicketPrice;
    return `${price.toFixed(2)}`;
  }
  return 'View Pricing';
};

const TrendingEventCard = React.memo<TrendingEventCardProps>(({ event }) => {
  const router = useRouter();
  const [redirectOverlay, setRedirectOverlay] = useState({ visible: false });
  if (!event || !event.id) {
    return null;
  }

  const handleCardClick = () => {
    setRedirectOverlay({ visible: true });
    setTimeout(() => router.push(`/events/${event.slug}`), 1000);
  };

  const eventImage = (() => {
    if (Array.isArray(event.coverImages) && event.coverImages.length > 0) {
      return event.coverImages[0];
    }
    if (typeof event.coverImages === 'string') {
      return event.coverImages;
    }
    return '/assets/images (1).png';
  })();

  console.log(event, eventImage, 'eventImage');
  const venueName = event.venue?.name || event.venue?.city || 'Location TBA';

  return (
    <>
      {typeof window !== 'undefined' &&
        createPortal(<RedirectOverlay visible={redirectOverlay.visible} />, document.body)}
      <Card
        className="overflow-hidden hover-lift cursor-pointer min-w-[280px]"
        onClick={handleCardClick}
      >
        <CardContent className="p-0">
          <div className="relative">
            <img src={eventImage} alt={event.title} className="w-full h-40 object-cover" />
            <Badge className="absolute top-3 left-3 bg-gradient-to-r from-orange-500 to-red-500 text-primary">
              <TrendingUp className="h-3 w-3 mr-1" />
              Trending
            </Badge>
            {(() => {
              let categoryName = '';
              if (event.categories && event.categories.length > 0) {
                categoryName = event.categories[0].name;
              } else if (event.category) {
                categoryName =
                  typeof event.category === 'string' ? event.category : event.category.name;
              }
              if (!categoryName) return null;
              return <Badge className="absolute top-3 right-3">{categoryName}</Badge>;
            })()}
          </div>

          <div className="p-4">
            <h3 className="font-medium text-base mb-2 line-clamp-1">{event.title}</h3>

            <div className="flex items-center gap-2 mb-2 text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span className="text-xs">
                {formatDate(event.startDate)} · {formatTime(event.startDate)}
              </span>
            </div>

            <div className="flex items-center gap-2 mb-3 text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span className="text-xs line-clamp-1">{venueName}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-medium text-sm">${formatPrice(event)}</span>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <Users className="h-3 w-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {event.tickets?.reduce((sum, ticket) => sum + ticket.quantitySold, 0)}
                  </span>
                </div>
                <div className="flex" onClick={e => e.stopPropagation()}>
                  <EventLikeButton
                    eventId={event.id}
                    initialCount={event.likeCount || 0}
                    showCount={true}
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
});

TrendingEventCard.displayName = 'TrendingEventCard';

export default TrendingEventCard;
