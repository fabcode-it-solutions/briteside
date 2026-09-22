// src/types/groupSubscription.ts

export type BillingInterval = 'monthly' | 'yearly';

export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'cancelled';

export interface SubscriptionTier {
  id: string;
  groupId: string;
  name: string;
  description: string | null;
  price: string; // e.g. "9.99"
  billingInterval: BillingInterval;
  features: string | null; // comma-separated
  maxMembers: number | null;
  isActive: boolean;
  stripeProductId: string;
  stripePriceId: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserSubscription {
  id: string;
  userId: string;
  groupId: string;
  tierId: string;
  status: SubscriptionStatus;
  stripeSubscriptionId: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  platformFeePercent: string;
  createdAt: string;
  updatedAt: string;
  tier: Pick<
    SubscriptionTier,
    'id' | 'name' | 'price' | 'billingInterval' | 'features' | 'isActive'
  >;
}

export interface CheckoutSession {
  sessionId: string;
  url: string;
}

export interface CancelResult {
  cancelled: true;
  accessUntil: string;
}

export interface PortalSession {
  url: string;
}

// Creator tier form payload
export interface TierFormValues {
  name: string;
  description: string;
  price: string;
  billingInterval: BillingInterval;
  features: string;
  maxMembers: string; // empty string = unlimited
}

// ─── Admin APIs ───────────────────────────────────────────────────────────────

export interface AdminSubscriptionUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImage: string | null;
}

export interface AdminMemberSubscription {
  id: string;
  user: AdminSubscriptionUser;
  tier: Pick<SubscriptionTier, 'id' | 'name' | 'price' | 'billingInterval'>;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
}

export interface AdminSubscriptionPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminCancelResult {
  cancelled: true;
  accessUntil: string;
}

export interface AdminRefundResult {
  refunded: true;
}

// ─── User: My Subscriptions ───────────────────────────────────────────────────

export interface MyGroupSubscriptionGroup {
  id: string;
  name: string;
  slug: string;
  coverImage: string | null;
  isPaid: boolean;
}

export interface MyGroupSubscription {
  id: string;
  group: MyGroupSubscriptionGroup;
  tier: Pick<SubscriptionTier, 'id' | 'name' | 'price' | 'billingInterval'>;
  status: SubscriptionStatus;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
}
