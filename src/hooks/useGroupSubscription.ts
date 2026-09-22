// src/hooks/useGroupSubscription.ts
'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type {
  UserSubscription,
  CheckoutSession,
  CancelResult,
  PortalSession,
} from '@/types/groupSubscription';

interface UseGroupSubscriptionReturn {
  subscription: UserSubscription | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  startCheckout: (
    tierId: string,
    successUrl: string,
    cancelUrl: string
  ) => Promise<CheckoutSession>;
  cancelSubscription: () => Promise<CancelResult>;
  requestRefund: () => Promise<void>;
  openPortal: (returnUrl: string) => Promise<PortalSession>;
}

export function useGroupSubscription(groupId: string | null): UseGroupSubscriptionReturn {
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubscription = useCallback(async () => {
    if (!groupId) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const res = await apiClient.get(`/groups/${groupId}/subscription/me`);
      setSubscription(res.data ?? null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch subscription';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    fetchSubscription();
  }, [fetchSubscription]);

  const startCheckout = useCallback(
    async (tierId: string, successUrl: string, cancelUrl: string): Promise<CheckoutSession> => {
      const res = await apiClient.post(`/groups/${groupId}/subscription/checkout`, {
        tierId,
        successUrl,
        cancelUrl,
      });
      return res.data as CheckoutSession;
    },
    [groupId]
  );

  const cancelSubscription = useCallback(async (): Promise<CancelResult> => {
    const res = await apiClient.post(`/groups/${groupId}/subscription/cancel`);
    await fetchSubscription();
    return res.data as CancelResult;
  }, [groupId, fetchSubscription]);

  const requestRefund = useCallback(async (): Promise<void> => {
    await apiClient.post(`/groups/${groupId}/subscription/refund`);
    setSubscription(null);
  }, [groupId]);

  const openPortal = useCallback(
    async (returnUrl: string): Promise<PortalSession> => {
      const res = await apiClient.post(`/groups/${groupId}/subscription/portal`, { returnUrl });
      return res.data as PortalSession;
    },
    [groupId]
  );

  return {
    subscription,
    loading,
    error,
    refetch: fetchSubscription,
    startCheckout,
    cancelSubscription,
    requestRefund,
    openPortal,
  };
}
