// src/types/expenditure.ts

export type SpendType =
  | 'ticket_purchase'
  | 'platform_subscription'
  | 'group_subscription'
  | 'talent_session'
  | 'priority_message';

// /summary
export interface ExpenditureSummaryData {
  byType: Partial<Record<SpendType, number>>;
  totalSpentCents: number;
  totalRefundedCents: number;
  netSpentCents: number;
}

export interface ExpenditureSummaryResponse {
  success: boolean;
  data: ExpenditureSummaryData;
}

// /timeline
export interface TimelineEntry {
  period: string;
  spendType: SpendType;
  totalCents: number;
}

export interface ExpenditureTimelineResponse {
  success: boolean;
  data: TimelineEntry[];
}

// /recent
export interface RecentEntryMetadata {
  durationMins?: number;
  actualDurationMins?: number;
  subject?: string;
  talentName?: string;
  eventTitle?: string;
  eventSlug?: string;
  itemCount?: number;
  [key: string]: unknown;
}

export interface RecentEntryRefundMeta {
  source: string;
  hoursUntil: number;
  refundedAt: string;
  refundStatus: string;
  isTalentCancel: boolean;
  stripeRefundId: string;
  refundAmountCents: number;
}
export interface RecentEntry {
  id: string;
  spendType: SpendType;
  amountCents: number;
  referenceId: string;
  referenceType: string;
  talentUserId: string | null;
  groupId: string | null;
  eventId: string | null;
  metadata: RecentEntryMetadata;
  isRefunded: boolean;
  refundMeta?: RecentEntryRefundMeta;
  paidAt: string;
  createdAt: string;
}

export interface ExpenditureRecentResponse {
  success: boolean;
  data: {
    items: RecentEntry[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

// /subscriptions
export interface PlatformSubscription {
  planId: string;
  planName: string;
  price: string;
  interval: string;
  status: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

export interface GroupSubscriptionEntry {
  groupId: string;
  groupName: string;
  groupSlug: string;
  tierId: string;
  tierName: string;
  price: string;
  billingInterval: string;
  status: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

export interface ExpenditureSubscriptionsData {
  platform: PlatformSubscription | null;
  groups: GroupSubscriptionEntry[];
}

export interface ExpenditureSubscriptionsResponse {
  success: boolean;
  data: ExpenditureSubscriptionsData;
}

// /events/:eventId
export interface EventSpendEntry {
  id: string;
  spendType: SpendType;
  amountCents: number;
  referenceId: string;
  referenceType: string;
  eventId: string;
  metadata: { eventTitle?: string; eventSlug?: string; itemCount?: number };
  paidAt: string;
  createdAt: string;
}

export interface ExpenditureEventResponse {
  success: boolean;
  data: {
    eventId: string;
    totalCents: number;
    entries: EventSpendEntry[];
  };
}
