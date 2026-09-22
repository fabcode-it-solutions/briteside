'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { EventTeamPermissionKey } from '@/types/eventTeam';

export interface AccessibleEvent {
  id: string;
  title: string;
  slug?: string;
  eventCode?: string;
  description?: string;
  eventStatus?: string;
  startDate?: string;
  endDate?: string;
  venue?: { name?: string };
  categoryIds?: string[];
  permissions?: EventTeamPermissionKey[];
}

const parseAccessibleEventResponse = (payload: unknown): AccessibleEvent[] => {
  if (Array.isArray(payload)) {
    return payload as AccessibleEvent[];
  }

  if (typeof payload === 'object' && payload !== null) {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record.data)) {
      return record.data as AccessibleEvent[];
    }
    if (Array.isArray(record.events)) {
      return record.events as AccessibleEvent[];
    }
  }

  return [];
};

export const useAccessibleEvents = () => {
  const [events, setEvents] = useState<AccessibleEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccessibleEvents = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.get('/events/accessible');
      const payload = response.data ?? response;
      setEvents(parseAccessibleEventResponse(payload));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load accessible events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccessibleEvents();
  }, [fetchAccessibleEvents]);

  return {
    events,
    loading,
    error,
    refetch: fetchAccessibleEvents,
  };
};
