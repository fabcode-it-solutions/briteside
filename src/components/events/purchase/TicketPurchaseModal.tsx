'use client';

import React, { useState } from 'react';
import { Ticket, Loader2, Plus, Minus } from 'lucide-react';
import { EventWithDetails } from '@/types/event';
import { useStripePayment } from '@/hooks/useStripePayment';
import { format } from 'date-fns';

interface TicketPurchaseSectionProps {
  event: EventWithDetails;
  onPurchase: (data: PurchaseData) => void;
  trackingLinkId?: string | null;
}

interface TicketSelection {
  ticketId: string;
  quantity: number;
  price: number;
  name: string;
  maxPerOrder?: number;
  eventScheduleId?: string;
}

interface MerchandiseSelection {
  merchandiseId: string;
  quantity: number;
  price: number;
  name: string;
}

interface PurchaseData {
  tickets: TicketSelection[];
  merchandise: MerchandiseSelection[];
}

const TicketPurchaseSection = ({
  event,
  onPurchase,
  trackingLinkId,
}: TicketPurchaseSectionProps) => {
  const [ticketSelections, setTicketSelections] = useState<Record<string, number>>({});
  const [merchandiseSelections, setMerchandiseSelections] = useState<Record<string, number>>({});
  const [selectedSession, setSelectedSession] = useState(0);
  const [tierErrors, setTierErrors] = useState<Record<string, string>>({});

  const { processPayment, loading } = useStripePayment();

  const updateTicketQuantity = (
    ticketId: string,
    change: number,
    maxPerOrder?: number,
    groupDealSize?: number | null
  ) => {
    setTierErrors(prev => ({ ...prev, [ticketId]: '' }));
    setTicketSelections(prev => {
      const step = groupDealSize ?? 1;
      const current = prev[ticketId] || 0;
      const newQuantity = Math.max(0, current + change * step);
      const maxAllowed = maxPerOrder || 10;
      return { ...prev, [ticketId]: Math.min(newQuantity, maxAllowed) };
    });
  };

  const updateMerchandiseQuantity = (
    merchandiseId: string,
    change: number,
    maxAvailable: number
  ) => {
    setMerchandiseSelections(prev => {
      const current = prev[merchandiseId] || 0;
      const newQuantity = Math.max(0, current + change);
      return { ...prev, [merchandiseId]: Math.min(newQuantity, maxAvailable) };
    });
  };

  const getSubtotal = () => {
    const ticketTotal =
      event.tickets?.reduce((total, ticket) => {
        const quantity = ticketSelections[ticket.id] || 0;
        const price = parseFloat(ticket.price);
        const gds = ticket.groupDealSize;
        return total + (gds ? (quantity / gds) * price : price * quantity);
      }, 0) || 0;

    const merchandiseTotal =
      event.merchandise?.reduce((total, item) => {
        const quantity = merchandiseSelections[item.id] || 0;
        return total + parseFloat(item.price) * quantity;
      }, 0) || 0;

    return ticketTotal + merchandiseTotal;
  };

  const getTotalFeeRate = () => (event.platformFeePercentage ?? 0) / 100;

  const getProcessingFee = () => {
    return getSubtotal() * getTotalFeeRate();
  };

  const getTotalAmount = () => {
    return getSubtotal() + getProcessingFee();
  };

  const getTicketFee = (price: number) => {
    return price * getTotalFeeRate();
  };

  const getTotalTickets = () => Object.values(ticketSelections).reduce((sum, qty) => sum + qty, 0);
  const getTotalMerchandise = () =>
    Object.values(merchandiseSelections).reduce((sum, qty) => sum + qty, 0);

  const handlePurchase = async () => {
    // Validate group deal multiples
    const newErrors: Record<string, string> = {};
    event.tickets?.forEach(ticket => {
      const quantity = ticketSelections[ticket.id] || 0;
      const gds = ticket.groupDealSize;
      if (gds && quantity > 0 && quantity % gds !== 0) {
        newErrors[ticket.id] =
          `"${ticket.name}" is a group deal: quantity must be a multiple of ${gds}. Got ${quantity}.`;
      }
    });
    if (Object.keys(newErrors).length > 0) {
      setTierErrors(newErrors);
      return;
    }

    const tickets: TicketSelection[] = [];
    const merchandise: MerchandiseSelection[] = [];

    event.tickets?.forEach(ticket => {
      const quantity = ticketSelections[ticket.id];
      if (quantity > 0) {
        tickets.push({
          ticketId: ticket.id,
          quantity,
          price: parseFloat(ticket.price),
          name: ticket.name,
          maxPerOrder: ticket.maxTicketsPerOrder || undefined,
          eventScheduleId: event.sessions?.[selectedSession]?.id,
        });
      }
    });

    event.merchandise?.forEach(item => {
      const quantity = merchandiseSelections[item.id];
      if (quantity > 0) {
        merchandise.push({
          merchandiseId: item.id,
          quantity,
          price: parseFloat(item.price),
          name: item.name,
        });
      }
    });

    if (tickets.length > 0) {
      await processPayment({
        eventId: event.id,
        tickets,
        merchandise,
        trackingLinkId: trackingLinkId ?? null,
      });
    }
  };

  const hasSelectedTickets = getTotalTickets() > 0;

  return (
    <section className="animate-fade-in w-full">
      {loading && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-12 w-12  text-primary dark:text-white animate-spin" />
            <p className="text-sm  text-primary dark:text-white font-medium">
              Creating Checkout...
            </p>
          </div>
        </div>
      )}
      {!event.expired && (
        <div className="w-full rounded-lg border bg-card text-card-foreground shadow-sm animate-fade-in">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-input bg-background rounded-t-xl">
            <div>
              <h2 className="text-xl font-semibold">Get Your Tickets</h2>
              <p className="text-sm mt-1">{event.title}</p>
            </div>
          </div>

          <div className="p-6 space-y-8">
            {/* Session Selection */}
            {event.sessions && event.sessions.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Session
                </label>
                <select
                  value={selectedSession}
                  onChange={e => setSelectedSession(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {event.sessions.map((session, index) => {
                    const sessionStart = new Date(session.startTime);
                    const sessionEnd = new Date(session.endTime);
                    return (
                      <option key={index} value={index}>
                        {`${format(sessionStart, 'MMM d, yyyy')} - ${format(sessionStart, 'h:mm a')} - ${format(sessionEnd, 'h:mm a')}`}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            {/* Ticket Selection */}
            <div>
              <h3 className="text-lg font-medium mb-6">Select Tickets</h3>
              <div className="space-y-5">
                {event.tickets?.map(ticket => {
                  const available = ticket.quantityAvailable - ticket.quantitySold;
                  const selected = ticketSelections[ticket.id] || 0;
                  const gds = ticket.groupDealSize;
                  const maxPerOrder = ticket.maxTicketsPerOrder || 10;
                  const purchasedByUser = ticket.purchasedByUser || 0;
                  const remainingAllowed = Math.max(0, maxPerOrder - purchasedByUser);
                  // maxPerOrder = max groups; for group deals multiply by gds to get max tickets
                  const effectiveMax = Math.min(
                    available,
                    gds ? remainingAllowed * gds : remainingAllowed
                  );
                  const basePrice = parseFloat(ticket.price);
                  const feeAmount = getTicketFee(basePrice);

                  return (
                    <div
                      key={ticket.id}
                      className="border border-input rounded-xl p-5 hover:shadow-md transition-shadow duration-200"
                    >
                      <div className="flex justify-between items-center flex-row">
                        <div className="flex-1 pr-4">
                          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-2">
                            <h4 className="font-semibold text-lg leading-tight">{ticket.name}</h4>
                            <span className="text-xl font-bold text-[#09C375]">
                              {basePrice === 0
                                ? 'Free'
                                : gds
                                  ? `$${ticket.price} / group of ${gds}`
                                  : `$${ticket.price}`}
                            </span>
                            {basePrice > 0 && (
                              <span className="text-xs text-muted-foreground">
                                (incl. ${feeAmount.toFixed(2)} fee)
                              </span>
                            )}
                          </div>

                          {gds && (
                            <p className="text-xs text-blue-600 font-medium mb-2">
                              Group deal: buy in groups of {gds}
                            </p>
                          )}

                          {ticket.description && (
                            <p className="text-muted-foreground text-sm mb-3">
                              {ticket.description}
                            </p>
                          )}

                          <div className="mt-3 space-y-1">
                            <p className="text-xs text-muted-foreground">
                              {available} available • Max {maxPerOrder} per order
                            </p>
                            {purchasedByUser > 0 && (
                              <p className="text-xs text-blue-600 font-medium bg-blue-50 px-2 py-1 my-2 rounded-md inline-block">
                                Purchased {purchasedByUser}
                              </p>
                            )}
                          </div>

                          {tierErrors[ticket.id] && (
                            <p className="text-xs text-red-600 mt-2">{tierErrors[ticket.id]}</p>
                          )}
                        </div>

                        {available > 0 ? (
                          <div className="flex items-center">
                            <div className="flex items-center space-x-2 border border-input rounded-lg p-1">
                              <button
                                onClick={() => updateTicketQuantity(ticket.id, -1, undefined, gds)}
                                disabled={selected <= 0}
                                className="w-8 h-8 rounded-md hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
                              >
                                <Minus className="w-4 h-4" />
                              </button>
                              <span className="w-8 text-center font-normal text-sm">
                                {selected}
                              </span>
                              <button
                                onClick={() =>
                                  updateTicketQuantity(ticket.id, 1, effectiveMax, gds)
                                }
                                disabled={selected >= effectiveMax}
                                className="w-8 h-8 rounded-md hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-red-600 font-medium bg-accent px-3 py-2 rounded-md">
                            Sold Out
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Merchandise Selection */}
            {event.merchandise && event.merchandise.length > 0 && (
              <div>
                <h3 className="text-lg font-medium mb-6">Add Merchandise (Optional)</h3>
                <div className="space-y-5">
                  {event.merchandise.map(item => {
                    const selected = merchandiseSelections[item.id] || 0;
                    const itemPrice = parseFloat(item.price);
                    const itemFee = getTicketFee(itemPrice);

                    return (
                      <div
                        key={item.id}
                        className="border border-input rounded-xl p-5 hover:shadow-md transition-shadow duration-200"
                      >
                        <div className="flex justify-between items-center flex-row">
                          <div className="flex-1 pr-4">
                            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-2">
                              <h4 className="font-semibold text-lg leading-tight">{item.name}</h4>
                              <span className="text-xl font-bold text-[#09C375]">
                                ${item.price}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                (incl. ${itemFee.toFixed(2)} fee)
                              </span>
                            </div>

                            {item.description && (
                              <p className="text-muted-foreground text-sm mb-3">
                                {item.description}
                              </p>
                            )}

                            <div className="mt-3">
                              <p className="text-xs text-muted-foreground">
                                {item.quantityAvailable} available
                              </p>
                            </div>
                          </div>

                          {item.quantityAvailable > 0 ? (
                            <div className="flex items-center">
                              <div className="flex items-center space-x-2 border border-input rounded-lg p-1">
                                <button
                                  onClick={() =>
                                    updateMerchandiseQuantity(item.id, -1, item.quantityAvailable)
                                  }
                                  disabled={selected === 0}
                                  className="w-8 h-8 rounded-md hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                                <span className="w-8 text-center font-normal text-sm">
                                  {selected}
                                </span>
                                <button
                                  onClick={() =>
                                    updateMerchandiseQuantity(item.id, 1, item.quantityAvailable)
                                  }
                                  disabled={selected >= item.quantityAvailable}
                                  className="w-8 h-8 rounded-md hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm text-red-600 font-medium bg-accent px-3 py-2 rounded-md">
                              Out of Stock
                            </span>
                          )}
                        </div>

                        {selected > 0 && item.quantityAvailable > 0 && (
                          <div className="mt-4 pt-4 border-t border-input text-right">
                            <span className="text-sm font-medium">
                              Subtotal: ${(itemPrice * selected).toFixed(2)}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Footer */}
          {hasSelectedTickets && (
            <div className="sticky bottom-0 z-10 border-t border-input p-6 bg-card">
              <div className="flex justify-between items-center gap-4">
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm text-muted-foreground">
                    {getTotalTickets()} ticket{getTotalTickets() !== 1 ? 's' : ''}
                    {getTotalMerchandise() > 0 && (
                      <span>
                        {' '}
                        + {getTotalMerchandise()} item{getTotalMerchandise() !== 1 ? 's' : ''}
                      </span>
                    )}
                  </p>

                  <p className="text-2xl font-bold text-primary">${getTotalAmount().toFixed(2)}</p>

                  <p className="text-xs text-muted-foreground">
                    incl. ${getProcessingFee().toFixed(2)} in fees
                  </p>
                </div>

                <button
                  onClick={handlePurchase}
                  disabled={getTotalTickets() === 0 || loading}
                  className="px-6 py-3 bg-primary text-black rounded-lg hover:bg-primary/80 disabled:opacity-50 disabled:cursor-not-allowed flex items-center font-semibold"
                >
                  {loading ? 'Creating Checkout...' : 'Purchase Tickets'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default TicketPurchaseSection;
