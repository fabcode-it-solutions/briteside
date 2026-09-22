'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AdminApi } from '@/services/admin-api';
import { normalizePagination } from '@/utils/admin-pagination';
import type {
  ContactMessage,
  AdminContactMessageParams,
  UpdateContactMessageStatusBody,
} from '@/types/admin';

interface UseAdminContactMessagesReturn {
  messages: ContactMessage[];
  hasMore: boolean;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  fetchMessages: (params?: AdminContactMessageParams) => Promise<void>;
  loadMore: () => void;
  updateStatus: (messageId: string, data: UpdateContactMessageStatusBody) => Promise<boolean>;
}

export function useAdminContactMessages(
  initialParams: AdminContactMessageParams = {}
): UseAdminContactMessagesReturn {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState<AdminContactMessageParams>(initialParams);
  const currentPage = useRef(1);

  const fetchMessages = useCallback(
    async (newParams?: AdminContactMessageParams) => {
      try {
        setLoading(true);
        setError(null);
        const queryParams = newParams ?? params;
        if (newParams) setParams(newParams);
        const page = queryParams.page ?? 1;
        const response = await AdminApi.getContactMessages(queryParams);
        // API returns { success, data: [...], pagination: {...} }
        const resData = response.data ?? response;
        const list = Array.isArray(resData)
          ? resData
          : (resData.messages ?? resData.contactMessages ?? resData.data ?? []);
        const paginationData = response.pagination ?? resData.pagination ?? null;
        const pag = normalizePagination(paginationData);
        currentPage.current = page;
        if (page === 1) {
          setMessages(list);
        } else {
          setMessages(prev => [...prev, ...list]);
        }
        setHasMore(pag ? pag.page < pag.totalPages : false);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load contact messages';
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
      fetchMessages({ ...params, page: nextPage });
    }
  }, [loading, hasMore, params, fetchMessages]);

  const refetch = useCallback(() => {
    currentPage.current = 1;
    fetchMessages({ ...params, page: 1 });
  }, [params, fetchMessages]);

  useEffect(() => {
    fetchMessages();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const updateStatus = useCallback(
    async (messageId: string, data: UpdateContactMessageStatusBody): Promise<boolean> => {
      try {
        await AdminApi.updateContactMessageStatus(messageId, data);
        await refetch();
        return true;
      } catch {
        return false;
      }
    },
    [refetch]
  );

  return {
    messages,
    hasMore,
    loading,
    error,
    refetch,
    fetchMessages,
    loadMore,
    updateStatus,
  };
}

interface UseAdminContactMessageDetailReturn {
  message: ContactMessage | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  updateStatus: (data: UpdateContactMessageStatusBody) => Promise<boolean>;
}

export function useAdminContactMessageDetail(
  messageId: string
): UseAdminContactMessageDetailReturn {
  const [message, setMessage] = useState<ContactMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMessage = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await AdminApi.getContactMessage(messageId);
      setMessage(response.data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load message';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [messageId]);

  useEffect(() => {
    if (messageId) fetchMessage();
  }, [messageId, fetchMessage]);

  const updateStatus = useCallback(
    async (data: UpdateContactMessageStatusBody): Promise<boolean> => {
      try {
        await AdminApi.updateContactMessageStatus(messageId, data);
        await fetchMessage();
        return true;
      } catch {
        return false;
      }
    },
    [messageId, fetchMessage]
  );

  return { message, loading, error, refetch: fetchMessage, updateStatus };
}
