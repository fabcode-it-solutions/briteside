'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Comment } from '@/types/social';
import { useSocialApi } from '@/hooks/useSocialApi';

type UseStoryCommentsReturn = {
  comments: Comment[];
  loading: boolean;
  hasMore: boolean;
  adding: boolean;
  fetchMore: () => Promise<void>;
  add: (content: string, parentId?: string) => Promise<void>;
  like: (commentId: string) => Promise<void>;
  unlike: (commentId: string) => Promise<void>;
  reset: () => void;
  refetch: () => Promise<void>;
};

const fetchPromises = new Map<string, Promise<void>>();

export function useStoryComments(storyId: string, pageSize = 20): UseStoryCommentsReturn {
  const { getStoryComments, addStoryComment, toggleLikeStoryComment } = useSocialApi();

  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const pageRef = useRef(1);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchPage(1, true).catch(() => {});
    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyId]);

  const fetchPage = useCallback(
    async (page: number, reset = false) => {
      if (!storyId) return;
      const key = `story-${storyId}-${page}`;
      if (fetchPromises.has(key)) return fetchPromises.get(key);

      setLoading(true);
      const p = (async () => {
        try {
          const res = await getStoryComments(storyId, page, pageSize);
          if (!mountedRef.current) return;

          // Flatten replies to top-level (same as useComments)
          const flattened: Comment[] = [];
          const list: Comment[] = res.comments ?? res ?? [];
          for (const c of list) {
            flattened.push(c);
            if (Array.isArray(c.replies) && c.replies.length > 0) {
              flattened.push(...c.replies);
            }
          }

          setComments(prev => (reset ? flattened : [...prev, ...flattened]));
          setHasMore(res.hasMore ?? res.pagination?.hasMore ?? false);
          pageRef.current = page;
        } catch (err) {
          console.error('Failed to load story comments:', err);
        } finally {
          if (mountedRef.current) setLoading(false);
          fetchPromises.delete(key);
        }
      })();

      fetchPromises.set(key, p);
      return p;
    },
    [getStoryComments, pageSize, storyId]
  );

  const fetchMore = useCallback(async () => {
    if (!hasMore || loading) return;
    await fetchPage(pageRef.current + 1);
  }, [fetchPage, hasMore, loading]);

  const add = useCallback(
    async (content: string, parentId?: string) => {
      if (!content.trim()) return;
      setAdding(true);

      const tempId = `temp-${Date.now()}`;
      const tempComment: Comment = {
        id: tempId,
        content,
        createdAt: new Date().toISOString(),
        likesCount: 0,
        repliesCount: 0,
        isLiked: false,
        user: { id: 'me', firstName: 'You', lastName: '', username: 'you' },
      } as Comment;

      setComments(prev => [tempComment, ...prev]);

      try {
        const created = await addStoryComment(storyId, content, parentId);
        if (!mountedRef.current) return;
        setComments(prev => prev.map(c => (c.id === tempId ? created : c)));
      } catch (err) {
        console.error('Failed to add story comment:', err);
        setComments(prev => prev.filter(c => c.id !== tempId));
        throw err;
      } finally {
        if (mountedRef.current) setAdding(false);
      }
    },
    [addStoryComment, storyId]
  );

  const like = useCallback(
    async (commentId: string) => {
      const comment = comments.find(c => c.id === commentId);
      if (!comment) return;
      // Optimistic update
      setComments(prev =>
        prev.map(c =>
          c.id === commentId ? { ...c, isLiked: true, likesCount: c.likesCount + 1 } : c
        )
      );
      try {
        await toggleLikeStoryComment(commentId);
      } catch (err) {
        console.error('Failed to like story comment:', err);
        setComments(prev => prev.map(c => (c.id === commentId ? comment : c)));
      }
    },
    [comments, toggleLikeStoryComment]
  );

  const unlike = useCallback(
    async (commentId: string) => {
      const comment = comments.find(c => c.id === commentId);
      if (!comment) return;
      // Optimistic update
      setComments(prev =>
        prev.map(c =>
          c.id === commentId
            ? { ...c, isLiked: false, likesCount: Math.max(0, c.likesCount - 1) }
            : c
        )
      );
      try {
        await toggleLikeStoryComment(commentId);
      } catch (err) {
        console.error('Failed to unlike story comment:', err);
        setComments(prev => prev.map(c => (c.id === commentId ? comment : c)));
      }
    },
    [comments, toggleLikeStoryComment]
  );

  const reset = useCallback(() => {
    setComments([]);
    setHasMore(true);
    pageRef.current = 1;
  }, []);

  const refetch = useCallback(async () => {
    reset();
    await fetchPage(1, true);
  }, [fetchPage, reset]);

  return { comments, loading, hasMore, adding, fetchMore, add, like, unlike, reset, refetch };
}
