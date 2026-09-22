'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AdminApi } from '@/services/admin-api';
import { normalizePagination } from '@/utils/admin-pagination';
import type { TalentProfile, AdminTalentParams } from '@/types/admin';

interface UseAdminTalentReturn {
  profiles: TalentProfile[];
  hasMore: boolean;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  fetchTalent: (params?: AdminTalentParams) => Promise<void>;
  loadMore: () => void;
  verifyTalent: (profileId: string, isVerified: boolean, note?: string) => Promise<boolean>;
}

export function useAdminTalent(initialParams: AdminTalentParams = {}): UseAdminTalentReturn {
  const [profiles, setProfiles] = useState<TalentProfile[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState<AdminTalentParams>(initialParams);
  const currentPage = useRef(1);

  const fetchTalent = useCallback(
    async (newParams?: AdminTalentParams) => {
      try {
        setLoading(true);
        setError(null);
        const queryParams = newParams ?? params;
        if (newParams) setParams(newParams);
        const page = queryParams.page ?? 1;
        const response = await AdminApi.getTalent(queryParams);
        const newProfiles = response.data.profiles ?? response.data.talent ?? [];
        const pag = normalizePagination(response.data.pagination);
        currentPage.current = page;
        if (page === 1) {
          setProfiles(newProfiles);
        } else {
          setProfiles(prev => [...prev, ...newProfiles]);
        }
        setHasMore(pag ? pag.page < pag.totalPages : false);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load talent profiles';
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
      fetchTalent({ ...params, page: nextPage });
    }
  }, [loading, hasMore, params, fetchTalent]);

  const refetch = useCallback(() => {
    currentPage.current = 1;
    fetchTalent({ ...params, page: 1 });
  }, [params, fetchTalent]);

  useEffect(() => {
    fetchTalent();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const verifyTalent = useCallback(
    async (profileId: string, isVerified: boolean, note?: string): Promise<boolean> => {
      try {
        await AdminApi.verifyTalent(profileId, { isVerified, note });
        await refetch();
        return true;
      } catch {
        return false;
      }
    },
    [refetch]
  );

  return {
    profiles,
    hasMore,
    loading,
    error,
    refetch,
    fetchTalent,
    loadMore,
    verifyTalent,
  };
}
