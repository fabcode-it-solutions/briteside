'use client';

import { useState, useCallback } from 'react';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useToast } from '@/contexts/ToastContext';

/**
 * Hook to manage follow/unfollow for an organizer.
 *
 * @param socialUserId      - The user ID linked to the organizer (organizer.userId)
 * @param initialIsFollowing - Server-hydrated initial state
 */
export const useFollowOrganizer = (
  socialUserId: string | undefined | null,
  initialIsFollowing = false
) => {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [loading, setLoading] = useState(false);

  const { followUser, unfollowUser } = useSocialApi();
  const toast = useToast();

  const toggleFollow = useCallback(async () => {
    if (!socialUserId) {
      toast.error('Unable to follow: organizer user ID is missing');
      return;
    }
    if (loading) return;

    const prev = isFollowing;
    setIsFollowing(!prev); // optimistic update
    setLoading(true);

    try {
      if (prev) {
        await unfollowUser(socialUserId);
        toast.success('Unfollowed');
      } else {
        await followUser(socialUserId);
        toast.success('Following!');
      }
    } catch {
      setIsFollowing(prev); // revert on error
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [socialUserId, isFollowing, loading, followUser, unfollowUser, toast]);

  return { isFollowing, loading, toggleFollow };
};
