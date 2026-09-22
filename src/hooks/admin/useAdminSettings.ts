'use client';

import { useState, useEffect, useCallback } from 'react';
import { AdminApi } from '@/services/admin-api';
import type { PlatformFee, UpdatePlatformFeeBody } from '@/types/admin';

interface UseAdminSettingsReturn {
  platformFee: PlatformFee | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  updatePlatformFee: (data: UpdatePlatformFeeBody) => Promise<boolean>;
}

export function useAdminSettings(): UseAdminSettingsReturn {
  const [platformFee, setPlatformFee] = useState<PlatformFee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await AdminApi.getPlatformFee();
      setPlatformFee(response.data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load settings';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const updatePlatformFee = useCallback(
    async (data: UpdatePlatformFeeBody): Promise<boolean> => {
      try {
        await AdminApi.updatePlatformFee(data);
        await fetchSettings();
        return true;
      } catch {
        return false;
      }
    },
    [fetchSettings]
  );

  return { platformFee, loading, error, refetch: fetchSettings, updatePlatformFee };
}
