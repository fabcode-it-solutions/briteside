/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useRef } from 'react';
import { apiClient } from '@/lib/api-client';

export interface FollowState {
  following: boolean;
  requested: boolean;
}

export function useFollowToggle(initialStates: Record<string, FollowState> = {}) {
  const [followStates, setFollowStates] = useState<Record<string, FollowState>>(initialStates);
  const [loadingIds, setLoadingIds] = useState<Record<string, boolean>>({});
  const locallyUpdatedIds = useRef<Set<string>>(new Set());

  const toggleFollow = useCallback(
    async (userId: string): Promise<FollowState | null> => {
      if (loadingIds[userId]) return null;
      setLoadingIds(s => ({ ...s, [userId]: true }));
      try {
        const result = await apiClient.post(`/social/follow/${userId}`);
        const raw = result?.data?.data ?? result?.data ?? {};
        const data: FollowState = {
          following: raw?.following ?? false,
          requested: raw?.requested ?? false,
        };
        locallyUpdatedIds.current.add(userId);
        setFollowStates(prev => ({ ...prev, [userId]: data }));
        return data;
      } catch (err) {
        console.error('Failed to toggle follow:', err);
        return null;
      } finally {
        setLoadingIds(s => ({ ...s, [userId]: false }));
      }
    },
    [loadingIds]
  );

  const seedStates = useCallback(
    (users: Array<{ id: string; isFollowing?: boolean; isRequested?: boolean }>) => {
      setFollowStates(prev => {
        const next = { ...prev };
        users.forEach(u => {
          if (!u.id) return;
          // Never overwrite a state the user already interacted with
          if (locallyUpdatedIds.current.has(u.id)) return;
          next[u.id] = {
            following: u.isFollowing ?? false,
            requested: u.isRequested ?? false,
          };
        });
        return next;
      });
    },
    []
  );

  const overrideState = useCallback((userId: string, state: FollowState) => {
    locallyUpdatedIds.current.delete(userId);
    setFollowStates(s => ({ ...s, [userId]: state }));
  }, []);

  const getState = useCallback(
    (userId: string, fallback?: { isFollowing?: boolean; isRequested?: boolean }): FollowState => {
      return (
        followStates[userId] ?? {
          following: fallback?.isFollowing ?? false,
          requested: (fallback as any)?.isRequested ?? false,
        }
      );
    },
    [followStates]
  );

  return { followStates, loadingIds, toggleFollow, seedStates, overrideState, getState };
}
