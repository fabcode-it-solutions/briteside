'use client';

/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState } from 'react';
import { EventWithDetails } from '@/types/event';
import TicketPurchaseSection from '../purchase/TicketPurchaseModal';

import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/Dialog';

interface TicketPurchaseData {
  tickets: {
    ticketId: string;
    quantity: number;
    price: number;
    name: string;
    maxPerOrder?: number;
  }[];
  merchandise: {
    merchandiseId: string;
    quantity: number;
    price: number;
    name: string;
  }[];
}

interface EventMainInfoProps {
  event: EventWithDetails;
  currentAttendees: number;
  availableSpots: number | null;
  isSameDay: boolean;
  startDate: Date;
  endDate: Date;
  onPurchaseTickets: (data: TicketPurchaseData) => void;

  /** NEW */
  showModal?: boolean;
  triggerLabel?: string;
}

/* ------------------ CORE CONTENT (UNCHANGED LOGIC) ------------------ */
const EventMainInfoBody: React.FC<Omit<EventMainInfoProps, 'showModal' | 'triggerLabel'>> = ({
  event,
  onPurchaseTickets,
}) => {
  const [tabSelected] = useState<'About' | 'Chat'>('About');

  return (
    <div className="lg:col-span-2 space-y-8 ">
      {!event.isFree && <TicketPurchaseSection event={event} onPurchase={onPurchaseTickets} />}

      {/* Your existing commented sections stay exactly the same */}
    </div>
  );
};

/* ------------------ WRAPPER COMPONENT ------------------ */
const EventMainInfo: React.FC<EventMainInfoProps> = ({
  event,
  currentAttendees,
  availableSpots,
  isSameDay,
  startDate,
  endDate,
  onPurchaseTickets,
  showModal = false,
  triggerLabel = 'View Ticket Details',
}) => {
  // ✅ INLINE VERSION
  if (!showModal) {
    return (
      <EventMainInfoBody
        event={event}
        currentAttendees={currentAttendees}
        availableSpots={availableSpots}
        isSameDay={isSameDay}
        startDate={startDate}
        endDate={endDate}
        onPurchaseTickets={onPurchaseTickets}
      />
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="w-full shadow-lg !py-6">{triggerLabel}</Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col data-[state=open]:animate-dialog-fade-in">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>{event.title}</DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto flex-1">
          <EventMainInfoBody
            event={event}
            currentAttendees={currentAttendees}
            availableSpots={availableSpots}
            isSameDay={isSameDay}
            startDate={startDate}
            endDate={endDate}
            onPurchaseTickets={onPurchaseTickets}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default React.memo(EventMainInfo);
