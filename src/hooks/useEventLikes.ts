import { useState, useCallback, useEffect } from 'react';
import { apiClient } from '@/lib/api-client';
import { useUserStore } from '@/stores/userStore';
import { useEventInteractionStore } from '@/stores/eventInteractionStore';

interface UseEventLikesReturn {
  isLiked: boolean;
  likeCount: number;
  loading: boolean;
  toggleLike: () => Promise<void>;
}

export const useEventLikes = (
  eventId: string,
  initialLiked: boolean = false,
  initialCount: number = 0
): UseEventLikesReturn => {
  const { likes, setLikeStatus, toggleLikeOptimistic, revertLikeOptimistic } =
    useEventInteractionStore();
  const [loading, setLoading] = useState(false);
  const { user } = useUserStore();

  const storedState = likes[eventId];
  const isLiked = storedState ? storedState.isLiked : initialLiked;
  const likeCount = storedState ? storedState.likeCount : initialCount;

  // Initialize store with initial props if not present
  useEffect(() => {
    if (likes[eventId] === undefined) {
      setLikeStatus(eventId, initialLiked, initialCount);
    }
  }, [eventId, initialLiked, initialCount, setLikeStatus, likes]);

  const fetchLikeStatus = useCallback(async () => {
    if (!user?.id || !eventId) return;
    if (likes[eventId] !== undefined) return;
    try {
      const response = await apiClient.get(`/events/${eventId}/like-status`);
      if (response.success) {
        setLikeStatus(eventId, response.data.isLiked, response.data.likeCount);
      }
    } catch (error) {
      console.error('Failed to fetch like status:', error);
    }
  }, [user?.id, eventId, likes, setLikeStatus]);

  useEffect(() => {
    fetchLikeStatus();
  }, [fetchLikeStatus]);

  const toggleLike = useCallback(async () => {
    if (loading || !user) return;

    // Ensure store is initialized before toggling
    if (likes[eventId] === undefined) {
      setLikeStatus(eventId, isLiked, likeCount);
    }

    // Optimistic update
    toggleLikeOptimistic(eventId);

    try {
      setLoading(true);

      const response = await apiClient.post(`/events/${eventId}/like`);

      if (response.success) {
        setLikeStatus(eventId, response.data.isLiked, response.data.likeCount);
      }
    } catch (error) {
      console.error('Failed to toggle like:', error);
      // Revert optimistic update on error
      revertLikeOptimistic(eventId);
    } finally {
      setLoading(false);
    }
  }, [
    eventId,
    loading,
    user,
    likes,
    isLiked,
    likeCount,
    setLikeStatus,
    toggleLikeOptimistic,
    revertLikeOptimistic,
  ]);

  return {
    isLiked,
    likeCount,
    loading,
    toggleLike,
  };
};
