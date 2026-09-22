// src/hooks/useMyGroupSubscriptions.ts
'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type { MyGroupSubscription } from '@/types/groupSubscription';

interface UseMyGroupSubscriptionsReturn {
  subscriptions: MyGroupSubscription[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useMyGroupSubscriptions(): UseMyGroupSubscriptionsReturn {
  const [subscriptions, setSubscriptions] = useState<MyGroupSubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubscriptions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/subscriptions/my-groups');
      setSubscriptions(res.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load subscriptions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  return { subscriptions, loading, error, refetch: fetchSubscriptions };
}
