import { useState, useEffect, useCallback, useMemo } from 'react';
import { apiClient } from '@/lib/api-client';

export interface GroupLocation {
  country: string;
  countryCode?: string;
  state: string;
  city: string;
  latitude: string | null;
  longitude: string | null;
  address: string;
}

interface UseGroupLocationsReturn {
  locations: GroupLocation[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

const CACHE_KEY = 'group_locations_cache';
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

export const useGroupLocations = (): UseGroupLocationsReturn => {
  const [locations, setLocations] = useState<GroupLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGroupLocations = useCallback(async () => {
    try {
      // Check cache first
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < CACHE_DURATION) {
          setLocations(data);
          return;
        }
      }

      setLoading(true);
      setError(null);

      const response = await apiClient.get('/groups/groupLocations');
      const groupLocations = response.data.groupLocations || [];

      setLocations(groupLocations);

      // Cache the data
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({
          data: groupLocations,
          timestamp: Date.now(),
        })
      );
    } catch (err) {
      console.error('Group locations fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch group locations');
      setLocations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGroupLocations();
  }, [fetchGroupLocations]);

  // Memoize the return value to prevent unnecessary re-renders
  const memoizedReturn = useMemo(
    () => ({
      locations,
      loading,
      error,
      refetch: fetchGroupLocations,
    }),
    [locations, loading, error, fetchGroupLocations]
  );

  return memoizedReturn;
};
