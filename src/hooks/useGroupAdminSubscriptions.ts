// src/hooks/useGroupAdminSubscriptions.ts
'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type {
  AdminMemberSubscription,
  AdminSubscriptionPagination,
  SubscriptionStatus,
} from '@/types/groupSubscription';

interface Filters {
  page?: number;
  limit?: number;
  status?: SubscriptionStatus | '';
}

interface UseGroupAdminSubscriptionsReturn {
  members: AdminMemberSubscription[];
  pagination: AdminSubscriptionPagination | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  cancelMember: (userId: string) => Promise<{ cancelled: true; accessUntil: string }>;
  refundMember: (userId: string) => Promise<void>;
  setFilters: (f: Partial<Filters>) => void;
  filters: Filters;
}

export function useGroupAdminSubscriptions(
  groupId: string | null
): UseGroupAdminSubscriptionsReturn {
  const [members, setMembers] = useState<AdminMemberSubscription[]>([]);
  const [pagination, setPagination] = useState<AdminSubscriptionPagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFiltersState] = useState<Filters>({ page: 1, limit: 20, status: '' });

  const fetchMembers = useCallback(async () => {
    if (!groupId) return;
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = {
        page: String(filters.page ?? 1),
        limit: String(filters.limit ?? 20),
      };
      if (filters.status) params.status = filters.status;

      const res = await apiClient.get(`/groups/${groupId}/subscription/admin/members`, params);
      setMembers(res.data ?? []);
      setPagination(res.pagination ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load member subscriptions');
    } finally {
      setLoading(false);
    }
  }, [groupId, filters.page, filters.limit, filters.status]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const cancelMember = useCallback(
    async (userId: string) => {
      const res = await apiClient.post(
        `/groups/${groupId}/subscription/admin/members/${userId}/cancel`
      );
      await fetchMembers();
      return res.data as { cancelled: true; accessUntil: string };
    },
    [groupId, fetchMembers]
  );

  const refundMember = useCallback(
    async (userId: string) => {
      await apiClient.post(`/groups/${groupId}/subscription/admin/members/${userId}/refund`);
      await fetchMembers();
    },
    [groupId, fetchMembers]
  );

  const setFilters = useCallback((f: Partial<Filters>) => {
    setFiltersState(prev => ({ ...prev, ...f }));
  }, []);

  return {
    members,
    pagination,
    loading,
    error,
    refetch: fetchMembers,
    cancelMember,
    refundMember,
    setFilters,
    filters,
  };
}
