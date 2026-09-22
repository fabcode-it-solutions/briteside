'use client';

import * as React from 'react';
import { Calendar, MapPin, Users } from 'lucide-react';
import { format } from 'date-fns';
import { EventWithDetails } from '@/types/event';

interface EventSession {
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
}
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';

import { Loader2 } from 'lucide-react';

interface FreeEventJoinModalProps {
  event: EventWithDetails;
  isOpen: boolean;
  onClose: () => void;
  onJoin: (quantity?: number, sessionIndex?: number) => void;
  availableSpots?: number | null;
  loading?: boolean;
}

const FreeEventJoinModal = ({
  event,
  isOpen,
  onClose,
  onJoin,
  availableSpots,
  loading = false,
}: FreeEventJoinModalProps) => {
  const [quantity, setQuantity] = React.useState(1);
  const [selectedSession, setSelectedSession] = React.useState(0);

  console.log('Event sessions:', event.sessions);

  const startDate = new Date(event.startDate);
  const endDate = new Date(event.endDate);
  const isSameDay = startDate.toDateString() === endDate.toDateString();

  const maxQuantity = availableSpots ? Math.min(10, availableSpots) : 10;

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-w-md">
        {loading && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
            <div className="flex flex-col items-center space-y-4">
              <Loader2 className="h-12 w-12  text-primary dark:text-white animate-spin" />
              <p className="text-sm  text-primary dark:text-white font-medium">Processing...</p>
            </div>
          </div>
        )}
        {/* Header */}
        <DialogHeader>
          <DialogTitle>Join Free Event</DialogTitle>
        </DialogHeader>

        {/* Content */}
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-lg font-medium  mb-2">{event.title}</h3>
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-background border-input border text-primary">
              Free Event
            </span>
          </div>

          {/* Event Info */}
          <div className="space-y-4">
            {/* Date */}
            <div className="flex items-start">
              <Calendar className="w-5 h-5 text-gray-400 mt-0.5 mr-3" />
              <div>
                <p className="font-medium ">{format(startDate, 'EEEE, MMMM d, yyyy')}</p>
                <p className="text-sm text-gray-600">
                  {isSameDay
                    ? `${format(startDate, 'h:mm a')} - ${format(endDate, 'h:mm a')}`
                    : `${format(startDate, 'MMM d, h:mm a')} - ${format(endDate, 'MMM d, h:mm a')}`}
                </p>
              </div>
            </div>

            {/* Venue */}
            {event.venue && (
              <div className="flex items-start">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5 mr-3" />
                <div>
                  <p className="font-medium ">{event.venue.name}</p>
                  <p className="text-sm text-gray-600">
                    {event.venue.address}
                    {event.venue.city && `, ${event.venue.city}`}
                  </p>
                </div>
              </div>
            )}

            {/* Capacity */}
            {event.capacity && (
              <div className="flex items-center">
                <Users className="w-5 h-5 text-gray-400 mr-3" />
                <div>
                  <span className="">Maximum {event.capacity} attendees</span>
                  {availableSpots !== null && availableSpots !== undefined && (
                    <p className="text-sm text-gray-600">
                      {availableSpots > 0 ? `${availableSpots} spots remaining` : 'Event is full'}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Session Selection */}
          {event.sessions && event.sessions.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Session</label>
              <select
                value={selectedSession}
                onChange={e => setSelectedSession(Number(e.target.value))}
                className="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {event.sessions.map((session, index) => {
                  const sessionStart = new Date(session.startTime);
                  const sessionEnd = new Date(session.endTime);
                  const sessionSameDay = sessionStart.toDateString() === sessionEnd.toDateString();
                  return (
                    <option key={index} value={index}>
                      {`${format(sessionStart, 'MMM d, yyyy')} - ${format(sessionStart, 'h:mm a')} - ${format(sessionEnd, 'h:mm a')}`}
                    </option>
                  );
                })}
              </select>
            </div>
          )}

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Number of tickets
            </label>
            <select
              value={quantity}
              onChange={e => setQuantity(Number(e.target.value))}
              className="w-full px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {Array.from({ length: maxQuantity }, (_, i) => i + 1).map(num => (
                <option key={num} value={num}>
                  {num} ticket{num > 1 ? 's' : ''}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">Maximum {maxQuantity} tickets per person</p>
          </div>

          <div className="bg-background border border-input rounded-lg p-3">
            <p className="text-sm text-accent-foreground">
              <strong>Confirmation:</strong> You are confirming attendance for {quantity} ticket
              {quantity > 1 ? 's' : ''}.
            </p>
          </div>
        </div>

        {/* Footer */}
        <DialogFooter>
          <button
            onClick={onClose}
            className="px-4 py-2 border border-input rounded-lg hover:bg-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={() =>
              onJoin(
                quantity,
                event.sessions && event.sessions.length > 0 ? selectedSession : undefined
              )
            }
            className="px-4 py-2 bg-accent  text-primary dark:text-white rounded-lg hover:bg-accent/70 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? 'Processing...' : `Confirm (${quantity})`}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
export default FreeEventJoinModal;
