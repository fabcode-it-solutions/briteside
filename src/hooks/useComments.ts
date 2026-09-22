'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Comment } from '@/types/social';
import { useSocialApi } from '@/hooks/useSocialApi';

type UseCommentsReturn = {
  comments: Comment[];
  loading: boolean;
  hasMore: boolean;
  adding: boolean;
  fetchMore: () => Promise<void>;
  add: (content: string, mentionedUserIds?: string[]) => Promise<void>;
  like: (commentId: string) => Promise<void>;
  unlike: (commentId: string) => Promise<void>;
  reset: () => void;
  refetch: () => Promise<void>;
};

// Simple in-memory cache / dedupe per postId
const fetchPromises = new Map<string, Promise<void>>();

export function useComments(postId: string, pageSize = 20): UseCommentsReturn {
  const { getComments, addComment, likeComment, unlikeComment } = useSocialApi();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [adding, setAdding] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const pageRef = useRef<number>(1);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchPage(1, true).catch(() => {});
    return () => {
      mountedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  const fetchPage = useCallback(
    async (page: number, reset = false) => {
      if (!postId) return;
      const key = `${postId}-${page}`;
      if (fetchPromises.has(key)) {
        return fetchPromises.get(key);
      }

      setLoading(true);
      const p = (async () => {
        try {
          const res = await getComments(postId, page, pageSize);
          if (!mountedRef.current) return;

          // Flatten nested replies so replies are shown as top-level comments in the feed
          const flattened: Comment[] = [];
          for (const c of res.comments) {
            flattened.push(c);
            if (Array.isArray(c.replies) && c.replies.length > 0) {
              // push replies as individual top-level comments (preserve order)
              flattened.push(...c.replies);
            }
          }

          setComments(prev => (reset ? flattened : [...prev, ...flattened]));
          setHasMore(res.hasMore);
          pageRef.current = page;
        } catch (err) {
          console.error('Failed to load comments:', err);
        } finally {
          if (mountedRef.current) setLoading(false);
          fetchPromises.delete(key);
        }
      })();

      fetchPromises.set(key, p);
      return p;
    },
    [getComments, pageSize, postId]
  );

  const fetchMore = useCallback(async () => {
    if (!hasMore || loading) return;
    await fetchPage(pageRef.current + 1);
  }, [fetchPage, hasMore, loading]);

  const add = useCallback(
    async (content: string, mentionedUserIds?: string[]) => {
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
        user: {
          id: 'me',
          firstName: 'You',
          lastName: '',
          username: 'you',
        },
      } as Comment;

      setComments(prev => [tempComment, ...prev]);

      try {
        const created = await addComment(postId, { content, mentionedUserIds });
        if (!mountedRef.current) return;
        setComments(prev => prev.map(c => (c.id === tempId ? created : c)));
      } catch (err) {
        console.error('Failed to add comment:', err);
        // remove temp
        setComments(prev => prev.filter(c => c.id !== tempId));
        throw err;
      } finally {
        if (mountedRef.current) setAdding(false);
      }
    },
    [addComment, postId]
  );

  const like = useCallback(
    async (commentId: string) => {
      const comment = comments.find(c => c.id === commentId);
      if (!comment) return;
      // optimistic
      setComments(prev =>
        prev.map(c =>
          c.id === commentId ? { ...c, isLiked: true, likesCount: c.likesCount + 1 } : c
        )
      );

      try {
        await likeComment(commentId);
      } catch (err) {
        console.error('Failed to like comment:', err);
        // rollback
        setComments(prev => prev.map(c => (c.id === commentId ? comment : c)));
      }
    },
    [comments, likeComment]
  );

  const unlike = useCallback(
    async (commentId: string) => {
      const comment = comments.find(c => c.id === commentId);
      if (!comment) return;
      // optimistic
      setComments(prev =>
        prev.map(c =>
          c.id === commentId
            ? { ...c, isLiked: false, likesCount: Math.max(0, c.likesCount - 1) }
            : c
        )
      );

      try {
        await unlikeComment(commentId);
      } catch (err) {
        console.error('Failed to unlike comment:', err);
        // rollback
        setComments(prev => prev.map(c => (c.id === commentId ? comment : c)));
      }
    },
    [comments, unlikeComment]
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

  return {
    comments,
    loading,
    hasMore,
    adding,
    fetchMore,
    add,
    like,
    unlike,
    reset,
    refetch,
  };
}
