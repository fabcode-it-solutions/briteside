'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AdminApi } from '@/services/admin-api';
import { normalizePagination } from '@/utils/admin-pagination';
import type {
  AdminGroup,
  AdminGroupDetail,
  AdminGroupParams,
  UpdateGroupBody,
} from '@/types/admin';

interface UseAdminGroupsReturn {
  groups: AdminGroup[];
  hasMore: boolean;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  fetchGroups: (params?: AdminGroupParams) => Promise<void>;
  loadMore: () => void;
}

export function useAdminGroups(initialParams: AdminGroupParams = {}): UseAdminGroupsReturn {
  const [groups, setGroups] = useState<AdminGroup[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState<AdminGroupParams>(initialParams);
  const currentPage = useRef(1);

  const fetchGroups = useCallback(
    async (newParams?: AdminGroupParams) => {
      try {
        setLoading(true);
        setError(null);
        const queryParams = newParams ?? params;
        if (newParams) setParams(newParams);
        const page = queryParams.page ?? 1;
        const response = await AdminApi.getGroups(queryParams);
        const newGroups = response.data.groups;
        const pag = normalizePagination(response.data.pagination);
        currentPage.current = page;
        if (page === 1) {
          setGroups(newGroups);
        } else {
          setGroups(prev => [...prev, ...newGroups]);
        }
        setHasMore(pag ? pag.page < pag.totalPages : false);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load groups';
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
      fetchGroups({ ...params, page: nextPage });
    }
  }, [loading, hasMore, params, fetchGroups]);

  const refetch = useCallback(() => {
    currentPage.current = 1;
    fetchGroups({ ...params, page: 1 });
  }, [params, fetchGroups]);

  useEffect(() => {
    fetchGroups();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { groups, hasMore, loading, error, refetch, fetchGroups, loadMore };
}

interface UseAdminGroupDetailReturn {
  group: AdminGroupDetail | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  deleteGroup: (reason?: string) => Promise<boolean>;
  removeMember: (userId: string, reason?: string) => Promise<boolean>;
  updateGroup: (data: UpdateGroupBody) => Promise<boolean>;
}

export function useAdminGroupDetail(groupId: string): UseAdminGroupDetailReturn {
  const [group, setGroup] = useState<AdminGroupDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroup = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await AdminApi.getGroup(groupId);
      setGroup(response.data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load group';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    if (groupId) fetchGroup();
  }, [groupId, fetchGroup]);

  const deleteGroup = useCallback(
    async (reason?: string): Promise<boolean> => {
      try {
        await AdminApi.deleteGroup(groupId, reason ? { reason } : undefined);
        return true;
      } catch {
        return false;
      }
    },
    [groupId]
  );

  const removeMember = useCallback(
    async (userId: string, reason?: string): Promise<boolean> => {
      try {
        await AdminApi.removeGroupMember(groupId, userId, reason ? { reason } : undefined);
        await fetchGroup();
        return true;
      } catch {
        return false;
      }
    },
    [groupId, fetchGroup]
  );

  const updateGroup = useCallback(
    async (data: UpdateGroupBody): Promise<boolean> => {
      try {
        await AdminApi.updateGroup(groupId, data);
        await fetchGroup();
        return true;
      } catch {
        return false;
      }
    },
    [groupId, fetchGroup]
  );

  return { group, loading, error, refetch: fetchGroup, deleteGroup, removeMember, updateGroup };
}
