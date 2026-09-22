/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { apiClient } from '@/lib/api-client';
import {
  GroupAnalyticsFilters,
  GroupAnalyticsOverview,
  MemberStats,
  MemberTrends,
  DiscussionStats,
  EngagementMetrics,
  CategoryAnalytics,
  TopContributorsData,
  GrowthFilters,
  GrowthComparison,
  UserInteractionSummary,
  GroupRevenueAnalytics,
} from '@/types/groupAnalytics';

/* ===================================================================== */
/* Utils */
/* ===================================================================== */

const buildQueryParams = (filters?: GroupAnalyticsFilters): string => {
  const params = new URLSearchParams();
  if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom);
  if (filters?.dateTo) params.append('dateTo', filters.dateTo);
  return params.toString();
};

/* ===================================================================== */
/* Overview Hook (Main) */
/* ===================================================================== */

export const useGroupAnalyticsOverview = (groupId: string, filters?: GroupAnalyticsFilters) => {
  const [data, setData] = useState<GroupAnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const queryString = useMemo(() => buildQueryParams(filters), [filters]);

  const fetchOverview = useCallback(async () => {
    if (!groupId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const endpoint = `/groups/${groupId}/analytics/overview${queryString ? `?${queryString}` : ''}`;
      const response = await apiClient.get(endpoint);

      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError('Failed to fetch analytics overview');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch analytics overview';
      setError(message);
      console.error('❌ Failed to fetch group analytics overview:', err);
    } finally {
      setLoading(false);
    }
  }, [groupId, queryString]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  return { data, loading, error, refetch: fetchOverview };
};

/* ===================================================================== */
/* Member Stats Hook */
/* ===================================================================== */

export const useGroupMemberStats = (groupId: string, filters?: GroupAnalyticsFilters) => {
  const [data, setData] = useState<MemberStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const queryString = useMemo(() => buildQueryParams(filters), [filters]);

  const fetchStats = useCallback(async () => {
    if (!groupId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const endpoint = `/groups/${groupId}/analytics/members${queryString ? `?${queryString}` : ''}`;
      const response = await apiClient.get(endpoint);

      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError('Failed to fetch member stats');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch member stats';
      setError(message);
      console.error('❌ Failed to fetch group member stats:', err);
    } finally {
      setLoading(false);
    }
  }, [groupId, queryString]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { data, loading, error, refetch: fetchStats };
};

/* ===================================================================== */
/* Member Trends Hook */
/* ===================================================================== */

export const useGroupMemberTrends = (groupId: string, filters?: GroupAnalyticsFilters) => {
  const [data, setData] = useState<MemberTrends | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const queryString = useMemo(() => buildQueryParams(filters), [filters]);

  const fetchTrends = useCallback(async () => {
    if (!groupId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const endpoint = `/groups/${groupId}/analytics/members/trends${queryString ? `?${queryString}` : ''}`;
      const response = await apiClient.get(endpoint);

      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError('Failed to fetch member trends');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch member trends';
      setError(message);
      console.error('❌ Failed to fetch group member trends:', err);
    } finally {
      setLoading(false);
    }
  }, [groupId, queryString]);

  useEffect(() => {
    fetchTrends();
  }, [fetchTrends]);

  return { data, loading, error, refetch: fetchTrends };
};

/* ===================================================================== */
/* Discussion Stats Hook */
/* ===================================================================== */

export const useGroupDiscussionStats = (groupId: string, filters?: GroupAnalyticsFilters) => {
  const [data, setData] = useState<DiscussionStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const queryString = useMemo(() => buildQueryParams(filters), [filters]);

  const fetchStats = useCallback(async () => {
    if (!groupId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const endpoint = `/groups/${groupId}/analytics/discussions${queryString ? `?${queryString}` : ''}`;
      const response = await apiClient.get(endpoint);

      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError('Failed to fetch discussion stats');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch discussion stats';
      setError(message);
      console.error('❌ Failed to fetch group discussion stats:', err);
    } finally {
      setLoading(false);
    }
  }, [groupId, queryString]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { data, loading, error, refetch: fetchStats };
};

/* ===================================================================== */
/* Engagement Metrics Hook */
/* ===================================================================== */

export const useGroupEngagement = (groupId: string, filters?: GroupAnalyticsFilters) => {
  const [data, setData] = useState<EngagementMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const queryString = useMemo(() => buildQueryParams(filters), [filters]);

  const fetchEngagement = useCallback(async () => {
    if (!groupId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const endpoint = `/groups/${groupId}/analytics/engagement${queryString ? `?${queryString}` : ''}`;
      const response = await apiClient.get(endpoint);

      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError('Failed to fetch engagement metrics');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch engagement metrics';
      setError(message);
      console.error('❌ Failed to fetch group engagement metrics:', err);
    } finally {
      setLoading(false);
    }
  }, [groupId, queryString]);

  useEffect(() => {
    fetchEngagement();
  }, [fetchEngagement]);

  return { data, loading, error, refetch: fetchEngagement };
};

/* ===================================================================== */
/* Category Analytics Hook */
/* ===================================================================== */

export const useGroupCategoryAnalytics = (groupId: string, filters?: GroupAnalyticsFilters) => {
  const [data, setData] = useState<CategoryAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const queryString = useMemo(() => buildQueryParams(filters), [filters]);

  const fetchCategories = useCallback(async () => {
    if (!groupId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const endpoint = `/groups/${groupId}/analytics/categories${queryString ? `?${queryString}` : ''}`;
      const response = await apiClient.get(endpoint);

      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError('Failed to fetch category analytics');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch category analytics';
      setError(message);
      console.error('❌ Failed to fetch group category analytics:', err);
    } finally {
      setLoading(false);
    }
  }, [groupId, queryString]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return { data, loading, error, refetch: fetchCategories };
};

/* ===================================================================== */
/* Top Contributors Hook */
/* ===================================================================== */

export const useGroupTopContributors = (groupId: string, filters?: GroupAnalyticsFilters) => {
  const [data, setData] = useState<TopContributorsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const queryString = useMemo(() => buildQueryParams(filters), [filters]);

  const fetchContributors = useCallback(async () => {
    if (!groupId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const endpoint = `/groups/${groupId}/analytics/contributors${queryString ? `?${queryString}` : ''}`;
      const response = await apiClient.get(endpoint);

      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError('Failed to fetch top contributors');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch top contributors';
      setError(message);
      console.error('❌ Failed to fetch group top contributors:', err);
    } finally {
      setLoading(false);
    }
  }, [groupId, queryString]);

  useEffect(() => {
    fetchContributors();
  }, [fetchContributors]);

  return { data, loading, error, refetch: fetchContributors };
};

/* ===================================================================== */
/* Growth Comparison Hook */
/* ===================================================================== */

const buildGrowthQueryParams = (filters: GrowthFilters): string => {
  const params = new URLSearchParams();
  params.append('currentFrom', filters.currentFrom);
  params.append('currentTo', filters.currentTo);
  params.append('previousFrom', filters.previousFrom);
  params.append('previousTo', filters.previousTo);
  return params.toString();
};

export const useGroupGrowthComparison = (groupId: string, filters: GrowthFilters | null) => {
  const [data, setData] = useState<GrowthComparison | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const queryString = useMemo(() => (filters ? buildGrowthQueryParams(filters) : ''), [filters]);

  const fetchGrowth = useCallback(async () => {
    if (!groupId || !filters) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const endpoint = `/groups/${groupId}/analytics/growth?${queryString}`;
      const response = await apiClient.get(endpoint);

      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError('Failed to fetch growth comparison');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch growth comparison';
      setError(message);
      console.error('❌ Failed to fetch group growth comparison:', err);
    } finally {
      setLoading(false);
    }
  }, [groupId, queryString, filters]);

  useEffect(() => {
    fetchGrowth();
  }, [fetchGrowth]);

  return { data, loading, error, refetch: fetchGrowth };
};

/* ===================================================================== */
/* User Interaction Summary Hook */
/* ===================================================================== */

export const useGroupUserInteraction = (groupId: string, targetUserId: string | null) => {
  const [data, setData] = useState<UserInteractionSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUserInteraction = useCallback(async () => {
    if (!groupId || !targetUserId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const endpoint = `/groups/${groupId}/analytics/users/${targetUserId}`;
      const response = await apiClient.get(endpoint);

      if (response.success && response.data) {
        setData(response.data);
      } else {
        setError('Failed to fetch user interaction summary');
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to fetch user interaction summary';
      setError(message);
      console.error('❌ Failed to fetch user interaction summary:', err);
    } finally {
      setLoading(false);
    }
  }, [groupId, targetUserId]);

  useEffect(() => {
    fetchUserInteraction();
  }, [fetchUserInteraction]);

  return { data, loading, error, refetch: fetchUserInteraction };
};

export function useGroupRevenueAnalytics(groupId: string, filters: GroupAnalyticsFilters) {
  const [data, setData] = useState<GroupRevenueAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!groupId) return;
    const fetchRevenue = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (filters.startDate) params.set('startDate', filters.startDate);
        if (filters.endDate) params.set('endDate', filters.endDate);
        const res = await apiClient.get(
          `/groups/${groupId}/analytics/revenue?${params.toString()}`
        );
        setData(res?.data ?? res);
      } catch (err: any) {
        setError(err?.message ?? 'Failed to load revenue analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchRevenue();
  }, [groupId, filters.startDate, filters.endDate]);

  return { data, loading, error };
}
