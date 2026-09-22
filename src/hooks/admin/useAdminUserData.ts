'use client';

import { useState, useCallback } from 'react';
import { AdminApi } from '@/services/admin-api';
import { normalizePagination } from '@/utils/admin-pagination';
import type {
  AdminUserTicket,
  AdminUserOrder,
  AdminUserRefund,
  AdminAnalyticsParams,
  Pagination,
} from '@/types/admin';

interface UseAdminUserTicketsReturn {
  tickets: AdminUserTicket[];
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;
  fetchTickets: (userId: string, params?: AdminAnalyticsParams) => Promise<void>;
}

export function useAdminUserTickets(): UseAdminUserTicketsReturn {
  const [tickets, setTickets] = useState<AdminUserTicket[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTickets = useCallback(async (userId: string, params: AdminAnalyticsParams = {}) => {
    try {
      setLoading(true);
      setError(null);
      const res = await AdminApi.getUserTickets(userId, params);
      const resData = res.data ?? res;
      // Tickets API returns a flat array or { data: [] } — no server pagination
      const items: AdminUserTicket[] = Array.isArray(resData)
        ? resData
        : (resData.tickets ?? resData.data ?? resData.results ?? []);
      setTickets(items);
      setPagination(normalizePagination(resData.pagination));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user tickets');
    } finally {
      setLoading(false);
    }
  }, []);

  return { tickets, pagination, loading, error, fetchTickets };
}

interface UseAdminUserOrdersReturn {
  orders: AdminUserOrder[];
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;
  fetchOrders: (userId: string, params?: AdminAnalyticsParams) => Promise<void>;
}

export function useAdminUserOrders(): UseAdminUserOrdersReturn {
  const [orders, setOrders] = useState<AdminUserOrder[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = useCallback(async (userId: string, params: AdminAnalyticsParams = {}) => {
    try {
      setLoading(true);
      setError(null);
      const res = await AdminApi.getUserOrders(userId, params);
      const resData = res.data ?? res;
      setOrders(resData.items ?? resData.orders ?? resData.data ?? resData.results ?? []);
      setPagination(normalizePagination(resData.pagination));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user orders');
    } finally {
      setLoading(false);
    }
  }, []);

  return { orders, pagination, loading, error, fetchOrders };
}

interface UseAdminUserRefundsReturn {
  refunds: AdminUserRefund[];
  pagination: Pagination | null;
  loading: boolean;
  error: string | null;
  fetchRefunds: (userId: string, params?: AdminAnalyticsParams) => Promise<void>;
}

export function useAdminUserRefunds(): UseAdminUserRefundsReturn {
  const [refunds, setRefunds] = useState<AdminUserRefund[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRefunds = useCallback(async (userId: string, params: AdminAnalyticsParams = {}) => {
    try {
      setLoading(true);
      setError(null);
      const res = await AdminApi.getUserRefunds(userId, params);
      const resData = res.data ?? res;
      setRefunds(resData.refunds ?? resData.data ?? resData.results ?? []);
      setPagination(normalizePagination(resData.pagination));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user refunds');
    } finally {
      setLoading(false);
    }
  }, []);

  return { refunds, pagination, loading, error, fetchRefunds };
}
