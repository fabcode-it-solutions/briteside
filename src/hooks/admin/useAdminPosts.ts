'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AdminApi } from '@/services/admin-api';
import { normalizePagination } from '@/utils/admin-pagination';
import type { AdminPost, AdminPostParams } from '@/types/admin';

interface UseAdminPostsReturn {
  posts: AdminPost[];
  hasMore: boolean;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  fetchPosts: (params?: AdminPostParams) => Promise<void>;
  loadMore: () => void;
  deletePost: (postId: string, reason?: string) => Promise<boolean>;
  deleteComment: (commentId: string, reason?: string) => Promise<boolean>;
}

export function useAdminPosts(initialParams: AdminPostParams = {}): UseAdminPostsReturn {
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState<AdminPostParams>(initialParams);
  const currentPage = useRef(1);

  const fetchPosts = useCallback(
    async (newParams?: AdminPostParams) => {
      try {
        setLoading(true);
        setError(null);
        const queryParams = newParams ?? params;
        if (newParams) setParams(newParams);
        const page = queryParams.page ?? 1;
        const response = await AdminApi.getPosts(queryParams);
        const newPosts = response.data.posts;
        const pag = normalizePagination(response.data.pagination);
        currentPage.current = page;
        if (page === 1) {
          setPosts(newPosts);
        } else {
          setPosts(prev => [...prev, ...newPosts]);
        }
        setHasMore(pag ? pag.page < pag.totalPages : false);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load posts';
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [params]
  );

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      const nextPage = currentPage.current + 1;
      fetchPosts({ ...params, page: nextPage });
    }
  }, [loading, hasMore, params, fetchPosts]);

  const refetch = useCallback(() => {
    currentPage.current = 1;
    fetchPosts({ ...params, page: 1 });
  }, [params, fetchPosts]);

  useEffect(() => {
    fetchPosts();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const deletePost = useCallback(
    async (postId: string, reason?: string): Promise<boolean> => {
      try {
        await AdminApi.deletePost(postId, reason ? { reason } : undefined);
        await refetch();
        return true;
      } catch {
        return false;
      }
    },
    [refetch]
  );

  const deleteComment = useCallback(
    async (commentId: string, reason?: string): Promise<boolean> => {
      try {
        await AdminApi.deleteComment(commentId, reason ? { reason } : undefined);
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  return {
    posts,
    hasMore,
    loading,
    error,
    refetch,
    fetchPosts,
    loadMore,
    deletePost,
    deleteComment,
  };
}

export function useAdminPostDetail(postId: string): {
  post: AdminPost | null;
  loading: boolean;
  error: string | null;
} {
  const [post, setPost] = useState<AdminPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!postId) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    AdminApi.getPost(postId)
      .then(res => {
        if (!cancelled) {
          const raw = res?.data?.post ?? res?.data ?? res;
          setPost({
            id: raw.id,
            userId: raw.userId ?? raw.user?.id,
            caption: raw.caption ?? '',
            mediaUrls: raw.mediaUrls ?? [],
            mediaTypes: raw.mediaTypes ?? [],
            likesCount: raw.likesCount ?? 0,
            commentsCount: raw.commentsCount ?? 0,
            sharesCount: raw.sharesCount ?? 0,
            viewsCount: raw.viewsCount ?? 0,
            visibility: raw.visibility ?? 'public',
            location: raw.location ?? null,
            tags: raw.tags ?? [],
            createdAt: raw.createdAt,
            updatedAt: raw.updatedAt,
            authorName: raw.user
              ? `${raw.user.firstName} ${raw.user.lastName}`.trim()
              : (raw.authorName ?? ''),
            authorUsername: raw.user?.username ?? raw.authorUsername ?? '',
          });
        }
      })
      .catch(err => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load post');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [postId]);

  return { post, loading, error };
}
