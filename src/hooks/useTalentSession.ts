/**
 * src/hooks/useTalentSession.ts  (FULL REPLACEMENT)
 */

import { useCallback, useState } from 'react';
import { apiClient } from '@/lib/api-client';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface GiftCodeValidationResult {
  valid: boolean;
  reason?: string;
  priceCents?: number;
  durationMins?: number;
  giftId?: string;
  correctDuration?: number;
}
export interface TalentReview {
  id: string;
  talentProfileId: string;
  reviewerId: string;
  sessionId: string;
  rating: number;
  communicationRating: number | null;
  valueRating: number | null;
  title: string | null;
  comment: string | null;
  isVisible: boolean;
  createdAt: string;
  reviewer: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    image: string | null;
  };
}

export interface ReviewStats {
  avgRating: number;
  avgCommunicationRating: number;
  avgValueRating: number;
  totalReviews: number;
  breakdown: { 5: number; 4: number; 3: number; 2: number; 1: number };
}

export interface ReviewListResult {
  reviews: TalentReview[];
  stats: ReviewStats;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export interface SubmitReviewInput {
  sessionId: string;
  rating: number;
  communicationRating?: number;
  valueRating?: number;
  title?: string;
  comment?: string;
}

export interface RescheduleInput {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
}
export interface DashboardRecentSession {
  id: string;
  requesterName: string;
  requesterAvatar: string | null;
  date: string;
  duration: number;
  price: number;
  subject: string;
  status: string;
}
export interface MediaItem {
  caption?: string;
  url: string;
  type: 'image' | 'video';
  thumbnailUrl?: string;
  sortOrder: number;
}

export interface DashboardStats {
  profile: {
    rating: string;
    totalSessions: number;
    priorityMessageFee: number;
    rates: Record<string, number>;
    isActive: boolean;
  };
  stats: {
    // Video
    totalEarningsCents: number;
    totalEarnings: number;
    completedSessions: number;
    totalMinutes: number;
    totalRequests: number;
    acceptedRequests: number;
    acceptanceRate: number;
    cancellationRate: number;
    cancelledCount?: number;
    // Priority messages (NEW)
    totalMessageEarnings: number;
    totalPriorityMessages: number;
    unreadPriorityMessages: number;
    messageResponseRate: number;
    activeConversations: number;
    messagesToday: number;
    messagesThisWeek: number;
  };
  monthlyEarnings: Array<{
    month: string;
    videoEarnings: number;
    messageEarnings: number;
  }>;
  recentSessions: DashboardRecentSession[];
}

export interface TalentProfile {
  id: string;
  userId: string;
  category: string;
  title: string;
  bio?: string;
  location?: string;
  introVideoUrl?: string;
  rates: Record<string, number>; // { "15": 100, "30": 180 } — dollar amounts
  languages: string[];
  media: MediaItem[];
  isVerified: boolean;
  isActive: boolean;
  rating: string;
  reviewCount: number;
  totalSessions: number;
  priorityMessageFee: number;
  isFavorited?: boolean; // populated by backend when user is authenticated
  user: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    profileImage?: string;
  };
}

export interface TalentListResult {
  profiles: TalentProfile[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface TalentListParams {
  category?: string;
  minRating?: number;
  language?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  favoritesOnly?: boolean;
  page?: number;
  limit?: number;
}

export interface TalentAvailabilityWindow {
  id?: string;
  dayOfWeek: number[];
  startTime: string;
  endTime: string;
  timezone: string;
  durations: number[];
  priceOverrides: Record<string, number>;
  blockedDates?: string[];
  isActive?: boolean;
}

export interface DateOverrideSlot {
  startTime: string;
  endTime: string;
}

export interface DateOverrideEntry {
  date: string;
  isBlocked?: boolean;
  slots?: DateOverrideSlot[];
}

export type DateOverridesMap = Record<string, { isBlocked: boolean; slots: DateOverrideSlot[] }>;

export interface SaveScheduleInput {
  isActive: boolean;
  rates: Record<string, number>;
  windows: TalentAvailabilityWindow[];
  dateOverrides?: DateOverrideEntry[];
}

export interface TimeSlot {
  time: string;
  durationMins: number;
  priceCents: number;
  available: boolean;
}

export type SessionStatus =
  | 'awaiting_payment'
  | 'pending'
  | 'confirmed'
  | 'live'
  | 'completed'
  | 'cancelled'
  | 'declined'
  | 'rescheduled';

export interface CheckoutResult {
  checkoutUrl: string;
  sessionId: string;
}

const parseCheckoutResult = (value: unknown): CheckoutResult | null => {
  if (!value || typeof value !== 'object') return null;

  const direct = value as { checkoutUrl?: unknown; sessionId?: unknown };
  if (typeof direct.checkoutUrl === 'string') {
    return {
      checkoutUrl: direct.checkoutUrl,
      sessionId: typeof direct.sessionId === 'string' ? direct.sessionId : '',
    };
  }

  const nested = (value as { data?: unknown }).data;
  if (!nested || typeof nested !== 'object') return null;

  const payload = nested as { checkoutUrl?: unknown; sessionId?: unknown };
  if (typeof payload.checkoutUrl !== 'string') return null;

  return {
    checkoutUrl: payload.checkoutUrl,
    sessionId: typeof payload.sessionId === 'string' ? payload.sessionId : '',
  };
};

export type SessionTab = 'upcoming' | 'pending' | 'past' | 'cancelled' | 'all';
export type SessionRole = 'booker' | 'talent' | 'all';

export interface TalentSession {
  id: string;
  talentProfileId: string;
  bookerId: string;
  scheduledAt: string;
  talentProfile?: TalentProfile;
  durationMins: number;
  joinAllowedAt: string;
  bookerJoinedAt?: string;
  talentJoinedAt?: string;
  billingStartedAt?: string;
  billingEndedAt?: string;
  actualDurationMins?: number;
  priceCents: number;
  status: SessionStatus;
  subject: string;
  discussion?: string;
  isGift: boolean;
  giftDetails?: Record<string, unknown>;
  giftCode?: string;
  streamCallCid?: string;
  createdAt: string;
  alreadyReviewed?: boolean;
}

export interface SessionListResult {
  sessions: TalentSession[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface BookSessionInput {
  talentProfileId: string;
  date: string;
  time: string;
  durationMins: number;
  subject: string;
  discussion?: string;
  isGift?: boolean;
  giftDetails?: Record<string, unknown>;
  giftCode?: string;
}

export interface CreateTalentProfileInput {
  category: string;
  title: string;
  bio?: string;
  location?: string;
  media?: MediaItem[];
  introVideoUrl?: string;
  rates: Record<string, number>;
  languages: string[];
  priorityMessageFee?: number;
}

export interface UpdateTalentProfileInput extends Partial<CreateTalentProfileInput> {
  isActive?: boolean;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useTalentSession = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wrap = async <T>(fn: () => Promise<T>): Promise<T> => {
    setLoading(true);
    setError(null);
    try {
      return await fn();
    } catch (err) {
      const msg = (err as { message?: string })?.message ?? 'Something went wrong';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // ── Discovery — all filters backend ───────────────────────────────────────

  /**
   * List talent with full backend filtering and pagination.
   * All filter params are sent to the server — no client-side filtering.
   */
  const listTalent = useCallback(
    (params?: TalentListParams) =>
      wrap(async () => {
        const query: Record<string, string> = {};
        if (params?.category) query.category = params.category;
        if (params?.minRating !== undefined) query.minRating = String(params.minRating);
        if (params?.language) query.language = params.language;
        if (params?.search) query.search = params.search;
        if (params?.minPrice !== undefined) query.minPrice = String(params.minPrice);
        if (params?.maxPrice !== undefined) query.maxPrice = String(params.maxPrice);
        if (params?.favoritesOnly) query.favoritesOnly = 'true';
        if (params?.page !== undefined) query.page = String(params.page);
        if (params?.limit !== undefined) query.limit = String(params.limit);

        const res = await apiClient.get('/talent', query);
        return (res as { data: TalentListResult }).data;
      }),
    []
  );

  const getTalentProfile = useCallback(
    (profileId: string) =>
      wrap(async () => {
        const res = await apiClient.get(`/talent/${profileId}`);
        return (res as { data: { profile: TalentProfile } }).data.profile;
      }),
    []
  );

  // ── My profile (talent self-management) ───────────────────────────────────

  const getMyProfile = useCallback(
    () =>
      wrap(async () => {
        const res = await apiClient.get('/talent/me/profile');
        return (res as { data: { profile: TalentProfile } }).data.profile;
      }),
    []
  );

  const createMyProfile = useCallback(
    (input: CreateTalentProfileInput) =>
      wrap(async () => {
        const res = await apiClient.post('/talent/me/profile', input);
        return (res as { data: { profile: TalentProfile } }).data.profile;
      }),
    []
  );

  const updateMyProfile = useCallback(
    (input: UpdateTalentProfileInput) =>
      wrap(async () => {
        const res = await apiClient.put('/talent/me/profile', input);
        return (res as { data: { profile: TalentProfile } }).data.profile;
      }),
    []
  );
  const updateMyMedia = useCallback(
    (media: MediaItem[]) =>
      wrap(async () => {
        const res = await apiClient.put('/talent/me/profile', { media });
        return (res as { data: { profile: TalentProfile } }).data.profile;
      }),
    []
  );

  // ── Favourites ─────────────────────────────────────────────────────────────

  /**
   * Toggle favourite for a talent profile.
   * Returns { action: 'added' | 'removed', talentProfileId }
   */
  const toggleFavorite = useCallback(
    (talentProfileId: string) =>
      wrap(async () => {
        const res = await apiClient.post(`/talent/${talentProfileId}/favorite`, {});
        return (res as { data: { action: 'added' | 'removed'; talentProfileId: string } }).data;
      }),
    []
  );

  /**
   * Get all favourite profile IDs for the current user.
   * Use to initialize the favorites state in TalentDiscovery on mount.
   */
  const getMyFavoriteIds = useCallback(
    () =>
      wrap(async () => {
        const res = await apiClient.get('/talent/me/favorites/ids');
        return (res as { data: { favoriteIds: string[] } }).data.favoriteIds;
      }),
    []
  );

  // ── Weekly availability ────────────────────────────────────────────────────

  const getMyAvailability = useCallback(
    () =>
      wrap(async () => {
        const res = await apiClient.get('/talent/me/availability');
        return (res as { data: { availability: TalentAvailabilityWindow[] } }).data.availability;
      }),
    []
  );

  const updateMyAvailability = useCallback(
    (windows: TalentAvailabilityWindow[]) =>
      wrap(async () => {
        const res = await apiClient.put('/talent/me/availability', { windows });
        return (res as { data: { availability: TalentAvailabilityWindow[] } }).data.availability;
      }),
    []
  );

  // ── Date overrides ─────────────────────────────────────────────────────────

  const getMyDateOverrides = useCallback(
    () =>
      wrap(async () => {
        const res = await apiClient.get('/talent/me/date-overrides');
        return (res as { data: { dateOverrides: DateOverridesMap } }).data.dateOverrides;
      }),
    []
  );

  const upsertDateOverrides = useCallback(
    (overrides: DateOverrideEntry[]) =>
      wrap(async () => {
        const res = await apiClient.put('/talent/me/date-overrides', { overrides });
        return (res as { data: { overrides: unknown[] } }).data.overrides;
      }),
    []
  );

  // ── Combined schedule save ─────────────────────────────────────────────────

  const saveSchedule = useCallback(
    (input: SaveScheduleInput) =>
      wrap(async () => {
        const res = await apiClient.put('/talent/me/schedule', input);
        return (
          res as { data: { profile: TalentProfile; availability: TalentAvailabilityWindow[] } }
        ).data;
      }),
    []
  );

  // ── Slots ──────────────────────────────────────────────────────────────────

  const getAvailableSlots = useCallback(
    (talentProfileId: string, date: string, durationMins: number) =>
      wrap(async () => {
        const res = await apiClient.get(`/talent/${talentProfileId}/slots`, {
          date,
          duration: String(durationMins),
        });
        return (res as { data: { slots: TimeSlot[] } }).data.slots;
      }),
    []
  );

  // ── Sessions ───────────────────────────────────────────────────────────────

  const bookSession = useCallback(
    (input: BookSessionInput) =>
      wrap(async () => {
        const res = await apiClient.post('/talent/sessions/book', input);
        return (res as { data: { session: TalentSession } }).data.session;
      }),
    []
  );

  const initiateCheckout = useCallback(
    (input: BookSessionInput) =>
      wrap(async () => {
        const res = await apiClient.post('/talent/sessions/checkout', input);
        const checkout = parseCheckoutResult(res);
        if (!checkout?.checkoutUrl) {
          throw new Error('Unable to start checkout. Please try again.');
        }
        return checkout;
      }),
    []
  );

  const confirmSession = useCallback(
    (sessionId: string) =>
      wrap(async () => {
        const res = await apiClient.put(`/talent/sessions/${sessionId}/confirm`);
        return (res as { data: { session: TalentSession } }).data.session;
      }),
    []
  );

  const declineSession = useCallback(
    (sessionId: string) =>
      wrap(async () => {
        const res = await apiClient.put(`/talent/sessions/${sessionId}/decline`);
        return (res as { data: { session: TalentSession } }).data.session;
      }),
    []
  );

  const cancelSession = useCallback(
    (sessionId: string, reason?: string) =>
      wrap(async () => {
        const res = await apiClient.put(`/talent/sessions/${sessionId}/cancel`, { reason });
        return (res as { data: { session: TalentSession } }).data.session;
      }),
    []
  );

  const recordJoin = useCallback(
    (sessionId: string) =>
      wrap(async () => {
        const res = await apiClient.post(`/talent/sessions/${sessionId}/join`, {});
        return (res as { data: { session: TalentSession } }).data.session;
      }),
    []
  );

  /**
   * List sessions with tab-based filtering + pagination.
   *
   * tab: 'upcoming' | 'pending' | 'past' | 'cancelled' | 'all'
   * role: 'booker' | 'talent' | 'all'
   *
   * Returns { sessions, total, page, limit, totalPages }
   */
  const listMySessions = useCallback(
    (params?: {
      role?: SessionRole;
      tab?: SessionTab;
      status?: string;
      page?: number;
      limit?: number;
    }) =>
      wrap(async () => {
        const query: Record<string, string> = {};
        if (params?.role) query.role = params.role;
        if (params?.tab) query.tab = params.tab;
        if (params?.status) query.status = params.status;
        if (params?.page) query.page = String(params.page);
        if (params?.limit) query.limit = String(params.limit);

        const res = await apiClient.get('/talent/sessions', query);
        return (res as { data: SessionListResult }).data;
      }),
    []
  );

  /**
   * Get pending sessions where the current user is the TALENT.
   * Used by the "Video Requests" tab in /bookings.
   */
  const getVideoRequests = useCallback(
    (params?: { page?: number; limit?: number }) =>
      wrap(async () => {
        const query: Record<string, string> = {};
        if (params?.page) query.page = String(params.page);
        if (params?.limit) query.limit = String(params.limit);

        const res = await apiClient.get('/talent/me/video-requests', query);
        return (res as { data: SessionListResult }).data;
      }),
    []
  );
  const getDashboardStats = useCallback(
    () =>
      wrap(async () => {
        const res = await apiClient.get('/talent/me/dashboard-stats');
        return (res as { data: DashboardStats }).data;
      }),
    []
  );
  // ── Reviews ───────────────────────────────────────────────────────────────

  const submitReview = useCallback(
    (input: SubmitReviewInput) =>
      wrap(async () => {
        const res = await apiClient.post(`/talent/sessions/${input.sessionId}/review`, {
          rating: input.rating,
          communicationRating: input.communicationRating,
          valueRating: input.valueRating,
          title: input.title,
          comment: input.comment,
        });
        return (res as { data: { review: TalentReview } }).data.review;
      }),
    []
  );

  const getSessionReview = useCallback(
    (sessionId: string) =>
      wrap(async () => {
        const res = await apiClient.get(`/talent/sessions/${sessionId}/review`);
        return (res as { data: { review: TalentReview | null } }).data.review;
      }),
    []
  );

  const listProfileReviews = useCallback(
    (profileId: string, params?: { page?: number; limit?: number }) =>
      wrap(async () => {
        const query: Record<string, string> = {};
        if (params?.page) query.page = String(params.page);
        if (params?.limit) query.limit = String(params.limit);
        const res = await apiClient.get(`/talent/${profileId}/reviews`, query);
        return (res as { data: ReviewListResult }).data;
      }),
    []
  );

  // ── Reschedule ─────────────────────────────────────────────────────────────

  const rescheduleSession = useCallback(
    (sessionId: string, input: RescheduleInput) =>
      wrap(async () => {
        const res = await apiClient.post(`/talent/sessions/${sessionId}/reschedule`, input);
        return (res as { data: { oldSession: TalentSession; newSession: TalentSession } }).data;
      }),
    []
  );

  // Add this callback inside useTalentSession():
  const validateGiftCode = useCallback(
    (input: { code: string; talentProfileId: string; durationMins: number }) =>
      wrap(async () => {
        const res = await apiClient.post('/gift-codes/validate', input);
        return (res as { data: GiftCodeValidationResult }).data;
      }),
    []
  );
  return {
    loading,
    error,
    // Discovery
    listTalent,
    getTalentProfile,
    // My profile
    getMyProfile,
    createMyProfile,
    updateMyProfile,
    // Favourites
    toggleFavorite,
    getMyFavoriteIds,
    // Availability
    getMyAvailability,
    updateMyAvailability,
    getMyDateOverrides,
    upsertDateOverrides,
    saveSchedule,
    // Slots
    getAvailableSlots,
    // Sessions
    bookSession,
    initiateCheckout,
    confirmSession,
    declineSession,
    cancelSession,
    recordJoin,
    listMySessions,
    getVideoRequests,
    getDashboardStats,
    submitReview,
    getSessionReview,
    listProfileReviews,
    rescheduleSession,
    validateGiftCode,
    updateMyMedia,
  };
};
