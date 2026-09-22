// src/hooks/useExpenditure.ts
'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type {
  ExpenditureSummaryData,
  ExpenditureSummaryResponse,
  TimelineEntry,
  ExpenditureTimelineResponse,
  RecentEntry,
  ExpenditureRecentResponse,
  ExpenditureSubscriptionsData,
  ExpenditureSubscriptionsResponse,
  SpendType,
} from '@/types/expenditure';

// ─── Summary ──────────────────────────────────────────────────────────────────

export function useExpenditureSummary() {
  const [data, setData] = useState<ExpenditureSummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = (await apiClient.get('/user/expenditure/summary')) as ExpenditureSummaryResponse;
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load summary');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refetch: fetch };
}

// ─── Timeline ─────────────────────────────────────────────────────────────────

export function useExpenditureTimeline(year: number, month?: number) {
  const [data, setData] = useState<TimelineEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = { year: String(year) };
      if (month != null) params.month = String(month);
      const res = (await apiClient.get(
        '/user/expenditure/timeline',
        params
      )) as ExpenditureTimelineResponse;
      setData(res.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load timeline');
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refetch: fetch };
}

// ─── Recent ───────────────────────────────────────────────────────────────────

export function useExpenditureRecent(page: number, limit: number, type?: SpendType) {
  const [items, setItems] = useState<RecentEntry[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string> = { page: String(page), limit: String(limit) };
      if (type) params.type = type;
      const res = (await apiClient.get(
        '/user/expenditure/recent',
        params
      )) as ExpenditureRecentResponse;
      setItems(res.data.items ?? []);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  }, [page, limit, type]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { items, pagination, loading, error, refetch: fetch };
}

// ─── Subscriptions ────────────────────────────────────────────────────────────

export function useExpenditureSubscriptions() {
  const [data, setData] = useState<ExpenditureSubscriptionsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = (await apiClient.get(
        '/user/expenditure/subscriptions'
      )) as ExpenditureSubscriptionsResponse;
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load subscriptions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refetch: fetch };
}
