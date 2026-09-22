'use client';

import React from 'react';
import Image from 'next/image';
import {
  CalendarDays,
  MapPin,
  Globe,
  Lock,
  Users,
  Heart,
  ExternalLink,
  Camera,
} from 'lucide-react';
import Link from 'next/link';
import { EventWithDetails } from '@/types/event';
import EventInteractions from '../interactions/EventInteractions';
import EventEditButton from './EventEditButton';
import EventAdditionalDetail from './EventAdditionalDetail';
import EventOrganizerInfo from './EventOrganizerInfo';
import { ReportMenu } from '@/components/ui/ReportMenu';

interface EventHeaderProps {
  event: EventWithDetails;
  currentAttendees?: number;
  availableSpots?: number | null;
}

const EventHeader: React.FC<EventHeaderProps> = ({
  event,
  currentAttendees = 0,
  availableSpots,
}) => {
  const startDate = new Date(event.startDate);
  const formattedDate = startDate.toLocaleString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  const lowestTicketPrice = event.tickets?.length
    ? Math.min(...event.tickets.map(t => parseFloat(t.price)))
    : 0;

  return (
    <section className="w-full max-w-5xl mx-auto py-6">
      {/* Cover Image */}
      {event.coverImageUrl && (
        <div className="relative w-full overflow-hidden rounded-2xl aspect-video mb-6 shadow-sm">
          <Image
            src={Array.isArray(event.coverImageUrl) ? event.coverImageUrl[0] : event.coverImageUrl}
            alt={event.title}
            fill
            className="object-cover"
            priority
          />
          {(() => {
            let categoryName = '';
            if (event.categories && event.categories.length > 0) {
              categoryName = event.categories[0].name;
            } else if (event.category) {
              categoryName =
                typeof event.category === 'string' ? event.category : event.category.name;
            }
            if (!categoryName) return null;
            return (
              <>
                <span className="absolute top-3 left-3 bg-black/70  text-primary dark:text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm">
                  {categoryName}
                </span>
                <div className="absolute top-3 right-3 bg-black/70  text-primary dark:text-white text-xs px-1 py-1 rounded-full backdrop-blur-sm">
                  <ReportMenu type="event" eventId={event.id} />
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* Event Info Card */}
      <div className="bg-white shadow-md rounded-2xl p-6 mb-6 border border-gray-100">
        {/* Title + Type */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <h1 className="text-3xl font-bold text-gray-900">{event.title}</h1>

          <div className="flex flex-wrap gap-2">
            {event.category?.name && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                {event.category.name}
              </span>
            )}

            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                event.eventType === 'public'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-orange-100 text-orange-800'
              }`}
            >
              {event.eventType === 'public' ? (
                <>
                  <Globe className="w-3.5 h-3.5 mr-1" />
                  Public Event
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5 mr-1" />
                  Private Event
                </>
              )}
            </span>

            {event.isFree ? (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Free Event
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                Paid Event
              </span>
            )}
          </div>
        </div>

        {/* Date & Location */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex flex-col text-gray-700 text-sm">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-gray-500" />
              <span>{formattedDate}</span>
            </div>
            {event.venue?.address && (
              <div className="flex items-center gap-2 mt-1">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span>{event.venue.name}</span>
              </div>
            )}
          </div>

          <div className="text-right">
            <p className="text-2xl font-semibold text-gray-900">
              {event.isFree ? 'Free' : `$${lowestTicketPrice.toFixed(2)}`}
            </p>
            <p className="text-sm text-gray-500">per person</p>
          </div>
        </div>

        {/* Stats + Actions */}
        <div className="flex flex-wrap items-center justify-between border-t border-gray-100 pt-4">
          <div className="flex items-center gap-6 text-gray-700 text-sm">
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-gray-500" />
              <span>
                {currentAttendees > 0 ? `${currentAttendees} Attending` : 'No attendees yet'}
              </span>
            </div>

            {availableSpots !== null && availableSpots !== undefined && (
              <div className="flex items-center gap-1.5">
                <span className="text-gray-500">•</span>
                <span>
                  {availableSpots > 0 ? `${availableSpots} spots remaining` : 'Event is full'}
                </span>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-green-500" />
              <span>{event.likeCount || 0} Likes</span>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-3 sm:mt-0">
            <EventInteractions
              eventId={event.id}
              eventTitle={event.title}
              initialLiked={false}
              initialLikeCount={event.likeCount || 0}
              variant="minimal"
            />
            {event.organizer?.userId && (
              <EventEditButton
                event={{
                  id: event.id,
                  startDate: new Date(event.startDate),
                  organizer: {
                    userId: event.organizer.userId || '',
                  },
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Organizer Card */}
      {event.organizer && <EventOrganizerInfo organizer={event.organizer} />}
      {/* Event Location Section */}
      {event.venue && (
        <div className="bg-white rounded-2xl shadow-sm border border-input p-6 mt-4 flex flex-col gap-4">
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Event Location</h2>
          </div>
          <div className="mb-2 pl-1">
            <p className="font-medium text-gray-900 text-lg">{event.venue.name}</p>
            <p className="text-sm text-gray-700 font-mono bg-gray-50 rounded px-2 py-1 inline-block mt-1">
              {event.venue.address}
              {event.venue.city && `, ${event.venue.city}`}
              {event.venue.state && `, ${event.venue.state}`}
            </p>
          </div>
          <button
            className="self-start mt-2 px-5 py-2 bg-blue-600  text-primary dark:text-white rounded-lg shadow hover:bg-blue-700 transition-colors font-semibold flex items-center gap-2"
            onClick={() => {
              const address = encodeURIComponent(
                `${event.venue?.address ?? ''}${
                  event.venue?.city ? ', ' + event.venue.city : ''
                }${event.venue?.state ? ', ' + event.venue.state : ''}`
              );
              window.open(`https://www.google.com/maps/search/?api=1&query=${address}`, '_blank');
            }}
          >
            <MapPin className="w-5 h-5 mr-1" />
            Open in Google Maps
          </button>
        </div>
      )}

      {event.venueProfile && (
        <EventAdditionalDetail venue={event.venue} venueProfile={event.venueProfile} />
      )}

      {/* Event Media Section */}
      {event.media && event.media.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-input p-6 mt-4">
          <div className="flex items-center gap-3 mb-6">
            <Camera className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Event Media</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {event.media.map(media => (
              <div
                key={media.id}
                className="relative aspect-square overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-all duration-300 group animate-fade-in"
              >
                <Image
                  src={media.mediaUrl}
                  alt={media.caption || 'Event media'}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {media.caption && (
                  <div className="absolute bottom-0 left-0 right-0 bg-black/70  text-primary dark:text-white text-sm p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {media.caption}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default React.memo(EventHeader);
