'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api-client';

export interface OrganizerOverview {
  totalRevenue: number;
  ticketRevenue: number;
  merchandiseRevenue: number;
  ticketsSold: number;
  upcomingEvents: number;
  averageRating: number;
  totalReviews: number;
  recentEvents: Array<{
    id: string;
    title: string;
    startDate: string;
    eventStatus: string;
    category?: { name: string };
  }>;
}

export interface EventAnalytics {
  event: {
    id: string;
    title: string;
    startDate: string;
    endDate: string;
    eventStatus: string;
    category?: { name: string };
    venue?: { name: string };
  };
  sales: SalesAnalytics;
  audience: AudienceAnalytics;
  ticketPerformance: TicketPerformance[];
  engagement: EngagementAnalytics;
}

export interface SalesAnalytics {
  totalRevenue: number;
  ticketRevenue: number;
  merchandiseRevenue: number;
  ticketsSold: number;
  merchandiseSold: number;
  salesTrend: Array<{
    date: string;
    revenue: number;
    tickets: number;
  }>;
}

export interface AudienceAnalytics {
  totalAttendees: number;
  averageTicketsPerUser: number;
  purchaseTimingDistribution: Array<{
    hour: number;
    purchases: number;
  }>;
  geographicDistribution: Array<{
    region: string;
    attendees: number;
  }>;
}

export interface TicketPerformance {
  ticketId: string;
  ticketName: string;
  price: string;
  quantityAvailable: number;
  quantitySold: number;
  revenue: number;
  sellThroughRate: number;
  remainingTickets: number;
}

export interface EngagementAnalytics {
  totalReviews: number;
  averageRating: number;
  ratingBreakdown: {
    venue: number;
    organization: number;
    value: number;
  };
  ratingDistribution: Array<{
    rating: number;
    count: number;
  }>;
  totalViews: number;
  uniqueVisitors: number;
  likeCount: number;
  engagementRate: number;
}

export interface EventWithAnalytics {
  id: string;
  title: string;
  slug?: string;
  startDate: string;
  endDate: string;
  eventStatus: string;
  isFree: boolean;
  category?: { name: string };
  venue?: { name: string };
  analytics: {
    totalRevenue: number;
    ticketsSold: number;
  };
}

export interface AnalyticsFilters {
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const useOrganizerOverview = (filters?: AnalyticsFilters) => {
  const [data, setData] = useState<OrganizerOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom);
      if (filters?.dateTo) params.append('dateTo', filters.dateTo);

      const response = await apiClient.get(`/analytics/overview?${params}`);
      setData(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch overview');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, [filters?.dateFrom, filters?.dateTo]);

  return { data, loading, error, refetch: fetchOverview };
};

export const useEventAnalytics = (eventId: string, filters?: AnalyticsFilters) => {
  const [data, setData] = useState<EventAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom);
      if (filters?.dateTo) params.append('dateTo', filters.dateTo);

      const response = await apiClient.get(`/analytics/events/${eventId}?${params}`);
      setData(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (eventId) {
      fetchAnalytics();
    }
  }, [eventId, filters?.dateFrom, filters?.dateTo]);

  return { data, loading, error, refetch: fetchAnalytics };
};

export const useOrganizerEvents = (filters?: AnalyticsFilters) => {
  const [data, setData] = useState<{
    events: EventWithAnalytics[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.search) params.append('search', filters.search);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom);
      if (filters?.dateTo) params.append('dateTo', filters.dateTo);
      if (filters?.sortBy) params.append('sortBy', filters.sortBy);
      if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder);

      const response = await apiClient.get(`/analytics/events?${params}`);
      setData(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [
    filters?.page,
    filters?.limit,
    filters?.search,
    filters?.status,
    filters?.dateFrom,
    filters?.dateTo,
    filters?.sortBy,
    filters?.sortOrder,
  ]);

  return { data, loading, error, refetch: fetchEvents };
};
