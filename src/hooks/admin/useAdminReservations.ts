'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AdminApi } from '@/services/admin-api';
import { normalizePagination } from '@/utils/admin-pagination';
import type {
  Reservation,
  ReservationStatistics,
  AdminReservationParams,
  UpdateReservationStatusBody,
} from '@/types/admin';

interface UseAdminReservationsReturn {
  reservations: Reservation[];
  hasMore: boolean;
  statistics: ReservationStatistics | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  fetchReservations: (params?: AdminReservationParams) => Promise<void>;
  loadMore: () => void;
  updateStatus: (reservationId: string, data: UpdateReservationStatusBody) => Promise<boolean>;
}

export function useAdminReservations(
  initialParams: AdminReservationParams = {}
): UseAdminReservationsReturn {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [statistics, setStatistics] = useState<ReservationStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState<AdminReservationParams>(initialParams);
  const currentPage = useRef(1);

  const fetchReservations = useCallback(
    async (newParams?: AdminReservationParams) => {
      try {
        setLoading(true);
        setError(null);
        const queryParams = newParams ?? params;
        if (newParams) setParams(newParams);
        const page = queryParams.page ?? 1;
        const [reservationsRes, statsRes] = await Promise.all([
          AdminApi.getReservations(queryParams),
          AdminApi.getReservationStatistics(),
        ]);
        // API returns { success, data: [...], pagination: {...} }
        const resData = reservationsRes.data ?? reservationsRes;
        const list = Array.isArray(resData)
          ? resData
          : (resData.reservations ?? resData.data ?? []);
        const paginationData = reservationsRes.pagination ?? resData.pagination ?? null;
        const pag = normalizePagination(paginationData);
        currentPage.current = page;
        if (page === 1) {
          setReservations(list);
        } else {
          setReservations(prev => [...prev, ...list]);
        }
        setHasMore(pag ? pag.page < pag.totalPages : false);
        setStatistics(statsRes.data ?? statsRes);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load reservations';
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [params]
  );

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      const nextPage = currentPage.current + 1;
      fetchReservations({ ...params, page: nextPage });
    }
  }, [loading, hasMore, params, fetchReservations]);

  const refetch = useCallback(() => {
    currentPage.current = 1;
    fetchReservations({ ...params, page: 1 });
  }, [params, fetchReservations]);

  useEffect(() => {
    fetchReservations();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const updateStatus = useCallback(
    async (reservationId: string, data: UpdateReservationStatusBody): Promise<boolean> => {
      try {
        await AdminApi.updateReservationStatus(reservationId, data);
        await refetch();
        return true;
      } catch {
        return false;
      }
    },
    [refetch]
  );

  return {
    reservations,
    hasMore,
    statistics,
    loading,
    error,
    refetch,
    fetchReservations,
    loadMore,
    updateStatus,
  };
}
