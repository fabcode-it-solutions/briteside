import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { EventWithDetails } from '@/types/event';
import { Calendar, MapPin, Users, DollarSign } from 'lucide-react';

interface EventCardProps {
  event: EventWithDetails;
}

const EventCard = React.memo(({ event }: EventCardProps) => {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  const getLowestPrice = () => {
    if (event.isFree) return 'Free';
    if (!event.tickets?.length) return 'TBA';

    const prices = event.tickets.map(ticket => parseFloat(ticket.price));
    const minPrice = Math.min(...prices);
    return `$${minPrice.toFixed(2)}`;
  };

  const eventImage = (() => {
    if (event.media && event.media.length > 0) {
      const image = event.media.find(
        m => !m.mediaType || m.mediaType.toLowerCase().includes('image')
      );
      if (image) return image.mediaUrl;
    }
    if (event.coverImageUrl) return event.coverImageUrl;
    return '/assets/images (1).png';
  })();

  return (
    <Link href={`/events/${event.id}`}>
      <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden border border-gray-100">
        <div className="relative h-48 bg-gray-200">
          {event.coverImageUrl ? (
            <Image
              src={
                Array.isArray(event.coverImageUrl) ? event.coverImageUrl[0] : event.coverImageUrl
              }
              alt={event.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full bg-gradient-to-br from-blue-500 to-purple-600">
              <Calendar className="w-12 h-12 text-primary" />
            </div>
          )}
          <div className="absolute top-3 right-3">
            <span
              className={`px-2 py-1 text-xs font-medium rounded-full ${
                event.eventStatus === 'published'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-yellow-100 text-yellow-800'
              }`}
            >
              {event.eventStatus}
            </span>
          </div>
        </div>

        <div className="p-4">
          <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-2">{event.title}</h3>

          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-2" />
              <span>{formatDate(event.startDate)}</span>
            </div>

            {event.venue && (
              <div className="flex items-center">
                <MapPin className="w-4 h-4 mr-2" />
                <span className="truncate">
                  {event.venue.name}, {event.venue.city}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <DollarSign className="w-4 h-4 mr-1" />
                <span className="font-medium text-gray-900">{getLowestPrice()}</span>
              </div>

              {event.capacity && (
                <div className="flex items-center">
                  <Users className="w-4 h-4 mr-1" />
                  <span>{event.capacity} spots</span>
                </div>
              )}
            </div>
          </div>

          {event.organizer && (
            <div className="mt-3 pt-3 border-t border-gray-100">
              <p className="text-xs text-gray-500">by {event.organizer.businessName || ``}</p>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
});

EventCard.displayName = 'EventCard';

export default EventCard;
