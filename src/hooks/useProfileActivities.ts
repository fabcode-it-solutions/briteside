/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';
import { Post } from '@/types/social';
import { useSocialApi } from './useSocialApi';
import { apiClient } from '@/lib/api-client';

// ─── Ticket type ──────────────────────────────────────────────────────────────

export interface PurchasedTicket {
  id: string;
  ticketCode: string;
  qrCodeUrl?: string | null;
  holderName?: string | null;
  holderEmail?: string | null;
  holderPhone?: string | null;
  price: number | string;
  status?: string | null;
  purchasedAt?: string | null;
  createdAt?: string | null;
  event?: {
    id: string;
    title?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    coverImages?: string[] | null;
    eventMode?: string | null;
    isFree?: boolean;
    venue?: { name?: string | null; city?: string | null; country?: string | null } | null;
    category?: { name?: string | null } | null;
  } | null;
  ticketTier?: {
    name?: string | null;
    price?: number | string | null;
    description?: string | null;
  } | null;
}

// ─── State shape ──────────────────────────────────────────────────────────────

interface ActivityState<T> {
  data: T[];
  loading: boolean;
}

const initialPosts: ActivityState<Post> = { data: [], loading: true };
const initialTickets: ActivityState<PurchasedTicket> = { data: [], loading: true };

// ─── Return type ──────────────────────────────────────────────────────────────

export interface UseProfileActivitiesReturn {
  likedPosts: Post[];
  likedLoading: boolean;
  savedPosts: Post[];
  savedLoading: boolean;
  hiddenPosts: Post[];
  hiddenLoading: boolean;
  commentedPosts: Post[];
  commentedLoading: boolean;
  sharedPosts: Post[];
  sharedLoading: boolean;
  repostedPosts: Post[];
  repostedLoading: boolean;
  tickets: PurchasedTicket[];
  ticketsLoading: boolean;
  refetchAll: () => void;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useProfileActivities = (): UseProfileActivitiesReturn => {
  const {
    getLikedPosts,
    getSavedPosts,
    getHiddenPosts,
    getCommentedPosts,
    getSharedPosts,
    getRepostPosts,
  } = useSocialApi();

  const [liked, setLiked] = useState<ActivityState<Post>>(initialPosts);
  const [saved, setSaved] = useState<ActivityState<Post>>(initialPosts);
  const [hidden, setHidden] = useState<ActivityState<Post>>(initialPosts);
  const [commented, setCommented] = useState<ActivityState<Post>>(initialPosts);
  const [shared, setShared] = useState<ActivityState<Post>>(initialPosts);
  const [reposted, setReposted] = useState<ActivityState<Post>>(initialPosts);
  const [tickets, setTickets] = useState<ActivityState<PurchasedTicket>>(initialTickets);

  // ── Individual fetchers ────────────────────────────────────────────────────

  const fetchLiked = useCallback(async () => {
    setLiked(s => ({ ...s, loading: true }));
    try {
      const res = await getLikedPosts();
      setLiked({ data: res.posts ?? [], loading: false });
    } catch {
      setLiked({ data: [], loading: false });
    }
  }, [getLikedPosts]);

  const fetchSaved = useCallback(async () => {
    setSaved(s => ({ ...s, loading: true }));
    try {
      const res = await getSavedPosts();
      setSaved({ data: res.posts ?? [], loading: false });
    } catch {
      setSaved({ data: [], loading: false });
    }
  }, [getSavedPosts]);

  const fetchHidden = useCallback(async () => {
    setHidden(s => ({ ...s, loading: true }));
    try {
      const res = await getHiddenPosts();
      setHidden({ data: res.posts ?? [], loading: false });
    } catch {
      setHidden({ data: [], loading: false });
    }
  }, [getHiddenPosts]);

  const fetchCommented = useCallback(async () => {
    setCommented(s => ({ ...s, loading: true }));
    try {
      const res = await getCommentedPosts();
      setCommented({ data: res.posts ?? [], loading: false });
    } catch {
      setCommented({ data: [], loading: false });
    }
  }, [getCommentedPosts]);

  const fetchShared = useCallback(async () => {
    setShared(s => ({ ...s, loading: true }));
    try {
      const res = await getSharedPosts();
      setShared({ data: res.posts ?? [], loading: false });
    } catch {
      setShared({ data: [], loading: false });
    }
  }, [getSharedPosts]);

  const fetchReposted = useCallback(async () => {
    setReposted(s => ({ ...s, loading: true }));
    try {
      const posts = await getRepostPosts();
      setReposted({ data: posts ?? [], loading: false });
    } catch {
      setReposted({ data: [], loading: false });
    }
  }, [getRepostPosts]);

  const fetchTickets = useCallback(async () => {
    setTickets(s => ({ ...s, loading: true }));
    try {
      // Confirmed response shape: { success: true, data: { tickets: [...] } }
      // apiClient returns that object directly (already unwrapped from axios)
      const response = (await apiClient.get('/tickets/user')) as any;
      const ticketsArray: PurchasedTicket[] = response?.data?.tickets ?? [];
      setTickets({ data: ticketsArray, loading: false });
    } catch (err) {
      console.error('[useProfileActivities] fetchTickets error:', err);
      setTickets({ data: [], loading: false });
    }
  }, []);

  // ── refetchAll ─────────────────────────────────────────────────────────────

  const refetchAll = useCallback(() => {
    fetchLiked();
    fetchSaved();
    fetchHidden();
    fetchCommented();
    fetchShared();
    fetchReposted();
    fetchTickets();
  }, [
    fetchLiked,
    fetchSaved,
    fetchHidden,
    fetchCommented,
    fetchShared,
    fetchReposted,
    fetchTickets,
  ]);

  useEffect(() => {
    refetchAll();
  }, [refetchAll]);

  return {
    likedPosts: liked.data,
    likedLoading: liked.loading,
    savedPosts: saved.data,
    savedLoading: saved.loading,
    hiddenPosts: hidden.data,
    hiddenLoading: hidden.loading,
    commentedPosts: commented.data,
    commentedLoading: commented.loading,
    sharedPosts: shared.data,
    sharedLoading: shared.loading,
    repostedPosts: reposted.data,
    repostedLoading: reposted.loading,
    tickets: tickets.data,
    ticketsLoading: tickets.loading,
    refetchAll,
  };
};
