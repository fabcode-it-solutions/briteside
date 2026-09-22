'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AdminApi } from '@/services/admin-api';
import { normalizePagination } from '@/utils/admin-pagination';
import type {
  AdminSubscriptionPlan,
  AdminUserSubscription,
  SubscriptionAnalytics,
  SubscriptionStatus,
  CreateSubscriptionPlanBody,
  UpdateSubscriptionPlanBody,
  AddSubscriptionFeatureBody,
  GrantSubscriptionBody,
  RevokeSubscriptionBody,
} from '@/types/admin';

interface UseAdminSubscriptionPlansReturn {
  plans: AdminSubscriptionPlan[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
  createPlan: (data: CreateSubscriptionPlanBody) => Promise<boolean>;
  updatePlan: (planId: string, data: UpdateSubscriptionPlanBody) => Promise<boolean>;
  deactivatePlan: (planId: string) => Promise<boolean>;
  addFeature: (planId: string, data: AddSubscriptionFeatureBody) => Promise<boolean>;
  removeFeature: (planId: string, featureId: string) => Promise<boolean>;
}

interface UseAdminUserSubscriptionsReturn {
  subscriptions: AdminUserSubscription[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  loading: boolean;
  error: string | null;
  refetch: () => void;
  fetchSubscriptions: (params?: {
    page?: number;
    limit?: number;
    status?: SubscriptionStatus;
    search?: string;
    sortBy?: string;
  }) => Promise<void>;
  grantSubscription: (data: GrantSubscriptionBody) => Promise<boolean>;
  revokeSubscription: (subscriptionId: string, data: RevokeSubscriptionBody) => Promise<boolean>;
}

interface UseAdminSubscriptionAnalyticsReturn {
  analytics: SubscriptionAnalytics | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useAdminSubscriptionPlans(): UseAdminSubscriptionPlansReturn {
  const [plans, setPlans] = useState<AdminSubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPlans = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await AdminApi.getSubscriptionPlans();
      setPlans(response.data);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load subscription plans';
      setError(message);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const createPlan = useCallback(
    async (data: CreateSubscriptionPlanBody): Promise<boolean> => {
      try {
        await AdminApi.createSubscriptionPlan(data);
        await fetchPlans();
        return true;
      } catch {
        return false;
      }
    },
    [fetchPlans]
  );

  const updatePlan = useCallback(
    async (planId: string, data: UpdateSubscriptionPlanBody): Promise<boolean> => {
      try {
        await AdminApi.updateSubscriptionPlan(planId, data);
        await fetchPlans();
        return true;
      } catch {
        return false;
      }
    },
    [fetchPlans]
  );

  const deactivatePlan = useCallback(
    async (planId: string): Promise<boolean> => {
      try {
        await AdminApi.deactivateSubscriptionPlan(planId);
        await fetchPlans();
        return true;
      } catch {
        return false;
      }
    },
    [fetchPlans]
  );

  const addFeature = useCallback(
    async (planId: string, data: AddSubscriptionFeatureBody): Promise<boolean> => {
      try {
        await AdminApi.addSubscriptionFeature(planId, data);
        await fetchPlans();
        return true;
      } catch {
        return false;
      }
    },
    [fetchPlans]
  );

  const removeFeature = useCallback(
    async (planId: string, featureId: string): Promise<boolean> => {
      try {
        await AdminApi.removeSubscriptionFeature(planId, featureId);
        await fetchPlans();
        return true;
      } catch {
        return false;
      }
    },
    [fetchPlans]
  );

  return {
    plans,
    loading,
    error,
    refetch: fetchPlans,
    createPlan,
    updatePlan,
    deactivatePlan,
    addFeature,
    removeFeature,
  };
}

export function useAdminUserSubscriptions(): UseAdminUserSubscriptionsReturn {
  const [subscriptions, setSubscriptions] = useState<AdminUserSubscription[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const currentParams = useRef<{
    page?: number;
    limit?: number;
    status?: SubscriptionStatus;
    search?: string;
    sortBy?: string;
  }>({ page: 1, limit: 20 });

  const fetchSubscriptions = useCallback(
    async (params?: {
      page?: number;
      limit?: number;
      status?: SubscriptionStatus;
      search?: string;
      sortBy?: string;
    }) => {
      try {
        setLoading(true);
        setError(null);
        const finalParams = { ...currentParams.current, ...params };
        currentParams.current = finalParams;
        const response = await AdminApi.getUserSubscriptions(finalParams);
        const list: AdminUserSubscription[] = response.data.data || response.data;
        const pag = normalizePagination(response.data.pagination || response.data);
        setSubscriptions(list);
        if (pag) {
          setPagination({
            page: pag.page,
            limit: pag.limit,
            total: pag.total,
            totalPages: pag.totalPages,
          });
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load user subscriptions';
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchSubscriptions({ page: 1, limit: 20 });
  }, [fetchSubscriptions]);

  const grantSubscription = useCallback(
    async (data: GrantSubscriptionBody): Promise<boolean> => {
      try {
        await AdminApi.grantSubscription(data);
        await fetchSubscriptions();
        return true;
      } catch {
        return false;
      }
    },
    [fetchSubscriptions]
  );

  const revokeSubscription = useCallback(
    async (subscriptionId: string, data: RevokeSubscriptionBody): Promise<boolean> => {
      try {
        await AdminApi.revokeSubscription(subscriptionId, data);
        await fetchSubscriptions();
        return true;
      } catch {
        return false;
      }
    },
    [fetchSubscriptions]
  );

  const refetch = useCallback(
    () => fetchSubscriptions(currentParams.current),
    [fetchSubscriptions]
  );

  return {
    subscriptions,
    pagination,
    loading,
    error,
    refetch,
    fetchSubscriptions,
    grantSubscription,
    revokeSubscription,
  };
}

export function useAdminSubscriptionAnalytics(): UseAdminSubscriptionAnalyticsReturn {
  const [analytics, setAnalytics] = useState<SubscriptionAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await AdminApi.getSubscriptionAnalytics();
      setAnalytics(response.data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load subscription analytics';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return { analytics, loading, error, refetch: fetchAnalytics };
}
