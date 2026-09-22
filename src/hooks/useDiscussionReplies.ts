'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';

export interface Reply {
  id: string;
  content: string;
  createdAt: string;
  updatedAt?: string;
  likesCount: number;
  repliesCount: number;
  isLiked: boolean;
  parentReplyId?: string | null;
  user: {
    id: string;
    name: string;
    username?: string;
    profileImage?: string;
    hasStory?: boolean;
  };
  mentions?: Array<{
    userId: string;
    username: string;
    name: string;
  }>;
}

interface PostReplyParams {
  content: string;
  parentReplyId?: string | null;
  mentionedUserIds?: string[];
}

export function useDiscussionReplies(discussionId?: string) {
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(false);
  const [posting, setPosting] = useState(false);
  const toast = useToast();

  // Helper to extract backend message
  const getErrorMessage = (err: unknown, fallback: string): string => {
    if (err && typeof err === 'object' && 'response' in err) {
      const res = (err as { response?: { data?: { message?: string } } }).response;
      return res?.data?.message || fallback;
    }
    return fallback;
  };

  const getSuccessMessage = (res: unknown, fallback: string): string => {
    if (res && typeof res === 'object' && 'data' in res) {
      const data = (res as { data?: { message?: string } }).data;
      return data?.message || fallback;
    }
    return fallback;
  };

  const fetchReplies = useCallback(async () => {
    if (!discussionId) return;
    setLoading(true);
    try {
      const res = await apiClient.get(`/groups/discussion/${discussionId}/replies`);
      const data = res?.data?.replies?.replies || res?.data?.replies || res?.data?.data || [];
      setReplies(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load replies', err);
      toast.error(getErrorMessage(err, 'Failed to load replies.'));
      setReplies([]);
    } finally {
      setLoading(false);
    }
  }, [discussionId, toast]);

  /* ---------------- Actions ---------------- */
  const postReply = async (contentOrParams: string | PostReplyParams) => {
    if (!discussionId) return;

    const params: PostReplyParams =
      typeof contentOrParams === 'string' ? { content: contentOrParams } : contentOrParams;

    if (!params.content.trim()) return;

    setPosting(true);
    try {
      const payload = {
        content: params.content,
        parentReplyId: params.parentReplyId || null,
        mentionedUserIds: Array.isArray(params.mentionedUserIds) ? params.mentionedUserIds : [],
      };

      const res = await apiClient.post(`/groups/discussion/${discussionId}/replies`, payload);
      toast.success(getSuccessMessage(res, 'Reply created successfully.'));
      await fetchReplies();
    } catch (err) {
      console.error('Failed to post reply', err);
      toast.error(getErrorMessage(err, 'Failed to post reply.'));
      await fetchReplies();
    } finally {
      setPosting(false);
    }
  };

  const updateReply = async (replyId: string, content: string) => {
    if (!content.trim()) return;
    try {
      const res = await apiClient.put(`/groups/discussion/replies/${replyId}`, { content });
      const updatedReply = res?.data?.data?.reply;

      if (updatedReply) {
        setReplies(prev =>
          prev.map(reply => (reply.id === replyId ? { ...reply, ...updatedReply } : reply))
        );
      } else {
        fetchReplies();
      }
      toast.success(getSuccessMessage(res, 'Reply updated successfully.'));
    } catch (err) {
      console.error('Failed to update reply', err);
      toast.error(getErrorMessage(err, 'Failed to update reply.'));
      fetchReplies();
    }
  };

  const deleteReply = async (replyId: string) => {
    try {
      const res = await apiClient.delete(`/groups/discussion/replies/${replyId}`);
      setReplies(prev => prev.filter(reply => reply.id !== replyId));
      toast.success(getSuccessMessage(res, 'Reply deleted successfully.'));
    } catch (err) {
      console.error('Failed to delete reply', err);
      toast.error(getErrorMessage(err, 'Failed to delete reply.'));
      fetchReplies();
    }
  };

  const toggleLike = async (replyId: string) => {
    // Optimistic update
    setReplies(prev =>
      prev.map(reply =>
        reply.id === replyId
          ? {
              ...reply,
              isLiked: !reply.isLiked,
              likesCount: reply.isLiked ? Math.max(0, reply.likesCount - 1) : reply.likesCount + 1,
            }
          : reply
      )
    );

    try {
      await apiClient.post(`/groups/discussion/replies/${replyId}/likes`);
    } catch (err) {
      console.error('Failed to toggle like', err);
      toast.error(getErrorMessage(err, 'Failed to update like.'));

      // Rollback on failure
      setReplies(prev =>
        prev.map(reply =>
          reply.id === replyId
            ? {
                ...reply,
                isLiked: !reply.isLiked,
                likesCount: reply.isLiked
                  ? Math.max(0, reply.likesCount - 1)
                  : reply.likesCount + 1,
              }
            : reply
        )
      );
    }
  };

  useEffect(() => {
    fetchReplies();
  }, [fetchReplies]);
  return {
    replies,
    loading,
    posting,
    fetchReplies,
    postReply,
    updateReply,
    deleteReply,
    toggleLike,
  };
}
