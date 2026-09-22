'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';

export interface Discussion {
  id: string;
  title: string;
  description: string;
  mediaUrl?: string;
  createdAt: string;
  likeCount: string;
  replyCount: string;
  isLiked: boolean;
  isSubscribed?: boolean;
  user: {
    id: string;
    name: string;
    username?: string;
    image?: string | null;
    profileImage?: string | null;
    hasStory?: boolean;
  };
  groupName?: string;
}

export function useDiscussion(discussionId?: string) {
  const [discussion, setDiscussion] = useState<Discussion | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDiscussion = useCallback(async () => {
    if (!discussionId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get(`/groups/discussion/${discussionId}`);
      const data = res?.data?.discussion || res?.data?.data || null;
      setDiscussion(data);
    } catch (err) {
      console.error('Failed to load discussion', err);
      setError('Failed to load discussion');
      setDiscussion(null);
    } finally {
      setLoading(false);
    }
  }, [discussionId]);

  useEffect(() => {
    fetchDiscussion();
  }, [fetchDiscussion]);

  const toggleLike = async () => {
    if (!discussionId || !discussion) return;

    const previousState = { ...discussion };
    const currentLikes = parseInt(discussion.likeCount) || 0;
    const isCurrentlyLiked = discussion.isLiked || false;

    setDiscussion({
      ...discussion,
      likeCount: String(isCurrentlyLiked ? currentLikes - 1 : currentLikes + 1),
      isLiked: !isCurrentlyLiked,
    });

    try {
      await apiClient.post(`/groups/discussion/${discussionId}/likes`);
    } catch (err) {
      console.error('Failed to toggle like', err);
      setDiscussion(previousState);
    }
  };

  const toggleSubscribe = async () => {
    if (!discussionId || !discussion) return;

    const previousState = { ...discussion };
    const isCurrentlySubscribed = discussion.isSubscribed || false;

    setDiscussion({
      ...discussion,
      isSubscribed: !isCurrentlySubscribed,
    });

    try {
      if (isCurrentlySubscribed) {
        await apiClient.delete(`/groups/discussion/${discussionId}/subscribe`);
      } else {
        await apiClient.post(`/groups/discussion/${discussionId}/subscribe`);
      }
    } catch (err) {
      console.error('Failed to toggle subscription', err);
      setDiscussion(previousState);
    }
  };

  // ← delta only, no discussionId needed (already scoped to this discussion)
  const updateReplyCount = useCallback((delta: number) => {
    setDiscussion(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        replyCount: String(Math.max(0, (Number(prev.replyCount) || 0) + delta)),
      };
    });
  }, []);

  const refetch = useCallback(() => {
    fetchDiscussion();
  }, [fetchDiscussion]);

  return {
    discussion,
    loading,
    error,
    toggleLike,
    toggleSubscribe,
    updateReplyCount,
    refetch,
  };
}
