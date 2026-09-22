import { useState, useEffect, useCallback, useMemo } from 'react';
import { apiClient } from '@/lib/api-client';

export interface VenueLocation {
  country: string;
  countryCode?: string;
  state: string;
  city: string;
  latitude: string;
  longitude: string;
  address: string;
  emoji?: string;
}

interface UseVenueLocationsReturn {
  locations: VenueLocation[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

const CACHE_KEY = 'venue_locations_cache';
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

export const useVenueLocations = (): UseVenueLocationsReturn => {
  const [locations, setLocations] = useState<VenueLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVenueLocations = useCallback(async () => {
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

      const response = await apiClient.get('/venues/venues-locations');
      const venueLocations = response.data.venuesLocations || [];

      setLocations(venueLocations);

      // Cache the data
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({
          data: venueLocations,
          timestamp: Date.now(),
        })
      );
    } catch (err) {
      console.error('Venue locations fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch venue locations');
      setLocations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVenueLocations();
  }, [fetchVenueLocations]);

  // Memoize the return value to prevent unnecessary re-renders
  const memoizedReturn = useMemo(
    () => ({
      locations,
      loading,
      error,
      refetch: fetchVenueLocations,
    }),
    [locations, loading, error, fetchVenueLocations]
  );

  return memoizedReturn;
};
