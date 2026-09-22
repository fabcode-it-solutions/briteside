/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * src/hooks/useSuggestedUsers.ts
 */

'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SuggestedUser {
  isFollowing: any;
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  image: string | null;
  bio: string | null;
  followersCount: number;
  isVerified: boolean;
  isPublic: boolean;
  mutualFollowersCount: number;
  score: number;
  reason: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

interface UseSuggestedUsersReturn {
  users: SuggestedUser[];
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useSuggestedUsers = (limit = 10): UseSuggestedUsersReturn => {
  const [users, setUsers] = useState<SuggestedUser[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const fetchPage = useCallback(
    async (pageNum: number, replace: boolean) => {
      try {
        setLoading(true);
        setError(null);

        const res = await apiClient.get('/social/suggested-users', {
          page: String(pageNum),
          limit: String(limit),
        });

        const data = (res as any).data as {
          users: SuggestedUser[];
          pagination: Pagination;
        };

        setUsers(prev => (replace ? data.users : [...prev, ...data.users]));
        setPagination(data.pagination);
        setPage(pageNum);
      } catch (err: any) {
        setError(err?.message ?? 'Failed to load suggestions');
      } finally {
        setLoading(false);
      }
    },
    [limit]
  );

  // Initial load
  useEffect(() => {
    fetchPage(1, true);
  }, [fetchPage]);

  const refresh = useCallback(() => fetchPage(1, true), [fetchPage]);
  const loadMore = useCallback(() => {
    if (!loading && pagination?.hasMore) {
      return fetchPage(page + 1, false);
    }
    return Promise.resolve();
  }, [loading, pagination, page, fetchPage]);

  return { users, pagination, loading, error, refresh, loadMore };
};
