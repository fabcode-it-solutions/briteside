import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface WallPost {
  id: string;
  content: string;
  authorId: string;
  author?: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    image?: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  postId: string | null;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  repostsCount: number;
  viewsCount: number;
  isLiked?: boolean;
  isSaved?: boolean;
  isReposted?: boolean;
}

export interface StatusPost {
  id: string;
  caption: string;
  createdAt: string;
  expiresAt: string;
  likesCount?: string;
  commentsCount?: string;
  sharesCount?: string;
  repostsCount?: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    image?: string;
  };
}

export interface WallPagination {
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface UseWallApiReturn {
  wallPosts: WallPost[];
  statusPost: StatusPost | null;
  pagination: WallPagination | null;
  loading: boolean;
  posting: boolean;
  moderatingIds: Set<string>;
  error: string | null;
  likesCount?: string;
  commentsCount?: string;
  sharesCount?: string;
  repostsCount?: string;

  getWallPosts: (username: string, page?: number, limit?: number) => Promise<void>;
  postOnWall: (username: string, content: string) => Promise<WallPost>;
  moderateWallPost: (postId: string, status: 'approved' | 'rejected') => Promise<void>;
  deleteWallPost: (postId: string) => Promise<void>;
  clearError: () => void;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useWallApi = (): UseWallApiReturn => {
  const [wallPosts, setWallPosts] = useState<WallPost[]>([]);
  const [statusPost, setStatusPost] = useState<StatusPost | null>(null);
  const [pagination, setPagination] = useState<WallPagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [posting, setPosting] = useState(false);
  const [moderatingIds, setModeratingIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const toast = useToast();

  // ── GET ─────────────────────────────────────────────────────────────────────
  const getWallPosts = useCallback(
    async (username: string, page = 1, limit = 20) => {
      setLoading(true);
      setError(null);
      try {
        const response = await apiClient.get(
          `/social/profile/${username}/wall?page=${page}&limit=${limit}`
        );
        setWallPosts(prev =>
          page === 1 ? response.data.posts : [...prev, ...response.data.posts]
        );
        if (page === 1) setStatusPost(response.data.statusPost ?? null);
        setPagination(response.pagination ?? null);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to load wall posts';
        setError(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  // ── POST ────────────────────────────────────────────────────────────────────
  const postOnWall = useCallback(
    async (username: string, content: string): Promise<WallPost> => {
      setPosting(true);
      setError(null);
      try {
        const response = await apiClient.post(`/social/profile/${username}/wall`, { content });
        const newPost: WallPost = response.data.post;
        setWallPosts(prev => [newPost, ...prev]);

        if (newPost.status === 'approved') {
          toast.success('Your post is now visible on your wall.');
        } else {
          toast.success('Your post is pending approval.');
        }

        return newPost;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to post on wall';
        setError(msg);
        toast.error(msg);
        throw new Error(msg);
      } finally {
        setPosting(false);
      }
    },
    [toast]
  );

  // ── MODERATE (profile owner: approve / reject) ───────────────────────────────
  const moderateWallPost = useCallback(
    async (postId: string, status: 'approved' | 'rejected') => {
      setModeratingIds(prev => new Set(prev).add(postId));
      setError(null);
      try {
        const response = await apiClient.put(`/social/wall/${postId}/status`, { status });
        const updated: WallPost = response.data.post;

        if (status === 'rejected') {
          setWallPosts(prev => prev.filter(p => p.id !== postId));
          toast.success('Post has been removed from your wall.');
        } else {
          setWallPosts(prev => prev.map(p => (p.id === postId ? updated : p)));
          toast.success('Post is now visible on your wall.');
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to moderate wall post';
        setError(msg);
        toast.error(msg);
        throw new Error(msg);
      } finally {
        setModeratingIds(prev => {
          const next = new Set(prev);
          next.delete(postId);
          return next;
        });
      }
    },
    [toast]
  );

  // ── DELETE (author deletes their own pending post) ───────────────────────────
  const deleteWallPost = useCallback(
    async (postId: string) => {
      setModeratingIds(prev => new Set(prev).add(postId));
      setError(null);
      try {
        await apiClient.delete(`/social/wall/${postId}`);
        setWallPosts(prev => prev.filter(p => p.id !== postId));
        toast.success('Your post has been deleted.');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to delete wall post';
        setError(msg);
        toast.error(msg);
        throw new Error(msg);
      } finally {
        setModeratingIds(prev => {
          const next = new Set(prev);
          next.delete(postId);
          return next;
        });
      }
    },
    [toast]
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    wallPosts,
    statusPost,
    pagination,
    loading,
    posting,
    moderatingIds,
    error,
    getWallPosts,
    postOnWall,
    moderateWallPost,
    deleteWallPost,
    clearError,
  };
};
