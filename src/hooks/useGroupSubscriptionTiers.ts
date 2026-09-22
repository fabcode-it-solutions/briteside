// src/hooks/useGroupSubscriptionTiers.ts
'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type { SubscriptionTier, TierFormValues } from '@/types/groupSubscription';

interface UseGroupSubscriptionTiersReturn {
  tiers: SubscriptionTier[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createTier: (values: TierFormValues) => Promise<SubscriptionTier>;
  updateTier: (tierId: string, values: Partial<TierFormValues>) => Promise<SubscriptionTier>;
  deactivateTier: (tierId: string) => Promise<void>;
}

export function useGroupSubscriptionTiers(groupId: string | null): UseGroupSubscriptionTiersReturn {
  const [tiers, setTiers] = useState<SubscriptionTier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTiers = useCallback(async () => {
    if (!groupId) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const res = await apiClient.get(`/groups/${groupId}/subscription/tiers`);
      setTiers((res.data as SubscriptionTier[]) ?? []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to fetch tiers';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    fetchTiers();
  }, [fetchTiers]);

  const createTier = useCallback(
    async (values: TierFormValues): Promise<SubscriptionTier> => {
      const payload = {
        ...values,
        maxMembers: values.maxMembers ? parseInt(values.maxMembers, 10) : null,
      };
      const res = await apiClient.post(`/groups/${groupId}/subscription/tiers`, payload);
      const created = res.data as SubscriptionTier;
      setTiers(prev => [...prev, created]);
      return created;
    },
    [groupId]
  );

  const updateTier = useCallback(
    async (tierId: string, values: Partial<TierFormValues>): Promise<SubscriptionTier> => {
      const payload = {
        ...values,
        ...(values.maxMembers !== undefined
          ? { maxMembers: values.maxMembers ? parseInt(values.maxMembers, 10) : null }
          : {}),
      };
      const res = await apiClient.put(`/groups/${groupId}/subscription/tiers/${tierId}`, payload);
      const updated = res.data as SubscriptionTier;
      setTiers(prev => prev.map(t => (t.id === tierId ? { ...t, ...updated } : t)));
      return updated;
    },
    [groupId]
  );

  const deactivateTier = useCallback(
    async (tierId: string): Promise<void> => {
      await apiClient.delete(`/groups/${groupId}/subscription/tiers/${tierId}`);
      setTiers(prev => prev.map(t => (t.id === tierId ? { ...t, isActive: false } : t)));
    },
    [groupId]
  );

  return { tiers, loading, error, refetch: fetchTiers, createTier, updateTier, deactivateTier };
}
