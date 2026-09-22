/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect, useCallback, useMemo } from 'react';
import { EventWithDetails, UseEventsFilters, UseEventsReturn } from '@/types/event';
import { apiClient } from '@/lib/api-client';
import { useAuth } from '@/contexts/AuthContext';

import { useToast } from '@/contexts/ToastContext';
interface TrendingEventsFilters {
  limit?: number;
  categoryId?: string;
  timeFilter?: string;
}

interface TrendingEventsReturn {
  events: EventWithDetails[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}
export const useEvents = (filters: UseEventsFilters = {}): UseEventsReturn => {
  const [events, setEvents] = useState<EventWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { success, error: showError } = useToast();

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = Object.entries(filters).reduce(
        (acc, [key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            acc[key] = String(value);
          }
          return acc;
        },
        {} as Record<string, string>
      );

      const data = await apiClient.get('/events', params);
      console.log(data, 'data in useEvents');
      setEvents(data.data.events);
      setPagination(data.data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return {
    events,
    loading,
    error,
    pagination,
    refetch: fetchEvents,
  };
};

interface DiscoverEventsFilters {
  search?: string;
  categoryId?: string;
  timeFilter?: string;
  location?: string;
  dateRange?: string;
  priceFilter?: string;
  eventMode?: string;
  eventType?: string;
  lat?: number;
  lng?: number;
  distance?: string;
  city?: string;
  state?: string;
  country?: string;
  userId?: string;
}

export const useDiscoverEvents = (filters: DiscoverEventsFilters = {}) => {
  const [events, setEvents] = useState<EventWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ page: 1, hasMore: true });
  const { user } = useAuth();

  // Memoize filters to prevent unnecessary re-renders
  const memoizedFilters = useMemo(() => {
    const cleanFilters = Object.entries(filters).reduce(
      (acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          acc[key] = value;
        }
        return acc;
      },
      {} as Record<string, string>
    );

    // Add userId only if user is authenticated
    if (user?.id) {
      cleanFilters.userId = user.id;
    }

    return cleanFilters;
  }, [
    filters.search,
    filters.categoryId,
    filters.timeFilter,
    filters.dateRange,
    filters.priceFilter,
    filters.eventMode,
    filters.eventType,
    filters.lat,
    filters.lng,
    filters.distance,
    filters.city,
    filters.state,
    filters.country,
    user?.id,
  ]);

  const fetchEvents = useCallback(
    async (page = 1, append = false) => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiClient.get('/events/discover', {
          ...memoizedFilters,
          page: page.toString(),
          limit: '12',
        });

        // Handle different response structures
        const responseData = response.data || response;
        const eventsData = responseData.data || responseData;
        const newEvents = eventsData.events || [];
        const paginationData = eventsData.pagination || { page: 1, pages: 1 };

        if (append) {
          setEvents(prev => [...prev, ...newEvents]);
        } else {
          setEvents(newEvents || []);
        }
        const pageSize = 12;
        setPagination({
          page: paginationData.page || 1,
          hasMore: newEvents.length === pageSize,
        });
      } catch (err) {
        console.error('Discover events fetch error:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch events');
        setEvents([]);
      } finally {
        setLoading(false);
      }
    },
    [memoizedFilters]
  );

  const loadMore = useCallback(() => {
    if (pagination.hasMore && !loading) {
      fetchEvents(pagination.page + 1, true);
    }
  }, [fetchEvents, pagination.hasMore, pagination.page, loading]);

  useEffect(() => {
    fetchEvents(1, false);
  }, [fetchEvents]);

  return {
    events,
    loading,
    error,
    pagination,
    loadMore,
    hasMore: pagination.hasMore,
    refetch: () => fetchEvents(1, false),
  };
};

interface MyEventsFilters {
  status?: string;
  organizerId?: string;
  signedUp?: boolean;
  liked?: boolean;
  eventStatus?: string;
  timeFilter?: string;
  page?: number;
  limit?: number;
}
export const useMyEvents = (filters: MyEventsFilters = {}) => {
  const [events, setEvents] = useState<EventWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ page: 1, hasMore: true });

  const memoizedFilters = useMemo(() => {
    const cleanFilters = Object.entries(filters).reduce(
      (acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          acc[key] = value;
        }
        return acc;
      },
      {} as Record<string, string>
    );
    return cleanFilters;
  }, [
    filters.status,
    filters.eventStatus,
    filters.timeFilter,
    filters.organizerId,
    filters.page,
    filters.signedUp,
    filters.liked,
    filters.limit,
  ]);

  const fetchEvents = useCallback(
    async (page = 1, append = false) => {
      try {
        setLoading(true);
        setError(null);

        console.log('Fetching events with filters:', memoizedFilters);

        const response = await apiClient.get('/events/my', {
          ...memoizedFilters,
          page: page.toString(),
          limit: memoizedFilters.limit || '12', // ✅ Use filter limit or default to 12
        });

        const responseData = response.data || response;
        const eventsData = responseData.data || responseData;
        const newEvents = eventsData.events || [];
        const paginationData = eventsData.pagination || { page: 1, pages: 1 };

        console.log('Received events:', newEvents.length);
        if (newEvents.length > 0) {
          console.log(
            'Sample event statuses:',
            newEvents.slice(0, 3).map((e: any) => ({
              title: e.title,
              eventStatus: e.eventStatus,
              startDate: e.startDate,
            }))
          );
        }

        if (append === true) {
          console.log('Appending', newEvents.length, 'events to existing', events.length);
          setEvents(prev => [...prev, ...newEvents]);
        } else {
          console.log('Replacing events with', newEvents.length, 'new events');
          setEvents(newEvents);
        }

        // ✅ Use the actual limit from filters for hasMore calculation
        const pageSize = parseInt(memoizedFilters.limit || '100', 10);
        setPagination({
          page: paginationData.page || 1,
          hasMore: newEvents.length === pageSize,
        });
      } catch (err) {
        console.error('My events fetch error:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch events');
        setEvents([]);
      } finally {
        setLoading(false);
      }
    },
    [memoizedFilters]
  );

  const loadMore = useCallback(() => {
    if (pagination.hasMore && !loading) {
      fetchEvents(pagination.page + 1, true);
    }
  }, [fetchEvents, pagination.hasMore, pagination.page, loading]);

  useEffect(() => {
    fetchEvents(1, false);
  }, [fetchEvents]);

  return {
    events,
    loading,
    error,
    pagination,
    loadMore,
    hasMore: pagination.hasMore,
    refetch: fetchEvents,
  };
};

export const useEvent = (eventId: string) => {
  const [event, setEvent] = useState<EventWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvent = useCallback(async () => {
    if (!eventId) return;

    try {
      setLoading(true);
      setError(null);

      const data = await apiClient.get(`/events/${eventId}`);
      console.log(data, 'data');
      setEvent(data.data.event);
    } catch (err: unknown) {
      console.error('Event fetch error:', err);
      const errorMessage =
        (
          err as {
            response?: { data?: { message?: string } };
            message?: string;
          }
        )?.response?.data?.message ||
        (err as Error)?.message ||
        'Event not found';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  return {
    event,
    loading,
    error,
    refetch: fetchEvent,
  };
};
export const useEventSlug = (eventSlug: string) => {
  const [event, setEvent] = useState<EventWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvent = useCallback(async () => {
    if (!eventSlug) return;

    try {
      setLoading(true);
      setError(null);

      const data = await apiClient.get(`/events/slug/${eventSlug}`);
      console.log(data, 'data');
      setEvent(data.data.event);
    } catch (err: unknown) {
      console.error('Event fetch error:', err);
      const errorMessage =
        (
          err as {
            response?: { data?: { message?: string } };
            message?: string;
          }
        )?.response?.data?.message ||
        (err as Error)?.message ||
        'Event not found';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [eventSlug]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  return {
    event,
    eventId: event?.id,
    loading,
    error,
    refetch: fetchEvent,
  };
};

export const useCreateEvent = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createEvent = useCallback(
    async (eventData: Record<string, unknown>, organizerId?: string) => {
      try {
        setLoading(true);
        setError(null);

        const payload = {
          ...eventData,
          organizerId,
        };

        const result = await apiClient.post('/events', payload);
        return result.data.event;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An error occurred';
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    createEvent,
    loading,
    error,
  };
};

export const useUpdateEvent = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateEvent = useCallback(async (eventId: string, eventData: Record<string, unknown>) => {
    try {
      setLoading(true);
      setError(null);

      const result = await apiClient.put(`/events/${eventId}`, eventData);
      console.log(result, 'result');
      return result.data.event;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    updateEvent,
    loading,
    error,
  };
};

export const useDeleteEvent = (onSuccess?: () => void) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { success, error: showError } = useToast();

  const deleteEvent = useCallback(
    async (eventId: string) => {
      try {
        setLoading(true);
        setError(null);
        const result = await apiClient.delete(`/events/${eventId}`);

        const successMessage = result?.data?.message || 'Event deleted successfully';
        success(successMessage);

        if (onSuccess) {
          onSuccess();
        }
        return result.data;
      } catch (err) {
        let errorMessage = 'Failed to delete event';
        if (err && typeof err === 'object') {
          const error = err as any;
          if (error.response) {
            const status = error.response.status;
            const data = error.response.data;

            if (status === 404) {
              errorMessage = 'Event not found or already deleted';
            } else if (status === 401 || status === 403) {
              errorMessage = 'You are not authorized to delete this event';
            } else if (data && typeof data === 'object' && 'message' in data) {
              errorMessage = data.message;
            } else if (typeof data === 'string') {
              errorMessage = data;
            }
          } else if (error.request) {
            errorMessage = 'Network error. Please check your connection.';
          } else if ('message' in error && typeof error.message === 'string') {
            errorMessage = error.message;
          }
        }

        setError(errorMessage);
        console.error('Delete error:', err);
        showError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [onSuccess, success, showError]
  );

  return {
    deleteEvent,
    loading,
    error,
  };
};

export const useTrendingEvents = (
  filters: TrendingEventsFilters = { limit: 10 }
): TrendingEventsReturn => {
  const [events, setEvents] = useState<EventWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const memoizedFilters = useMemo(() => {
    const cleanFilters = Object.entries(filters).reduce(
      (acc, [key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          acc[key] = value;
        }
        return acc;
      },
      {} as Record<string, string>
    );
    return cleanFilters;
  }, [filters.limit, filters.categoryId, filters.timeFilter]);

  const fetchTrendingEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchLimit = Math.max((filters.limit || 10) * 3, 30);
      const params = {
        categoryId: memoizedFilters.categoryId,
        timeFilter: memoizedFilters.timeFilter,
        limit: fetchLimit.toString(),
        page: '1',
      };

      const response = await apiClient.get('/events/discover', params);
      const responseData = response.data || response;
      const eventsData = responseData.data || responseData;
      const allEvents = eventsData.events || [];
      const sortedEvents = [...allEvents].sort((a, b) => {
        const aLikes = a.likeCount || 0;
        const bLikes = b.likeCount || 0;
        return bLikes - aLikes;
      });

      const limitedEvents = sortedEvents.slice(0, filters.limit || 10);

      setEvents(limitedEvents);
    } catch (err) {
      console.error('Trending events fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch trending events');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [memoizedFilters, filters.limit]);

  useEffect(() => {
    fetchTrendingEvents();
  }, [fetchTrendingEvents]);

  return {
    events,
    loading,
    error,
    refetch: fetchTrendingEvents,
  };
};
