'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AdminApi } from '@/services/admin-api';
import { normalizePagination } from '@/utils/admin-pagination';
import type {
  AdminUser,
  AdminUserDetail,
  AdminUserParams,
  UpdateUserBody,
  SuspendUserBody,
  AssignRoleBody,
} from '@/types/admin';

interface UseAdminUsersReturn {
  users: AdminUser[];
  hasMore: boolean;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  fetchUsers: (params?: AdminUserParams) => Promise<void>;
  loadMore: () => void;
}

export function useAdminUsers(initialParams: AdminUserParams = {}): UseAdminUsersReturn {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState<AdminUserParams>(initialParams);
  const currentPage = useRef(1);

  const fetchUsers = useCallback(
    async (newParams?: AdminUserParams) => {
      try {
        setLoading(true);
        setError(null);
        const queryParams = newParams ?? params;
        if (newParams) setParams(newParams);
        const page = queryParams.page ?? 1;
        const response = await AdminApi.getUsers(queryParams);
        const newUsers = response.data.users;
        const pag = normalizePagination(response.data.pagination);
        currentPage.current = page;
        if (page === 1) {
          setUsers(newUsers);
        } else {
          setUsers(prev => [...prev, ...newUsers]);
        }
        setHasMore(pag ? pag.page < pag.totalPages : false);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load users';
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
      fetchUsers({ ...params, page: nextPage });
    }
  }, [loading, hasMore, params, fetchUsers]);

  const refetch = useCallback(() => {
    currentPage.current = 1;
    fetchUsers({ ...params, page: 1 });
  }, [params, fetchUsers]);

  useEffect(() => {
    fetchUsers();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { users, hasMore, loading, error, refetch, fetchUsers, loadMore };
}

interface UseAdminUserDetailReturn {
  user: AdminUserDetail | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  updateUser: (data: UpdateUserBody) => Promise<boolean>;
  suspendUser: (data: SuspendUserBody) => Promise<boolean>;
  unsuspendUser: () => Promise<boolean>;
  deleteUser: () => Promise<boolean>;
  assignRole: (data: AssignRoleBody) => Promise<boolean>;
  removeRole: (roleName: string) => Promise<boolean>;
}

export function useAdminUserDetail(userId: string): UseAdminUserDetailReturn {
  const [user, setUser] = useState<AdminUserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await AdminApi.getUser(userId);
      setUser(response.data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load user';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) fetchUser();
  }, [userId, fetchUser]);

  const updateUser = useCallback(
    async (data: UpdateUserBody): Promise<boolean> => {
      try {
        await AdminApi.updateUser(userId, data);
        await fetchUser();
        return true;
      } catch {
        return false;
      }
    },
    [userId, fetchUser]
  );

  const suspendUser = useCallback(
    async (data: SuspendUserBody): Promise<boolean> => {
      try {
        await AdminApi.suspendUser(userId, data);
        await fetchUser();
        return true;
      } catch {
        return false;
      }
    },
    [userId, fetchUser]
  );

  const unsuspendUser = useCallback(async (): Promise<boolean> => {
    try {
      await AdminApi.unsuspendUser(userId);
      await fetchUser();
      return true;
    } catch {
      return false;
    }
  }, [userId, fetchUser]);

  const deleteUser = useCallback(async (): Promise<boolean> => {
    try {
      await AdminApi.deleteUser(userId);
      return true;
    } catch {
      return false;
    }
  }, [userId]);

  const assignRole = useCallback(
    async (data: AssignRoleBody): Promise<boolean> => {
      try {
        await AdminApi.assignRole(userId, data);
        await fetchUser();
        return true;
      } catch {
        return false;
      }
    },
    [userId, fetchUser]
  );

  const removeRole = useCallback(
    async (roleName: string): Promise<boolean> => {
      try {
        await AdminApi.removeRole(userId, roleName);
        await fetchUser();
        return true;
      } catch {
        return false;
      }
    },
    [userId, fetchUser]
  );

  return {
    user,
    loading,
    error,
    refetch: fetchUser,
    updateUser,
    suspendUser,
    unsuspendUser,
    deleteUser,
    assignRole,
    removeRole,
  };
}
