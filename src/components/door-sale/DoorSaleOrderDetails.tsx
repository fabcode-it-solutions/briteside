'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle, Loader2, XCircle } from 'lucide-react';
import { useDoorSalePublic } from '@/hooks/useDoorSalePublic';
import type { GuestOrderBundle, GuestPurchasedTicket } from '@/types/doorSale';
import TicketPage from '@/components/tickets/TicketModal';
import { EventWithDetails, ticket as TicketType } from '@/types/event';
import Link from 'next/link';

interface DoorSaleOrderDetailsProps {
  orderId: string;
}

const POLL_INTERVAL_MS = 3000;
const MAX_RETRIES = 10;

/** Map a door-sale GuestPurchasedTicket → the shape TicketPage expects */
const mapGuestTicket = (t: GuestPurchasedTicket): TicketType => ({
  id: t.id,
  ticketCode: t.ticketCode,
  holderName: t.holderName,
  holderEmail: t.holderEmail ?? '',
  holderPhone: t.holderPhone ?? '',
  price: t.price,
  status: t.status,
  qrCode: t.qrCode ?? t.ticketCode,
  qrCodeUrl: t.qrCodeUrl ?? null,
  purchasedAt: t.purchasedAt,
  eventId: t.eventId,
  ticketTierId: t.ticketTierId,
  eventScheduleId: null,
  userId: '',
  organizerId: '',
  qrImageS3Key: '',
  isUsed: false,
  usedAt: null,
  usedBy: null,
  scanCount: 0,
  lastScannedAt: null,
  firstScannedAt: null,
  transferredTo: null,
  transferredAt: null,
  refundedAt: null,
  refundAmount: null,
  updatedAt: t.purchasedAt,
});

const DoorSaleOrderDetails = ({ orderId }: DoorSaleOrderDetailsProps) => {
  const { getOrder, orderLoading, orderError } = useDoorSalePublic();
  const [bundle, setBundle] = useState<GuestOrderBundle | null>(null);
  const [pollExhausted, setPollExhausted] = useState(false);
  const retriesRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    const result = await getOrder(orderId);
    if (!result) return;

    setBundle(result);

    const needsPoll =
      result.order.status === 'pending' ||
      (result.order.status === 'paid' && result.tickets.length === 0);

    if (needsPoll) {
      if (retriesRef.current >= MAX_RETRIES) {
        setPollExhausted(true);
        return;
      }
      retriesRef.current += 1;
      timerRef.current = setTimeout(load, POLL_INTERVAL_MS);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  useEffect(() => {
    load();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [load]);

  /* ── Loading (first fetch) ── */
  if (orderLoading && !bundle) {
    return (
      <div className="flex items-center justify-center py-12 gap-2 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Loading your order…</span>
      </div>
    );
  }

  /* ── Error (first fetch) ── */
  if (orderError && !bundle) {
    return (
      <div className="flex items-center justify-center py-12 gap-2 text-destructive">
        <XCircle className="h-5 w-5" />
        <span>{orderError}</span>
      </div>
    );
  }

  if (!bundle) return null;
  const { order, tickets } = bundle;

  /* ── Cancelled ── */
  if (order.status === 'cancelled') {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <XCircle className="h-10 w-10 text-destructive" />
        <p className="font-semibold text-lg">Order Cancelled</p>
        <p className="text-muted-foreground text-sm">
          This order was cancelled and no charge was made.
        </p>
      </div>
    );
  }

  /* ── Pending / tickets not yet issued ── */
  if (order.status === 'pending' || tickets.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="font-semibold text-lg">Processing your tickets…</p>
        {pollExhausted ? (
          <p className="text-muted-foreground text-sm max-w-sm">
            This is taking longer than expected. Your tickets will be sent to{' '}
            <strong>{order.guestEmail}</strong> once payment is confirmed.
          </p>
        ) : (
          <p className="text-muted-foreground text-sm">
            We&apos;re confirming your payment, hang tight.
          </p>
        )}
      </div>
    );
  }

  /* ── No event data (shouldn't happen, but safe fallback) ── */
  if (!event) {
    return (
      <div className="flex items-center justify-center py-12 gap-2 text-destructive">
        <XCircle className="h-5 w-5" />
        <span>Event details could not be loaded.</span>
      </div>
    );
  }

  /* ── Paid + tickets ready → reuse TicketPage ── */
  const mappedTickets = tickets.map(mapGuestTicket);

  return (
    <>
      {/* Confirmation banner */}
      <div className="flex items-start gap-3 p-4 mb-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg max-w-2xl mx-auto">
        <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
        <div>
          <p className="font-semibold text-green-800 dark:text-green-200">Payment Confirmed</p>
          <p className="text-sm text-green-700 dark:text-green-300">
            Tickets issued for <strong>{order.guestName}</strong> · {order.guestEmail}
          </p>
          {order.receiptUrl && (
            <Link
              href={order.receiptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-green-700 dark:text-green-300 underline mt-0.5 inline-block"
            >
              View receipt
            </Link>
          )}
        </div>
      </div>

      <TicketPage tickets={mappedTickets} event={order.event} />
    </>
  );
};

export default DoorSaleOrderDetails;
