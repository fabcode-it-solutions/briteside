import React from 'react';
import { EventWithDetails, UserEventStatus } from '@/types/event';
import EventTicketsInfo from './EventTicketsInfo';
import EventMerchandiseInfo from './EventMerchandiseInfo';
import EventJoinPurchase from './EventJoinPurchase';
import EventStatusInfo from './EventStatusInfo';

interface EventSidebarProps {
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

const EventSidebar: React.FC<EventSidebarProps> = ({
  event,
  isEventExpired,
  userStatus,
  isCapacityReached,
  loading,
  user,
  availableSpots,
  setShowTickets,
  setShowJoinModal,
  setShowPurchaseModal,
}) => (
  <div className="space-y-6">
    <EventTicketsInfo tickets={event.tickets} />
    <EventMerchandiseInfo merchandise={event.merchandise} />
    <EventJoinPurchase
      event={event}
      isEventExpired={isEventExpired}
      userStatus={userStatus}
      isCapacityReached={isCapacityReached}
      loading={loading}
      user={user}
      availableSpots={availableSpots}
      setShowTickets={setShowTickets}
      setShowJoinModal={setShowJoinModal}
      setShowPurchaseModal={setShowPurchaseModal}
    />
    <EventStatusInfo event={event} />
  </div>
);

export default React.memo(EventSidebar);
