import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { useSocialApi } from './useSocialApi';
import type { Post } from '@/types/social';

interface UseSocialFeedOptions {
  initialPage?: number;
  pageSize?: number;
  userId?: string;
  feedType?: 'following' | 'explore' | 'user' | 'personalized';
  categoryId?: string | null;
}

export const useSocialFeed = ({
  initialPage = 1,
  pageSize = 20,
  userId,
  feedType = 'following',
  categoryId,
}: UseSocialFeedOptions = {}) => {
  const {
    getFeed,
    getExploreFeed,
    getPosts,
    getPersonalizedFeed,
    likePost,
    unlikePost,
    savePost,
    unsavePost,
  } = useSocialApi();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(initialPage);
  const initialized = useRef(false);
  const loadingRef = useRef(false);
  const [total, setTotal] = useState<number | null>(null);

  const fetchPosts = useCallback(
    async (pageNum: number, reset = false) => {
      if (loadingRef.current) return;
      loadingRef.current = true;

      if (reset) setPosts([]);

      setLoading(true);
      setError(null);

      try {
        let result;

        switch (feedType) {
          case 'following':
            result = await getFeed({ page: pageNum, limit: pageSize });
            break;
          case 'explore':
            result = await getExploreFeed({
              page: pageNum,
              limit: pageSize,
              categoryId: categoryId ?? undefined,
            });
            break;
          case 'personalized':
            result = await getPersonalizedFeed({
              page: pageNum,
              limit: pageSize,
              categoryId: categoryId ?? undefined,
            });
            break;
          case 'user':
            result = await getPosts({ userId, page: pageNum, limit: pageSize });
            break;
          default:
            result = await getFeed({ page: pageNum, limit: pageSize });
        }

        setPosts(reset ? result.posts : prev => [...prev, ...result.posts]);
        setHasMore(result.pagination.hasMore);
        setTotal(typeof result.pagination.total === 'number' ? result.pagination.total : null);
        setPage(pageNum);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load posts');
      } finally {
        setLoading(false);
        loadingRef.current = false;
      }
    },
    [feedType, getFeed, getExploreFeed, getPosts, getPersonalizedFeed, userId, pageSize, categoryId]
  );

  const loadMore = useCallback(() => {
    if (hasMore && !loadingRef.current) {
      fetchPosts(page + 1);
    }
  }, [fetchPosts, hasMore, page]);

  const refresh = useCallback(() => {
    fetchPosts(1, true);
  }, [fetchPosts]);

  const toggleLike = useCallback(
    async (postId: string) => {
      const post = posts.find(p => p.id === postId);
      if (!post) return;

      setPosts(prev =>
        prev.map(p =>
          p.id === postId
            ? {
                ...p,
                isLiked: !p.isLiked,
                likesCount: p.isLiked ? p.likesCount - 1 : p.likesCount + 1,
              }
            : p
        )
      );

      try {
        if (post.isLiked) await unlikePost(postId);
        else await likePost(postId);
      } catch (error) {
        setPosts(prev =>
          prev.map(p =>
            p.id === postId ? { ...p, isLiked: post.isLiked, likesCount: post.likesCount } : p
          )
        );
        throw error;
      }
    },
    [posts, likePost, unlikePost]
  );

  const toggleSave = useCallback(
    async (postId: string) => {
      const post = posts.find(p => p.id === postId);
      if (!post) return;

      setPosts(prev => prev.map(p => (p.id === postId ? { ...p, isSaved: !p.isSaved } : p)));

      try {
        if (post.isSaved) await unsavePost(postId);
        else await savePost(postId);
      } catch (error) {
        setPosts(prev => prev.map(p => (p.id === postId ? { ...p, isSaved: post.isSaved } : p)));
        throw error;
      }
    },
    [posts, savePost, unsavePost]
  );

  const removePost = useCallback((postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
  }, []);

  const addPost = useCallback((newPost: Post) => {
    setPosts(prev => [newPost, ...prev]);
  }, []);

  const updatePost = useCallback((postId: string, updates: Partial<Post>) => {
    setPosts(prev => prev.map(p => (p.id === postId ? { ...p, ...updates } : p)));
  }, []);

  // Reset when feedType, userId, or categoryId changes
  useEffect(() => {
    initialized.current = false;
    loadingRef.current = false;
    setPosts([]);
    setError(null);
    setPage(1);
    setHasMore(true);
    setTotal(null);
  }, [feedType, userId, categoryId]);

  // Initial load
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      fetchPosts(1, true);
    }
  }, [feedType, userId, categoryId]);

  const memoizedPosts = useMemo(() => posts, [posts]);

  const totalPages = useMemo(() => {
    if (typeof total === 'number' && total >= 0) {
      return Math.max(1, Math.ceil(total / pageSize));
    }
    return hasMore ? page + 1 : page;
  }, [total, pageSize, hasMore, page]);

  return {
    posts: memoizedPosts,
    loading,
    error,
    hasMore,
    page,
    totalPages,
    fetchPosts,
    loadMore,
    refresh,
    toggleLike,
    toggleSave,
    removePost,
    addPost,
    updatePost,
  };
};
