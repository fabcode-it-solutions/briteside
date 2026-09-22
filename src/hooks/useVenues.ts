import { useState, useCallback } from 'react';
import { Venue, CreateVenueInput, VenueSearchFilters } from '@/types/venue';
import { apiClient } from '@/lib/api-client';

export const useVenues = () => {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchVenues = useCallback(async (filters: VenueSearchFilters = {}) => {
    setLoading(true);
    setError(null);

    try {
      const params: Record<string, string> = {};

      if (filters.search) params.query = filters.search;
      if (filters.city) params.city = filters.city;
      if (filters.state) params.state = filters.state;
      if (filters.country) params.country = filters.country;
      if (filters.page) params.page = filters.page.toString();
      if (filters.limit) params.limit = filters.limit.toString();

      const data = await apiClient.get('/venues/search', params);
      setVenues(data.data.venues || []);
      return data.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to search venues';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createVenue = useCallback(async (venueData: CreateVenueInput): Promise<Venue> => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiClient.post('/venues', venueData);
      return data.data.venue;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create venue';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getVenueById = useCallback(async (venueId: string): Promise<Venue | null> => {
    setLoading(true);
    setError(null);

    try {
      const data = await apiClient.get(`/venues/${venueId}`);
      return data.data.venue;
    } catch (err) {
      if (err instanceof Error && err.message.includes('404')) {
        return null;
      }
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch venue';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateVenue = useCallback(
    async (venueId: string, venueData: Partial<CreateVenueInput>): Promise<Venue> => {
      setLoading(true);
      setError(null);

      try {
        const data = await apiClient.put(`/venues/${venueId}`, venueData);
        return data.data.venue;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update venue';
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const deleteVenue = useCallback(async (venueId: string): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      await apiClient.delete(`/venues/${venueId}`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete venue';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    venues,
    loading,
    error,
    searchVenues,
    createVenue,
    getVenueById,
    updateVenue,
    deleteVenue,
  };
};
