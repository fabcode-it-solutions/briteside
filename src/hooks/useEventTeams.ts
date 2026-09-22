'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import {
  CreateEventTeamInput,
  CreateEventTeamMemberInput,
  EventTeam,
  EventTeamMember,
  EventTeamRole,
  EventTeamPermissionKey,
} from '@/types/eventTeam';

const normalizeResponse = <T>(response: unknown): T => {
  // Some endpoints return { data: ... } while others return the payload directly.
  if (typeof response === 'object' && response !== null && 'data' in response) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (response as any).data as T;
  }
  return response as T;
};

const normalizeListPayload = <T>(payload: unknown, key: string): T[] => {
  if (Array.isArray(payload)) {
    return payload as T[];
  }

  if (typeof payload === 'object' && payload !== null) {
    const value = (payload as Record<string, unknown>)[key];
    if (Array.isArray(value)) {
      return value as T[];
    }
  }

  return [];
};

export const useEventTeams = (eventId: string | null) => {
  const [teams, setTeams] = useState<EventTeam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [roles, setRoles] = useState<EventTeamRole[]>([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [rolesError, setRolesError] = useState<string | null>(null);

  const fetchTeams = useCallback(async () => {
    if (!eventId) {
      setTeams([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.get(`/events/${eventId}/teams`);
      const payload = normalizeResponse<{ teams?: EventTeam[] } | EventTeam[]>(response);
      setTeams(normalizeListPayload<EventTeam>(payload, 'teams'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load event teams');
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  const fetchRoles = useCallback(async () => {
    if (!eventId) {
      setRoles([]);
      setRolesLoading(false);
      return;
    }

    setRolesLoading(true);
    setRolesError(null);

    try {
      const response = await apiClient.get(`/events/${eventId}/teams/roles`);
      const payload = normalizeResponse<{ roles?: EventTeamRole[] } | EventTeamRole[]>(response);
      setRoles(normalizeListPayload<EventTeamRole>(payload, 'roles'));
    } catch (err) {
      setRolesError(err instanceof Error ? err.message : 'Failed to load team roles');
    } finally {
      setRolesLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const createTeam = useCallback(
    async (data: CreateEventTeamInput) => {
      if (!eventId) {
        throw new Error('Event ID is required');
      }

      const response = await apiClient.post(`/events/${eventId}/teams`, data);
      return normalizeResponse<EventTeam>(response);
    },
    [eventId]
  );

  const addTeamMember = useCallback(
    async (teamId: string, data: CreateEventTeamMemberInput) => {
      if (!eventId) {
        throw new Error('Event ID is required');
      }

      const payload: Record<string, unknown> = {
        password: data.password,
        permissions: data.permissions ?? [],
      };

      if (typeof data.isActive === 'boolean') {
        payload.isActive = data.isActive;
      }

      // Preferred universal role flow.
      if (data.roleId) {
        payload.roleId = data.roleId;
      }

      // Transitional legacy compatibility.
      if (data.role) {
        payload.role = data.role;
      }
      if (data.firstName) {
        payload.firstName = data.firstName;
      }
      if (data.lastName) {
        payload.lastName = data.lastName;
      }
      if (data.email) {
        payload.email = data.email;
      }

      if (data.userId) {
        payload.userId = data.userId;
      }
      if (data.memberCode) {
        payload.memberCode = data.memberCode;
      }

      const response = await apiClient.post(`/events/${eventId}/teams/${teamId}/members`, payload);
      return normalizeResponse<EventTeamMember>(response);
    },
    [eventId]
  );

  const updateMemberPermissions = useCallback(
    async (teamId: string, memberId: string, permissions: EventTeamPermissionKey[]) => {
      if (!eventId) {
        throw new Error('Event ID is required');
      }

      const response = await apiClient.patch(
        `/events/${eventId}/teams/${teamId}/members/${memberId}`,
        { permissions }
      );

      return normalizeResponse<EventTeamMember>(response);
    },
    [eventId]
  );

  const deleteTeamMember = useCallback(
    async (teamId: string, memberId: string) => {
      if (!eventId) {
        throw new Error('Event ID is required');
      }

      await apiClient.delete(`/events/${eventId}/teams/${teamId}/members/${memberId}`);
      return true;
    },
    [eventId]
  );

  return {
    teams,
    roles,
    loading,
    rolesLoading,
    error,
    rolesError,
    refetch: fetchTeams,
    refetchRoles: fetchRoles,
    createTeam,
    addTeamMember,
    updateMemberPermissions,
    deleteTeamMember,
  };
};
