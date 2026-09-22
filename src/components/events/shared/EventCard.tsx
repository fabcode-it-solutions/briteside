/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, MapPin, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { EventWithDetails } from '@/types/event';
import EventLikeButton from '../interactions/EventLikeButton';
import RedirectOverlay from '@/components/RedirectOverlay/RedirectOverlay';
import { createPortal } from 'react-dom';

interface DiscoverEventCardProps {
  event: EventWithDetails;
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
  if (!event) return 'Paid';
  if (event.isFree) return 'Free';
  if (event.lowestTicketPrice) {
    const price =
      typeof event.lowestTicketPrice === 'string'
        ? parseFloat(event.lowestTicketPrice)
        : event.lowestTicketPrice;
    return `${price.toFixed(2)}`;
  }
  if (event.tickets && event.tickets.length > 0) {
    const prices = event.tickets.map(t => Number(t.price || 0)).filter(p => !Number.isNaN(p));
    if (prices.length > 0) return `${Math.min(...prices).toFixed(2)}`;
  }
  return 'Paid';
};

const DiscoverEventCard = React.memo<DiscoverEventCardProps>(({ event }) => {
  const router = useRouter();
  const [redirectOverlay, setRedirectOverlay] = React.useState({
    visible: false,
  });

  // Early return if event is invalid
  if (!event || !event.id) {
    return null;
  }

  const handleCardClick = () => {
    setRedirectOverlay({ visible: true });
    setTimeout(() => router.push(`/events/${event.slug}`), 1000);
  };

  const eventImage = Array.isArray(event.coverImages)
    ? event.coverImages[0]
    : event.coverImages || '/assets/images (1).png';
  const venueName = event.venue?.name || event.venue?.city || 'Location TBA';
  const mediaUrl = Array.isArray(event.coverImages)
    ? event.coverImages[0]
    : event.coverImages || '/assets/images (1).png';
  const isVideo = (url: string) => {
    const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov'];
    return videoExtensions.some(ext => url.toLowerCase().endsWith(ext));
  };
  const hasVideo = isVideo(mediaUrl);
  return (
    <>
      {typeof window !== 'undefined' &&
        createPortal(<RedirectOverlay visible={redirectOverlay.visible} />, document.body)}
      <Card className="overflow-hidden hover-lift cursor-pointer" onClick={handleCardClick}>
        <CardContent className="p-0">
          <div className="relative h-48 w-full overflow-hidden">
            {hasVideo ? (
              <video
                src={mediaUrl}
                className="w-full h-full object-cover"
                muted
                loop
                autoPlay
                playsInline
              />
            ) : (
              <img src={mediaUrl} alt={event.title} className="w-full h-full object-cover" />
            )}
            {event.featured && (
              <Badge className="absolute top-4 left-4 bg-attend-orange">Featured</Badge>
            )}
            {event.category?.name && (
              <Badge className="absolute top-4 right-4">{event.category.name}</Badge>
            )}
          </div>

          <div className="p-4">
            <h3 className="font-medium text-lg mb-2 line-clamp-1">{event.title}</h3>

            <div className="flex items-center gap-2 mb-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span className="text-sm">
                {formatDate(event.startDate)} · {formatTime(event.startDate)}
              </span>
            </div>

            <div className="flex items-center gap-2 mb-3 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span className="text-sm line-clamp-1">{venueName}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">$ {formatPrice(event)}</span>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {event.tickets?.reduce((sum, ticket) => sum + ticket.quantitySold, 0)}
                  </span>
                </div>

                <div onClick={e => e.stopPropagation()}>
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

DiscoverEventCard.displayName = 'DiscoverEventCard';

export default DiscoverEventCard;
