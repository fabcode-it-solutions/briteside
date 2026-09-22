// ============================================================
// Admin Panel Types
// ============================================================

// --- Generic Response Types ---

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore?: boolean;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T & { pagination: Pagination };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
  code: number;
}

// --- Query Parameter Types ---

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface AdminUserParams extends PaginationParams {
  search?: string;
  status?: 'active' | 'suspended' | 'deleted';
  sortBy?: 'createdAt' | 'firstName' | 'email';
}

export interface AdminEventParams extends PaginationParams {
  search?: string;
  status?: 'draft' | 'published' | 'cancelled' | 'completed';
  sortBy?: 'createdAt' | 'startDate' | 'title';
}

export interface AdminGroupParams extends PaginationParams {
  search?: string;
  sortBy?: 'createdAt' | 'name' | 'memberCount';
}

export interface AdminPostParams extends PaginationParams {
  userId?: string;
  sortBy?: 'createdAt' | 'likesCount';
}

export interface AdminReportParams extends PaginationParams {
  status?: ReportStatus;
  type?: ReportType;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface AdminTalentParams extends PaginationParams {
  isVerified?: string;
}

export type AdminReservationParams = PaginationParams;

export type AdminContactMessageParams = PaginationParams;

// --- Dashboard ---

export interface UserGrowthEntry {
  month: string;
  count: number;
}

export interface DashboardStats {
  users: {
    total: number;
    newLast30Days: number;
    suspended: number;
  };
  events: {
    total: number;
    published: number;
    draft: number;
    cancelled: number;
  };
  groups: {
    total: number;
  };
  posts: {
    total: number;
  };
  reports: {
    total: number;
    pending: number;
  };
  revenue: {
    total: number;
  };
  userGrowth: UserGrowthEntry[];
}

// --- User Management ---

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string | null;
  phoneNumber: string | null;
  isSuspended: boolean;
  suspendedUntil: string | null;
  isEmailVerified: boolean;
  lastLogin: string | null;
  createdAt: string;
  deletedAt: string | null;
}

export interface AdminUserRole {
  role: {
    name: string;
  };
}

export interface AdminSocialProfile {
  id: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  isVerified: boolean;
}

export interface AdminOrganizerProfile {
  id: string;
  organizerName: string;
}

export interface AdminUserDetail extends AdminUser {
  bio: string | null;
  roles: AdminUserRole[];
  userInformation: Record<string, unknown> | null;
  socialProfile: AdminSocialProfile | null;
  organizer: AdminOrganizerProfile | null;
  reportCount: number;
}

export interface UpdateUserBody {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  bio?: string;
  image?: string;
}

export interface SuspendUserBody {
  isSuspended: true;
  reason: string;
  duration?: number;
  reportId?: string;
}

export interface UnsuspendUserBody {
  isSuspended: false;
}

export interface AssignRoleBody {
  roleName: string;
}

// --- Event Moderation ---

export interface AdminEventOrganizer {
  id: string;
  businessName: string;
  logoUrl: string | null;
  isVerified: boolean;
  rating: string;
  totalEvents: number;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    image: string | null;
    username: string;
  };
}

export interface AdminEvent {
  id: string;
  title: string;
  slug: string;
  eventStatus: EventStatus;
  eventType: string;
  eventMode: string;
  startDate: string;
  endDate: string;
  capacity: number;
  totalRevenue: string;
  likeCount: number;
  isFree: boolean;
  coverImages: string[];
  createdAt: string;
  organizer: AdminEventOrganizer;
}

export type EventStatus = 'draft' | 'published' | 'cancelled' | 'completed';

export interface AdminEventVenue {
  id: string;
  name: string;
  address: string;
}

export interface AdminEventDetail extends AdminEvent {
  description: string;
  venue: AdminEventVenue | null;
  eventSchedules: Record<string, unknown>[];
  tickets: Record<string, unknown>[];
}

export interface CancelEventBody {
  reason: string;
}

export interface DeleteEventBody {
  reason?: string;
}

export interface UpdateEventBody {
  title?: string;
  description?: string;
  capacity?: number;
}

// --- Group Moderation ---

export interface AdminGroup {
  id: string;
  name: string;
  slug: string;
  isPublic: boolean;
  memberCount: number;
  city: string | null;
  country: string | null;
  isPaid: boolean;
  createdAt: string;
  creatorName: string;
}

export interface AdminGroupMember {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    image: string | null;
  };
  joinedAt: string;
}

export interface AdminGroupDetail extends Omit<AdminGroup, 'creatorName'> {
  description: string;
  createdBy: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    image: string | null;
  };
  category: {
    id: string;
    name: string;
  } | null;
  members: AdminGroupMember[];
}

export interface DeleteGroupBody {
  reason?: string;
}

export interface UpdateGroupBody {
  name?: string;
  description?: string;
  isPublic?: boolean;
}

export interface RemoveMemberBody {
  reason?: string;
}

// --- Post Moderation ---

export interface AdminPost {
  id: string;
  userId?: string;
  caption: string;
  mediaUrls: string[];
  mediaTypes: string[];
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  viewsCount: number;
  visibility: string;
  location: string | null;
  tags: string[];
  createdAt: string;
  updatedAt?: string;
  authorName: string;
  authorUsername: string;
}

export interface DeletePostBody {
  reason?: string;
  reportId?: string;
}

export interface DeleteCommentBody {
  reason?: string;
}

// --- Reports ---

export type ReportStatus = 'pending' | 'reviewed' | 'resolved' | 'dismissed';
export type ReportType = 'user' | 'post' | 'group' | 'event' | 'comment' | 'social_chat';

export interface ReportReporter {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string | null;
}

export interface Report {
  id: string;
  type: ReportType;
  reason: string;
  description: string | null;
  status: ReportStatus;
  postId: string | null;
  targetUserId: string | null;
  groupId: string | null;
  eventId: string | null;
  evidenceImages: string[];
  actionTaken: string | null;
  createdAt: string;
  reporter: ReportReporter;
  targetUser: ReportReporter | null;
}

export interface ReportedPostContent {
  id: string;
  caption: string;
  mediaUrls: string[];
  deletedAt: string | null;
  createdAt: string;
}

export interface ReportedEventContent {
  id: string;
  title: string;
  slug: string;
  eventStatus: string;
  deletedAt: string | null;
}

export interface ReportedGroupContent {
  id: string;
  name: string;
  slug: string;
  deletedAt: string | null;
}

export type ReportedContent = ReportedPostContent | ReportedEventContent | ReportedGroupContent;

export interface ReportDetail extends Report {
  reviewedByUser: ReportReporter | null;
  reportedContent: ReportedContent | null;
}

export interface ReportStatistics {
  total: string;
  pending: string;
  reviewed: string;
  resolved: string;
  dismissed: string;
  userReports: string;
  postReports: string;
  groupReports: string;
  eventReports: string;
}

export interface UpdateReportStatusBody {
  status: ReportStatus;
  actionTaken?: string;
}

export type ResolveAction = 'delete' | 'cancel' | 'suspend';

export interface ResolveReportBody {
  action?: ResolveAction;
  reason: string;
}

export interface BulkStatusBody {
  reportIds: string[];
  status: ReportStatus;
  actionTaken?: string;
}

// --- Categories ---

export interface Category {
  id: string;
  name: string;
  description: string | null;
  iconUrl: string | null;
  emoji: string | null;
}

export interface CreateCategoryBody {
  name: string;
  description?: string;
  iconUrl?: string;
  emoji?: string;
}

export interface UpdateCategoryBody {
  name?: string;
  description?: string;
  iconUrl?: string;
  emoji?: string;
}

// --- Talent Verification ---

export interface TalentUser {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  image: string | null;
}

export interface TalentRates {
  [minutes: string]: number;
}

export interface TalentProfile {
  id: string;
  userId: string;
  category: string;
  title: string;
  bio: string | null;
  location: string | null;
  introVideoUrl: string | null;
  rates: TalentRates;
  languages: string[];
  isVerified: boolean;
  isActive: boolean;
  rating: string;
  reviewCount: number;
  totalSessions: number;
  priorityMessageFee: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  user: TalentUser;
}

export interface VerifyTalentBody {
  isVerified: boolean;
  note?: string;
}

// --- Platform Fee ---

export interface PlatformFee {
  percentage: number;
}

export interface UpdatePlatformFeeBody {
  percentage: number;
}

// --- Subscription Plans ---

export type SubscriptionInterval = 'month' | 'year';

export interface AdminSubscriptionFeature {
  id: string;
  planId: string;
  featureKey: string;
  featureLabel: string;
  description?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminSubscriptionPlan {
  id: string;
  name: string;
  description?: string;
  price: string;
  currency: string;
  interval: SubscriptionInterval;
  stripePriceId: string | null;
  stripeProductId: string | null;
  isActive: boolean;
  displayOrder: number;
  metadata: Record<string, unknown>;
  features: AdminSubscriptionFeature[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateSubscriptionPlanBody {
  name: string;
  description?: string;
  price: number;
  interval: SubscriptionInterval;
  isActive?: boolean;
  displayOrder?: number;
  features?: Array<{ featureKey: string; featureLabel: string }>;
}

export interface UpdateSubscriptionPlanBody {
  name?: string;
  description?: string;
  price?: number;
  interval?: SubscriptionInterval;
  isActive?: boolean;
  displayOrder?: number;
}

export interface AddSubscriptionFeatureBody {
  featureKey: string;
  featureLabel: string;
}

// --- User Subscriptions ---

export type SubscriptionStatus = 'active' | 'canceled' | 'expired' | 'revoked';

export interface AdminUserSubscription {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  planId: string;
  planName: string;
  status: SubscriptionStatus;
  startedAt: string;
  currentPeriodEnd: string;
  cancelledAt?: string;
  revokedAt?: string;
  reason?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface GrantSubscriptionBody {
  userId: string;
  planId: string;
  reason: string;
}

export interface RevokeSubscriptionBody {
  reason: string;
}

export interface SubscriptionAnalytics {
  totalActive: number;
  totalCanceled: number;
  totalExpired: number;
  mrr: number;
  planBreakdown: Array<{ planId: string; planName: string; count: number }>;
}

// --- Username Reservations ---

export type ReservationStatus = 'pending' | 'approved' | 'rejected';

export interface Reservation {
  id: string;
  fullName: string;
  email: string;
  username: string;
  primaryPlatform: string;
  followerCount: string;
  profileUrl: string;
  additionalInfo: string | null;
  status: ReservationStatus;
  reviewNotes: string | null;
  rejectionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateReservationStatusBody {
  status: ReservationStatus;
  reviewNotes?: string;
  rejectionReason?: string;
}

export interface ReservationStatistics {
  [key: string]: unknown;
}

// --- Contact Messages ---

export type ContactMessageStatus = 'new' | 'sent' | 'failed' | 'read' | 'archived';

export interface ContactMessage {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateContactMessageStatusBody {
  status: ContactMessageStatus;
}

// --- Admin Analytics Types ---

export interface AdminAnalyticsParams extends PaginationParams {
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// Event Analytics (admin sees all events across all organizers)
export interface AdminEventWithAnalytics {
  id: string;
  title: string;
  slug?: string;
  startDate: string;
  endDate: string;
  eventStatus: string;
  isFree: boolean;
  category?: { name: string };
  venue?: { name: string };
  analytics: {
    totalRevenue: number;
    ticketsSold: number;
  };
}

export interface AdminEventSalesAnalytics {
  totalRevenue: number;
  ticketRevenue: number;
  merchandiseRevenue: number;
  ticketsSold: number;
  merchandiseSold: number;
  salesTrend: Array<{
    date: string;
    revenue: number;
    tickets: number;
  }>;
}

export interface AdminEventAudienceAnalytics {
  totalAttendees: number;
  averageTicketsPerUser: number;
  purchaseTimingDistribution: Array<{
    hour: number;
    purchases: number;
  }>;
  geographicDistribution: Array<{
    region: string;
    attendees: number;
  }>;
}

export interface AdminEventTicketPerformance {
  ticketId: string;
  ticketName: string;
  price: string;
  quantityAvailable: number;
  quantitySold: number;
  revenue: number;
  sellThroughRate: number;
  remainingTickets: number;
}

export interface AdminEventEngagement {
  totalReviews: number;
  averageRating: number;
  ratingBreakdown: {
    venue: number;
    organization: number;
    value: number;
  };
  ratingDistribution: Array<{
    rating: number;
    count: number;
  }>;
  totalViews: number;
  uniqueVisitors: number;
  likeCount: number;
  engagementRate: number;
}

export interface AdminEventAnalytics {
  event: {
    id: string;
    title: string;
    startDate: string;
    endDate: string;
    eventStatus: string;
    category?: { name: string };
    venue?: { name: string };
  };
  sales: AdminEventSalesAnalytics;
  audience: AdminEventAudienceAnalytics;
  ticketPerformance: AdminEventTicketPerformance[];
  engagement: AdminEventEngagement;
}

// Ticket Sales (platform-wide)
export interface AdminTicketSaleEntry {
  id: string;
  ticketCode: string;
  purchasedAt: string;
  quantity: number;
  price: string;
  platformFee: string;
  totalPaid: string;
  holderName: string;
  holderEmail: string;
  holderPhone: string | null;
  status: string;
  isUsed: boolean;
  usedAt: string | null;
  qrCodeUrl: string;
  ticketTier: {
    id: string;
    name: string;
    price: string;
  };
  event: {
    id: string;
    title: string;
  };
  buyer: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string | null;
  };
}

// Social Analytics
export interface AdminSocialOverview {
  totalUsers: number;
  totalPosts: number;
  totalLikes: number;
  totalComments: number;
  totalFollows: number;
  averagePostsPerUser: number;
}

export interface AdminSocialUserAnalytics {
  totals?: {
    views?: number;
    followers?: number;
    following?: number;
  };
  totalViews?: number;
  uniqueViews?: number;
  newFollowersLastMonth?: number;
  viewers?: Array<{
    userId: string;
    username: string;
    viewedAt: string;
    isFollower: boolean;
    state?: string | null;
    country?: string | null;
  }>;
  location?: Array<{
    state?: string | null;
    country?: string | null;
    cnt: number;
  }>;
  genderBreakdown?: Array<{
    label: string;
    count: number;
    percentage: number;
  }>;
  ageBreakdown?: Array<{
    label: string;
    count: number;
    percentage: number;
  }>;
  // Legacy flat fields (kept for back-compat)
  postsCount?: number;
  followersCount?: number;
  followingCount?: number;
  likesReceived?: number;
  commentsReceived?: number;
  engagementRate?: number;
  demographics?: {
    ageRange?: string;
    gender?: string;
    location?: string;
  };
}

// User Data - Tickets
export interface AdminUserTicket {
  id: string;
  ticketCode: string;
  eventId: string;
  ticketTierId: string;
  eventScheduleId: string | null;
  userId: string;
  organizerId: string;
  holderName: string;
  holderEmail: string;
  holderPhone: string;
  price: string;
  qrCode: string;
  qrCodeUrl: string;
  qrImageS3Key: string;
  status: string;
  isUsed: boolean;
  usedAt: string | null;
  usedBy: string | null;
  scanCount: number;
  lastScannedAt: string | null;
  firstScannedAt: string | null;
  transferredTo: string | null;
  transferredAt: string | null;
  refundedAt: string | null;
  refundAmount: string | null;
  purchasedAt: string;
  updatedAt: string;
  ticketTier?: {
    id: string;
    name: string;
    description?: string;
    price: string | number;
  };
  event?: {
    id: string;
    title: string;
    startDate: string;
    endDate: string;
  };
}

// User Data - Orders
export interface AdminUserOrder {
  id: string;
  orderNumber?: string;
  userId: string;
  eventId: string;
  totalAmount: string;
  status: 'pending' | 'paid' | 'completed' | 'cancelled' | 'refunded';
  paymentMethod?: string;
  paymentIntentId?: string;
  paymentMethodId?: string;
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
  };
  orderItems: Array<{
    id: string;
    orderId: string;
    itemType: string;
    itemId: string;
    itemName?: string;
    quantity: number;
    price: string;
    createdAt: string;
  }>;
}

// User Data - Refunds
export interface AdminUserRefund {
  id: string;
  orderId: string;
  amount: number;
  reason?: string | null;
  status: string;
  stripeRefundId?: string | null;
  refundType: string;
  refundedItems?: Array<{
    type: string;
    id: string;
    amount: number;
  }>;
  processedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
  order?: {
    id: string;
    totalAmount: number;
  };
  event?: {
    id: string;
    title: string;
  };
}
