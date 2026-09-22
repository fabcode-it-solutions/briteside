'use client';

import { useState, useCallback } from 'react';
import { AdminApi } from '@/services/admin-api';
import type { AdminAnalyticsParams } from '@/types/admin';
import type { GroupAnalyticsOverview } from '@/types/groupAnalytics';

interface UseAdminGroupAnalyticsReturn {
  data: GroupAnalyticsOverview | null;
  loading: boolean;
  error: string | null;
  fetchOverview: (groupId: string, params?: AdminAnalyticsParams) => Promise<void>;
}

export function useAdminGroupAnalytics(): UseAdminGroupAnalyticsReturn {
  const [data, setData] = useState<GroupAnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOverview = useCallback(async (groupId: string, params: AdminAnalyticsParams = {}) => {
    try {
      setLoading(true);
      setError(null);
      const res = await AdminApi.getGroupAnalyticsOverview(groupId, params);
      setData(res.data ?? res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load group analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, fetchOverview };
}
