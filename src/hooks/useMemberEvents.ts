'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { EventTeamPermissionKey, EventTeamRole } from '@/types/eventTeam';

export interface MemberEventRecord {
  member: {
    id: string;
    teamId: string;
    roleId: string;
    userId: string;
    memberCode: string;
    permissions: EventTeamPermissionKey[];
    isActive: boolean;
    lastAuthenticatedAt?: string | null;
    createdAt: string;
    updatedAt: string;
    role: EventTeamRole;
    team: {
      id: string;
      eventId: string;
      name: string;
      description?: string;
      createdBy?: string | null;
      isActive: boolean;
      createdAt: string;
      updatedAt: string;
      event: {
        id: string;
        eventCode?: string;
        title: string;
        slug?: string;
        description?: string;
        eventStatus?: string;
        startDate?: string;
        endDate?: string;
        venue?: { name?: string };
      };
    };
  };
  team: {
    id: string;
    eventId: string;
    name: string;
    description?: string;
    createdBy?: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    event: {
      id: string;
      eventCode?: string;
      title: string;
      slug?: string;
      description?: string;
      eventStatus?: string;
      startDate?: string;
      endDate?: string;
      venue?: { name?: string };
    };
  };
  role: EventTeamRole;
  event: {
    id: string;
    eventCode?: string;
    title: string;
    slug?: string;
    description?: string;
    eventStatus?: string;
    startDate?: string;
    endDate?: string;
    venue?: { name?: string };
  };
}

const parseMemberEventsResponse = (payload: unknown): MemberEventRecord[] => {
  if (Array.isArray(payload)) {
    return payload as MemberEventRecord[];
  }

  if (typeof payload === 'object' && payload !== null) {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record.data)) {
      return record.data as MemberEventRecord[];
    }
  }

  return [];
};

export const useMemberEvents = () => {
  const [records, setRecords] = useState<MemberEventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMemberEvents = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.get('/events/member-events');
      const payload = response.data ?? response;
      setRecords(parseMemberEventsResponse(payload));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load member events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMemberEvents();
  }, [fetchMemberEvents]);

  return {
    records,
    loading,
    error,
    refetch: fetchMemberEvents,
  };
};
