export interface OrderItem {
  id: string;
  orderId: string;
  itemType: 'ticket' | 'merchandise' | 'group';
  itemId: string;
  itemName?: string;
  quantity: number;
  price: string;
  subtotal?: string;
  purchasedTicketId?: string | null;
  purchasedMerchandiseId?: string | null;
  purchasedItemIds?: string[];
  createdAt: string;
}

export interface OrderUser {
  id: string;
  username?: string;
  email?: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  image?: string | null;
}

export interface Order {
  id: string;
  orderNumber?: string;
  userId: string;
  user?: OrderUser;
  eventId: string;
  totalAmount: string;
  status: 'pending' | 'paid' | 'completed' | 'cancelled' | 'refunded';
  paymentMethod?: 'stripe' | 'free';
  paymentIntentId?: string;
  paymentMethodId?: string;
  stripeSessionId?: string;
  receiptUrl?: string | null;
  billingAddress?: {
    city: string;
    country: string;
    street: string;
  };
  qrVerified?: boolean;
  qrVerifiedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  event?: {
    id: string;
    title: string;
    startDate: string;
    endDate: string;
    coverImageUrl?: string;
  };
  orderItems: OrderItem[];
}

export interface PurchaseHistoryFilters {
  page?: number;
  limit?: number;
  year?: number;
  month?: number;
  sortBy?: 'createdAt' | 'totalAmount';
  sortOrder?: 'asc' | 'desc';
  status?: 'all' | 'completed' | 'pending' | 'cancelled' | 'refunded';
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
  hasMore: boolean;
}

export interface OrdersResponse {
  success: boolean;
  data: Order[];
  pagination: PaginationInfo;
}

// Refund Status
export type RefundStatus =
  | 'requested'
  | 'approved'
  | 'rejected'
  | 'succeeded'
  | 'failed'
  | 'canceled';

// Refund Type
export type RefundType = 'full' | 'partial';

// Refunded Item
export interface RefundedItem {
  type: 'ticket' | 'merchandise';
  id: string;
  amount: number;
}

// Refundable Ticket
export interface RefundableTicket {
  id: string;
  ticketNumber: string;
  price: number;
  isUsed: boolean;
  scanCount: number;
}

// Refundable Merchandise
export interface RefundableMerchandise {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

// Refund Eligibility Response
export interface RefundEligibility {
  eligible: boolean;
  totalRefundAmount: number;
  eventRefundable: boolean;
  withinWindow: boolean;
  refundableTickets: RefundableTicket[];
  nonRefundableTickets: RefundableTicket[];
  refundableMerchandise: RefundableMerchandise[];
  reason: string | null;
}

// Refund
export interface Refund {
  id: string;
  orderId: string;
  amount: number;
  reason?: string | null;
  status: RefundStatus;
  stripeRefundId?: string | null;
  refundType: RefundType;
  refundedItems: RefundedItem[];
  processedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

// Apply Refund Response
export interface ApplyRefundResponse {
  success: boolean;
  data: {
    refund: Refund;
    order: {
      id: string;
      status: string;
      totalAmount: number;
    };
  };
}

// Refund Details Response
export interface RefundDetailsResponse {
  success: boolean;
  data: {
    refund: Refund;
    order: {
      id: string;
      totalAmount: number;
      status: string;
    };
    event: {
      id: string;
      title: string;
      startDate: string;
    };
  };
}

// Refund List Item
export interface RefundListItem {
  id: string;
  orderId: string;
  amount: number;
  reason?: string | null;
  status: RefundStatus;
  refundType: RefundType;
  createdAt: string;
  order: {
    id: string;
    totalAmount: number;
  };
  event: {
    id: string;
    title: string;
  };
}

// Refund List Response
export interface RefundListResponse {
  success: boolean;
  data: {
    items: RefundListItem[];
    pagination: PaginationInfo;
  };
}

// Organizer Refund Item
export interface OrganizerRefundItem {
  id: string;
  orderId: string;
  amount: string;
  reason?: string | null;
  status: RefundStatus;
  stripeRefundId?: string | null;
  refundType: RefundType;
  refundedItems: RefundedItem[];
  processedAt?: string | null;
  createdAt: string;
  order: {
    id: string;
    userId: string;
    eventId: string;
    totalAmount: string;
    status: string;
    paymentMethodId?: string | null;
    paymentIntentId?: string | null;
    billingAddress?: {
      city: string;
      country: string;
      street: string;
    };
    qrVerified?: boolean;
    qrVerifiedAt?: string | null;
    receiptUrl?: string | null;
    createdAt: string;
    updatedAt: string;
  };
  event: {
    id: string;
    eventCode?: string;
    title: string;
    description?: string;
    organizerId: string;
    categoryId?: string | null;
    venueId?: string;
    eventType: string;
    eventStatus: string;
    isFree: boolean;
    startDate: string;
    endDate: string;
    capacity?: number;
    totalViews?: number;
    uniqueVisitors?: number;
    conversionRate?: string;
    totalRevenue?: string;
    checkInCount?: number;
    noShowCount?: number;
    likeCount?: number;
    platformFeePercentage?: string;
    isRefundable?: boolean;
    refundCutoffDays?: number;
    refundPolicy?: string | null;
    termsConditions?: string | null;
    coverImageUrl?: string | null;
    createdAt: string;
    updatedAt: string;
    deletedAt?: string | null;
  };
}

// Organizer Refund List Response
export interface OrganizerRefundListResponse {
  success: boolean;
  data: {
    items: OrganizerRefundItem[];
    pagination: PaginationInfo;
  };
}

// Apply Refund Request (for organizer)
export interface ApplyRefundRequest {
  refundId: string;
  eventId: string;
  status: 'approved' | 'rejected';
  reason?: string;
}
