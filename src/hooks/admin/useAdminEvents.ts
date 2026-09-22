'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AdminApi } from '@/services/admin-api';
import { normalizePagination } from '@/utils/admin-pagination';
import type {
  AdminEvent,
  AdminEventDetail,
  AdminEventParams,
  CancelEventBody,
  UpdateEventBody,
} from '@/types/admin';

interface UseAdminEventsReturn {
  events: AdminEvent[];
  hasMore: boolean;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  fetchEvents: (params?: AdminEventParams) => Promise<void>;
  loadMore: () => void;
}

export function useAdminEvents(initialParams: AdminEventParams = {}): UseAdminEventsReturn {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState<AdminEventParams>(initialParams);
  const currentPage = useRef(1);

  const fetchEvents = useCallback(
    async (newParams?: AdminEventParams) => {
      try {
        setLoading(true);
        setError(null);
        const queryParams = newParams ?? params;
        if (newParams) setParams(newParams);
        const page = queryParams.page ?? 1;
        const response = await AdminApi.getEvents(queryParams);
        const newEvents = response.data.events;
        const pag = normalizePagination(response.data.pagination);
        currentPage.current = page;
        if (page === 1) {
          setEvents(newEvents);
        } else {
          setEvents(prev => [...prev, ...newEvents]);
        }
        setHasMore(pag ? pag.page < pag.totalPages : false);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load events';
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
      fetchEvents({ ...params, page: nextPage });
    }
  }, [loading, hasMore, params, fetchEvents]);

  const refetch = useCallback(() => {
    currentPage.current = 1;
    fetchEvents({ ...params, page: 1 });
  }, [params, fetchEvents]);

  useEffect(() => {
    fetchEvents();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { events, hasMore, loading, error, refetch, fetchEvents, loadMore };
}

interface UseAdminEventDetailReturn {
  event: AdminEventDetail | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  cancelEvent: (data: CancelEventBody) => Promise<boolean>;
  deleteEvent: (reason?: string) => Promise<boolean>;
  updateEvent: (data: UpdateEventBody) => Promise<boolean>;
}

export function useAdminEventDetail(eventId: string): UseAdminEventDetailReturn {
  const [event, setEvent] = useState<AdminEventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvent = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await AdminApi.getEvent(eventId);
      setEvent(response.data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load event';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    if (eventId) fetchEvent();
  }, [eventId, fetchEvent]);

  const cancelEvent = useCallback(
    async (data: CancelEventBody): Promise<boolean> => {
      try {
        await AdminApi.cancelEvent(eventId, data);
        await fetchEvent();
        return true;
      } catch {
        return false;
      }
    },
    [eventId, fetchEvent]
  );

  const deleteEvent = useCallback(
    async (reason?: string): Promise<boolean> => {
      try {
        await AdminApi.deleteEvent(eventId, reason ? { reason } : undefined);
        return true;
      } catch {
        return false;
      }
    },
    [eventId]
  );

  const updateEvent = useCallback(
    async (data: UpdateEventBody): Promise<boolean> => {
      try {
        await AdminApi.updateEvent(eventId, data);
        await fetchEvent();
        return true;
      } catch {
        return false;
      }
    },
    [eventId, fetchEvent]
  );

  return { event, loading, error, refetch: fetchEvent, cancelEvent, deleteEvent, updateEvent };
}
