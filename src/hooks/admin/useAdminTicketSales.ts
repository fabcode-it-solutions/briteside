'use client';

import { useState, useCallback, useRef } from 'react';
import { AdminApi } from '@/services/admin-api';
import { normalizePagination } from '@/utils/admin-pagination';
import type { AdminTicketSaleEntry, AdminAnalyticsParams, Pagination } from '@/types/admin';

interface UseAdminTicketSalesReturn {
  sales: AdminTicketSaleEntry[];
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;
  fetchSales: (params?: AdminAnalyticsParams) => Promise<void>;
  refetch: () => void;
}

export function useAdminTicketSales(
  initialParams: AdminAnalyticsParams = {}
): UseAdminTicketSalesReturn {
  const [sales, setSales] = useState<AdminTicketSaleEntry[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const paramsRef = useRef<AdminAnalyticsParams>(initialParams);

  const fetchSales = useCallback(async (newParams?: AdminAnalyticsParams) => {
    try {
      setLoading(true);
      setError(null);
      if (newParams) paramsRef.current = newParams;
      const res = await AdminApi.getTicketSales(paramsRef.current);
      const resData = res.data ?? res;
      setSales(resData.tickets ?? resData.sales ?? resData.data ?? resData.results ?? []);
      setPagination(normalizePagination(resData.pagination));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ticket sales');
    } finally {
      setLoading(false);
    }
  }, []);

  return { sales, pagination, loading, error, fetchSales, refetch: fetchSales };
}
