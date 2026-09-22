'use client';

import { useState, useEffect, useCallback } from 'react';
import { AdminApi } from '@/services/admin-api';
import type {
  AdminSocialOverview,
  AdminSocialUserAnalytics,
  AdminAnalyticsParams,
} from '@/types/admin';

interface UseAdminSocialOverviewReturn {
  data: AdminSocialOverview | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useAdminSocialOverview(
  params: AdminAnalyticsParams = {}
): UseAdminSocialOverviewReturn {
  const [data, setData] = useState<AdminSocialOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await AdminApi.getSocialOverview(params);
      setData(res.data ?? res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load social analytics');
    } finally {
      setLoading(false);
    }
  }, [params.dateFrom, params.dateTo]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refetch: fetch };
}

interface UseAdminSocialUserReturn {
  data: AdminSocialUserAnalytics | null;
  loading: boolean;
  error: string | null;
  fetchUser: (userId: string) => Promise<void>;
}

export function useAdminSocialUser(): UseAdminSocialUserReturn {
  const [data, setData] = useState<AdminSocialUserAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = useCallback(async (userId: string) => {
    try {
      setLoading(true);
      setError(null);
      const res = await AdminApi.getSocialUserAnalytics(userId);
      setData(res.data ?? res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user social analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, fetchUser };
}
