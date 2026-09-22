import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import {
  OrganizerProfileData,
  OrganizerMember,
  CreateMemberData,
  TicketScanResult,
} from '@/types/organizerProfile';
import { EventWithDetails } from '@/types/event';

export const useOrganizerProfile = (organizerId: string) => {
  const [data, setData] = useState<OrganizerProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!organizerId) return;

    try {
      setLoading(true);
      setError(null);
      console.log('Fetching:', `/organizer-profiles/${organizerId}`);
      const response = await apiClient.get(`/organizer-profiles/${organizerId}`);
      console.log(response, 'response');
      setData(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  }, [organizerId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return { data, loading, error, refetch: fetchProfile };
};

interface EventFilters {
  page?: number;
  limit?: number;
  status?: string;
  timeFilter?: string;
  search?: string;
}

export const useOrganizerEvents = (organizerId: string, filters: EventFilters = {}) => {
  const [events, setEvents] = useState<EventWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 100,
    total: 0,
    pages: 0,
  });

  const fetchEvents = useCallback(async () => {
    if (!organizerId) return;

    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, value.toString());
        }
      });
      if (!params.has('page')) params.append('page', '1');
      if (!params.has('limit')) params.append('limit', '100');

      const response = await apiClient.get(`/organizer-profiles/${organizerId}/events?${params}`);
      setEvents(response.data.events);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  }, [organizerId, filters]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return { events, loading, error, pagination, refetch: fetchEvents };
};

interface ReviewFilters {
  page?: number;
  limit?: number;
  rating?: number | string;
}

export const useOrganizerReviews = (organizerId: string, filters: ReviewFilters = {}) => {
  const [reviews, setReviews] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const fetchReviews = useCallback(async () => {
    if (!organizerId) return;

    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, value.toString());
        }
      });
      if (!params.has('page')) params.append('page', '1');
      if (!params.has('limit')) params.append('limit', '10');

      const response = await apiClient.get(`/organizer-profiles/${organizerId}/reviews?${params}`);
      setReviews(response.data.reviews);
      setPagination(response.data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  }, [organizerId, filters]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  return { reviews, loading, error, pagination, refetch: fetchReviews };
};

export const useOrganizerMembers = (organizerId: string) => {
  const [members, setMembers] = useState<OrganizerMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMembers = useCallback(async () => {
    if (!organizerId) return;

    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get(`/organizer-profiles/${organizerId}/members`);
      setMembers(response.data.members);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch members');
    } finally {
      setLoading(false);
    }
  }, [organizerId]);

  const createMember = useCallback(
    async (memberData: CreateMemberData) => {
      try {
        const response = await apiClient.post(
          `/organizer-profiles/${organizerId}/members`,
          memberData
        );
        await fetchMembers(); // Refresh the list
        return response.data;
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : 'Failed to create member');
      }
    },
    [organizerId, fetchMembers]
  );

  const updateMemberStatus = useCallback(
    async (memberId: string, isActive: boolean) => {
      try {
        const response = await apiClient.patch(
          `/organizer-profiles/${organizerId}/members/${memberId}/status`,
          { isActive }
        );
        await fetchMembers(); // Refresh the list
        return response.data;
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : 'Failed to update member');
      }
    },
    [organizerId, fetchMembers]
  );

  const deleteMember = useCallback(
    async (memberId: string) => {
      try {
        await apiClient.delete(`/organizer-profiles/${organizerId}/members/${memberId}`);
        await fetchMembers(); // Refresh the list
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : 'Failed to delete member');
      }
    },
    [organizerId, fetchMembers]
  );

  const regeneratePassword = useCallback(
    async (memberId: string, newPassword?: string) => {
      try {
        const response = await apiClient.patch(
          `/organizer-profiles/${organizerId}/members/${memberId}/regenerate-password`,
          { newPassword }
        );
        await fetchMembers(); // Refresh the list
        return response.data;
      } catch (err) {
        throw new Error(err instanceof Error ? err.message : 'Failed to regenerate password');
      }
    },
    [organizerId, fetchMembers]
  );

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  return {
    members,
    loading,
    error,
    createMember,
    updateMemberStatus,
    deleteMember,
    regeneratePassword,
    refetch: fetchMembers,
  };
};

export const useTicketScanning = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const authenticateMember = useCallback(async (memberCode: string, memberPassword: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.post('/ticket-scanning/auth', {
        memberCode,
        memberPassword,
      });
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Authentication failed';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const scanTicket = useCallback(
    async (qrCodeData: string, scannedBy: string, scanLocation?: string) => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiClient.post('/ticket-scanning/scan', {
          qrCodeData,
          scannedBy,
          scanLocation,
        });
        return response.data as TicketScanResult;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Scan failed';
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const verifyTicket = useCallback(async (qrCodeData: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.post('/ticket-scanning/verify', {
        qrCodeData,
      });
      return response.data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Verification failed';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    authenticateMember,
    scanTicket,
    verifyTicket,
  };
};
