'use client';

import { useState, useEffect, useCallback } from 'react';
import { AdminApi } from '@/services/admin-api';
import { normalizePagination } from '@/utils/admin-pagination';
import type {
  AdminEventWithAnalytics,
  AdminEventAnalytics,
  AdminAnalyticsParams,
  Pagination,
} from '@/types/admin';

interface UseAdminEventAnalyticsReturn {
  events: AdminEventWithAnalytics[];
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;
  fetchEvents: (params?: AdminAnalyticsParams) => Promise<void>;
  refetch: () => void;
}

export function useAdminEventAnalytics(
  initialParams: AdminAnalyticsParams = {}
): UseAdminEventAnalyticsReturn {
  const [events, setEvents] = useState<AdminEventWithAnalytics[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState<AdminAnalyticsParams>(initialParams);

  const fetchEvents = useCallback(
    async (newParams?: AdminAnalyticsParams) => {
      try {
        setLoading(true);
        setError(null);
        const queryParams = newParams ?? params;
        if (newParams) setParams(newParams);
        const res = await AdminApi.getEventAnalyticsList(queryParams);
        const resData = res.data ?? res;
        setEvents(resData.events ?? resData.data ?? []);
        setPagination(normalizePagination(resData.pagination));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load event analytics');
      } finally {
        setLoading(false);
      }
    },
    [params]
  );

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return { events, pagination, loading, error, fetchEvents, refetch: fetchEvents };
}

interface UseAdminEventDetailAnalyticsReturn {
  data: AdminEventAnalytics | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useAdminEventDetailAnalytics(
  eventId: string,
  params: AdminAnalyticsParams = {}
): UseAdminEventDetailAnalyticsReturn {
  const [data, setData] = useState<AdminEventAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    if (!eventId) return;
    try {
      setLoading(true);
      setError(null);
      const res = await AdminApi.getEventAnalytics(eventId, params);
      setData(res.data ?? res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load event analytics');
    } finally {
      setLoading(false);
    }
  }, [eventId, params.dateFrom, params.dateTo]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return { data, loading, error, refetch: fetchAnalytics };
}
