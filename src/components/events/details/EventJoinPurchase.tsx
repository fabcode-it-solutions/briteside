import React from 'react';
import { Ticket } from 'lucide-react';
import { EventWithDetails, UserEventStatus } from '@/types/event';

interface EventJoinPurchaseProps {
  event: EventWithDetails;
  isEventExpired: boolean;
  userStatus: UserEventStatus | null;
  isCapacityReached: boolean;
  loading: boolean;
  user: object | null;
  availableSpots: number | null;
  setShowTickets: (show: boolean) => void;
  setShowJoinModal: (show: boolean) => void;
  setShowPurchaseModal: (show: boolean) => void;
}

const EventJoinPurchase: React.FC<EventJoinPurchaseProps> = ({
  event,
  isEventExpired,
  userStatus,
  isCapacityReached,
  loading,
  user,
  setShowTickets,
  setShowJoinModal,
}) => (
  <div className="bg-white rounded-xl shadow-sm border border-input p-6 text-center">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">
      {event.isFree ? 'Join Event' : 'Your Tickets'}
    </h3>

    {isEventExpired ? (
      <div className="py-4">
        <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800 mb-2">
          Event Expired
        </div>
        <p className="text-sm text-gray-600">
          This event has already started or ended. Tickets are no longer available.
        </p>
        {userStatus?.hasJoined && (
          <button
            onClick={() => setShowTickets(true)}
            className="mt-3 w-full bg-gray-600  text-primary dark:text-white py-2 px-4 rounded-lg font-medium hover:bg-gray-700 transition-colors"
          >
            View My Tickets ({userStatus.ticketCount})
          </button>
        )}
      </div>
    ) : userStatus?.hasJoined ? (
      <div className="space-y-2">
        <button
          onClick={() => setShowTickets(true)}
          className="w-full bg-green-600  text-primary dark:text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors"
        >
          View My Tickets ({userStatus.ticketCount})
        </button>
        <div className="text-center">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            ✓ Joined Event
          </span>
        </div>
      </div>
    ) : isCapacityReached ? (
      <button
        disabled
        className="w-full bg-gray-400  text-primary dark:text-white py-3 px-4 rounded-lg font-medium cursor-not-allowed"
      >
        Event Full
      </button>
    ) : event.isFree ? (
      <button
        onClick={() => setShowJoinModal(true)}
        disabled={loading || !user}
        className="w-full bg-blue-600  text-primary dark:text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Joining...' : user ? 'Join Free Event' : 'Login to Join'}
      </button>
    ) : (
      <div className="flex flex-col items-center justify-center py-6 space-y-3">
        <div className="flex space-x-2">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="w-10 h-10 flex items-center justify-center bg-gray-100 text-gray-400 rounded-lg"
            >
              <Ticket className="w-5 h-5" />
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-600 max-w-xs">You haven’t purchased any tickets yet.</p>
      </div>
    )}

    <p className="text-xs text-gray-500 mt-2 text-center">
      {isEventExpired
        ? 'Event has expired - tickets no longer available'
        : userStatus?.hasJoined
          ? 'You have successfully joined this event'
          : isCapacityReached
            ? 'This event has reached maximum capacity'
            : event.isFree
              ? 'Click to confirm your attendance'
              : 'Manage your ticket purchases in the tickets section'}
    </p>
  </div>
);

export default React.memo(EventJoinPurchase);
