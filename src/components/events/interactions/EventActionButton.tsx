'use client';

import { Button } from '@/components/ui/Button';
import { UserPlus } from 'lucide-react';
import EventMainInfo from '../details/EventMainInfo';
import { EventWithDetails } from '@/types/event';

interface EventActionButtonProps {
  event: EventWithDetails;
  loading: boolean;
  isCapacityReached: boolean;
  currentAttendees: number;
  availableSpots: number | null;
  isSameDay: boolean;
  startDate: Date;
  endDate: Date;
  onJoinClick: () => void;
  onPurchaseTickets: () => void;
  formatPrice: (price: number) => string;
}

const EventActionButton = ({
  event,
  loading,
  isCapacityReached,
  currentAttendees,
  availableSpots,
  isSameDay,
  startDate,
  endDate,
  onJoinClick,
  onPurchaseTickets,
  formatPrice,
}: EventActionButtonProps) => {
  if (event.expired) return null;

  // ✅ Free Event CTA
  if (event.isFree) {
    return (
      <Button
        className="w-full"
        size="lg"
        onClick={onJoinClick}
        disabled={isCapacityReached || loading}
      >
        <UserPlus className="h-4 w-4 mr-2" />
        {isCapacityReached ? 'Event Full' : 'Join Event'}
      </Button>
    );
  }

  // ✅ Paid Event CTA
  return (
    <EventMainInfo
      event={event}
      currentAttendees={currentAttendees}
      availableSpots={availableSpots}
      isSameDay={isSameDay}
      startDate={startDate}
      endDate={endDate}
      onPurchaseTickets={onPurchaseTickets}
      showModal
      triggerLabel={`Get Tickets - From ${formatPrice(
        parseFloat(event.tickets?.[0]?.price || '0')
      )}`}
    />
  );
};

export default EventActionButton;
