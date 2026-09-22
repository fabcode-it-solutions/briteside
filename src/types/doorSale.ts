// ---- Shared ----

import { EventWithDetails } from './event';

export interface DoorTicketTier {
  id: string;
  name: string;
  description?: string | null;
  price: number; // normalised to number; API may return string
  doorSalePrice: number | null; // null = tier not available for door sale
  quantityAvailable: number;
  minTicketsPerOrder: number;
  maxTicketsPerOrder: number;
}

// ---- Admin / config ----

export interface DoorSalesConfigEvent {
  id: string;
  title: string;
  startDate: string;
  endDate?: string | null;
  doorSalesEnabled: boolean;
  doorSalesToken: string | null;
}

/** Shape returned by GET /door-sales/:eventId/config → .data */
export interface DoorSalesConfig {
  event: DoorSalesConfigEvent;
  tiers: DoorTicketTier[];
  doorSalesUrl: string | null;
}

// ---- Public token page ----

export interface DoorSaleEventInfo {
  id: string;
  title: string;
  description?: string | null;
  startDate: string;
  endDate?: string | null;
  venueId?: string | null;
}

/** Shape returned by GET /door-sales/token/:token → .data */
export interface DoorSaleEvent {
  event: DoorSaleEventInfo;
  tiers: DoorTicketTier[];
}

// ---- Checkout ----

export interface TicketSelection {
  ticketTierId: string;
  quantity: number;
}

export interface GuestCheckoutRequest {
  name: string;
  email: string;
  phone: string;
  ticketSelections: TicketSelection[];
}

/** Shape returned by POST /door-sales/token/:token/checkout → .data */
export interface GuestCheckoutResponse {
  checkoutUrl: string;
  sessionId: string;
  orderId: string;
}

// ---- Order bundle ----

export interface GuestPurchasedTicket {
  id: string;
  ticketCode: string;
  eventId: string;
  ticketTierId: string;
  guestOrderId: string;
  holderName: string;
  holderEmail: string;
  holderPhone: string;
  price: string;
  qrCode?: string | null;
  qrCodeUrl: string | null;
  status: string;
  purchasedAt: string;
}

export interface GuestOrderItem {
  id: string;
  guestOrderId: string;
  ticketTierId: string;
  quantity: number;
  unitPrice: string;
}

export interface GuestOrderInfo {
  id: string;
  eventId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  totalAmount: string;
  status: 'pending' | 'paid' | 'cancelled';
  isDoorSale: boolean;
  paymentIntentId?: string | null;
  stripeSessionId?: string | null;
  receiptUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  event: EventWithDetails;
}

/** Shape returned by GET /door-sales/order/:orderId → .data */
export interface GuestOrderBundle {
  order: GuestOrderInfo;
  items: GuestOrderItem[];
  tickets: GuestPurchasedTicket[];
}
