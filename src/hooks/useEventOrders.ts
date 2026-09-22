'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { Order, PaginationInfo } from '@/types/order';

export interface EventOrdersFilters {
  page?: number;
  limit?: number;
  status?: string;
  sortBy?: 'createdAt' | 'totalAmount' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export interface EventOrdersResult {
  data: Order[];
  pagination: PaginationInfo;
  event: { id: string; name?: string; startDate?: string; status?: string } | null;
}

const DEFAULT_FILTERS: EventOrdersFilters = {
  page: 1,
  limit: 20,
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

export const useEventOrders = (eventId: string | null) => {
  const [result, setResult] = useState<EventOrdersResult>({
    data: [],
    pagination: { page: 1, limit: 20, total: 0, pages: 1, hasMore: false },
    event: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<EventOrdersFilters>(DEFAULT_FILTERS);

  const fetchOrders = useCallback(
    async (overrideFilters?: EventOrdersFilters) => {
      if (!eventId) return;
      setLoading(true);
      setError(null);
      const active = overrideFilters ?? filters;
      try {
        const params = new URLSearchParams();
        if (active.page) params.set('page', String(active.page));
        if (active.limit) params.set('limit', String(active.limit));
        if (active.status && active.status !== 'all') params.set('status', active.status);
        if (active.sortBy) params.set('sortBy', active.sortBy);
        if (active.sortOrder) params.set('sortOrder', active.sortOrder);

        const res = await apiClient.get(`/orders/events/${eventId}?${params.toString()}`);
        const payload = res.data ?? res;
        console.log('Fetched orders payload:', res.data);
        setResult({
          data: Array.isArray(payload) ? payload : (payload.data ?? []),
          pagination: payload.pagination ?? {
            page: 1,
            limit: 20,
            total: 0,
            pages: 1,
            hasMore: false,
          },
          event: payload.event ?? null,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load event orders');
      } finally {
        setLoading(false);
      }
    },
    [eventId, filters]
  );

  useEffect(() => {
    if (eventId) fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, filters]);

  const updateFilters = useCallback((next: Partial<EventOrdersFilters>) => {
    setFilters(prev => ({ ...prev, ...next, page: next.page ?? 1 }));
  }, []);

  return { ...result, loading, error, filters, updateFilters, refetch: fetchOrders };
};
