'use client';

import { useCallback, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';

export interface WallComment {
  id: string;
  wallPostId: string;
  userId: string;
  parentId: string | null;
  content: string;
  likesCount: number;
  repliesCount: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    image?: string;
  };
  replies?: WallComment[];
}

export const useWallEngagement = () => {
  const toast = useToast();
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());

  const setLoading = (id: string, val: boolean) =>
    setLoadingIds(prev => {
      const next = new Set(prev);
      val ? next.add(id) : next.delete(id);
      return next;
    });

  // ── Like ────────────────────────────────────────────────────────────────
  const toggleLike = useCallback(async (wallPostId: string): Promise<{ liked: boolean }> => {
    const res = await apiClient.post(`/social/wall/${wallPostId}/like`);
    return res.data;
  }, []);

  // ── Save ────────────────────────────────────────────────────────────────
  const toggleSave = useCallback(async (wallPostId: string): Promise<{ saved: boolean }> => {
    const res = await apiClient.post(`/social/wall/${wallPostId}/save`);
    return res.data;
  }, []);

  // ── Share ───────────────────────────────────────────────────────────────
  const shareWallPost = useCallback(async (wallPostId: string): Promise<void> => {
    await apiClient.post(`/social/wall/${wallPostId}/share`);
  }, []);

  // ── Comments ────────────────────────────────────────────────────────────
  const getComments = useCallback(
    async (wallPostId: string, page = 1, limit = 20): Promise<WallComment[]> => {
      const res = await apiClient.get(`/social/wall/${wallPostId}/comments`, {
        page: String(page),
        limit: String(limit),
      });
      return res.data.comments;
    },
    []
  );

  const addComment = useCallback(
    async (wallPostId: string, content: string, parentId?: string): Promise<WallComment> => {
      const res = await apiClient.post(`/social/wall/${wallPostId}/comments`, {
        content,
        parentId: parentId ?? null,
      });
      return res.data.comment;
    },
    []
  );

  const deleteComment = useCallback(async (commentId: string): Promise<void> => {
    await apiClient.delete(`/social/wall/comments/${commentId}`);
  }, []);

  const toggleCommentLike = useCallback(async (commentId: string): Promise<{ liked: boolean }> => {
    const res = await apiClient.post(`/social/wall/comments/${commentId}/like`);
    return res.data;
  }, []);

  return {
    loadingIds,
    toggleLike,
    toggleSave,
    shareWallPost,
    getComments,
    addComment,
    deleteComment,
    toggleCommentLike,
  };
};
