import React from 'react';
import { format } from 'date-fns';
import { EventWithDetails } from '@/types/event';

interface EventStatusInfoProps {
  event: EventWithDetails;
}

const formatEventDate = (date: Date, formatStr: string) => {
  try {
    return format(date, formatStr);
  } catch {
    return 'Date unavailable';
  }
};

const EventStatusInfo: React.FC<EventStatusInfoProps> = ({ event }) => (
  <div className="bg-white rounded-xl shadow-sm border border-input p-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">Event Status</h3>
    <div className="space-y-3">
      <div className="flex justify-between">
        <span className="text-gray-600">Status</span>
        <span
          className={`font-medium ${
            event.eventStatus === 'published'
              ? 'text-green-600'
              : event.eventStatus === 'draft'
                ? 'text-yellow-600'
                : 'text-gray-600'
          }`}
        >
          {event.eventStatus?.charAt(0).toUpperCase() + event.eventStatus?.slice(1)}
        </span>
      </div>
      <div className="flex justify-between">
        <span className="text-gray-600">Created</span>
        <span className="text-gray-900">
          {event.createdAt ? formatEventDate(new Date(event.createdAt), 'MMM d, yyyy') : 'Unknown'}
        </span>
      </div>
    </div>
  </div>
);

export default React.memo(EventStatusInfo);
