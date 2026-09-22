/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useCallback } from 'react';

import { apiClient } from '@/lib/api-client';

export const useUsernameAvailability = (username: string, debounceMs: number = 500) => {
  const [isChecking, setIsChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [message, setMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Reset states if username is too short
    if (!username || username.trim().length < 3) {
      setIsAvailable(null);
      setMessage('');
      setError(null);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setIsChecking(true);
      setError(null);

      try {
        const response = await usernameReservationApi.checkUsernameAvailability(username);
        const data = response.data || response;
        setIsAvailable(data.available);
        setMessage(data.reason || '');
      } catch (err: any) {
        console.error('Username availability check error:', err);
        const errorMessage =
          err?.response?.data?.message || err?.message || 'Failed to check username availability';
        setError(errorMessage);
        setIsAvailable(null);
      } finally {
        setIsChecking(false);
      }
    }, debounceMs);

    return () => clearTimeout(timeoutId);
  }, [username, debounceMs]);

  return { isChecking, isAvailable, message, error };
};

/**
 * Hook for creating a username reservation
 */
export const useCreateReservation = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createReservation = useCallback(async (data: any) => {
    setIsSubmitting(true);

    try {
      const response = await usernameReservationApi.createReservation(data);
      return response;
    } catch (err: any) {
      console.error('Create reservation error:', err);
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to submit reservation. Please try again.';

      throw new Error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  return { createReservation, isSubmitting };
};

interface UseReservationStatusReturn {
  reservations: ReservationStatus[];
  loading: boolean;
  error: string | null;
  refetch: (emailToCheck: string) => Promise<ReservationStatus[]>;
}

export const useReservationStatus = (email: string | null): UseReservationStatusReturn => {
  const [reservations, setReservations] = useState<ReservationStatus[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async (emailToCheck: string): Promise<ReservationStatus[]> => {
    try {
      setLoading(true);
      setError(null);

      const response = await usernameReservationApi.getReservationStatus(emailToCheck);
      let data: ReservationStatus[];
      if (Array.isArray(response)) {
        data = response;
      } else if (response.data && Array.isArray(response.data)) {
        data = response.data;
      } else if (response.success && response.data && Array.isArray(response.data)) {
        data = response.data;
      } else {
        data = [];
      }

      setReservations(data);
      return data;
    } catch (err: any) {
      console.error('Reservation status fetch error:', err);
      const errorMessage =
        err?.response?.data?.message || err?.message || 'Failed to fetch reservation status';
      setError(errorMessage);
      setReservations([]);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (email && email.includes('@')) {
      fetchStatus(email);
    }
  }, [email, fetchStatus]);

  return {
    reservations,
    loading,
    error,
    refetch: fetchStatus,
  };
};

export interface CheckUsernameResponse {
  success: boolean;
  data: {
    available: boolean;
    reason?: string;
  };
}

export interface CreateReservationRequest {
  fullName: string;
  email: string;
  username: string;
  primaryPlatform: string;
  followerCount: string;
  profileUrl: string;
  additionalInfo?: string;
}

export interface CreateReservationResponse {
  success: boolean;
  message: string;
  data: {
    message: string;
    id: string;
    username: string;
    email: string;
    status: string;
    createdAt: string;
  };
}

export interface ReservationStatus {
  id: string;
  username: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface GetReservationStatusResponse {
  success: boolean;
  data: ReservationStatus[];
}

export const checkUsernameAvailability = async (
  username: string
): Promise<CheckUsernameResponse> => {
  const response = await apiClient.get(`/reservations/check-username/${username}`);
  return response.data || response;
};

export const createReservation = async (
  data: CreateReservationRequest
): Promise<CreateReservationResponse> => {
  const response = await apiClient.post('/reservations', data);
  return response.data || response;
};

export const getReservationStatus = async (
  email: string
): Promise<GetReservationStatusResponse> => {
  const response = await apiClient.get('/reservations/status', { email });
  return response.data || response;
};

export const usernameReservationApi = {
  checkUsernameAvailability,
  createReservation,
  getReservationStatus,
};
