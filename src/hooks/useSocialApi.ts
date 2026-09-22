/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import type {
  Post,
  Comment,
  Story,
  StoryGroup,
  SocialProfile,
  SearchUser,
  FollowUser,
  CreatePostData,
  CreateStoryData,
  CreateCommentData,
  UpdateProfileData,
} from '@/types/social';
import { useToast } from '@/contexts/ToastContext';

interface Pagination {
  page: number;
  limit: number;
  hasMore: boolean;
  nextCursor?: string | null;
  total?: number | null;
}

export const useSocialApi = () => {
  // ── Profile ───────────────────────────────────────────────────────────────
  const toast = useToast();
  const getProfile = useCallback(async (username: string): Promise<SocialProfile> => {
    const response = await apiClient.get(`/social/profile/${username}`);
    return response.data.profile;
  }, []);

  const updateProfile = useCallback(async (data: UpdateProfileData): Promise<SocialProfile> => {
    const response = await apiClient.put('/social/profile', data);
    return response.data.profile;
  }, []);

  // ── Follow ────────────────────────────────────────────────────────────────
  const toggleFollow = useCallback(
    async (userId: string): Promise<{ following: boolean; requested: boolean }> => {
      try {
        const response = await apiClient.post(`/social/follow/${userId}`);

        // Handle multiple API response structures safely
        const data = response.data?.data ?? response.data;

        const result = {
          following: data?.following ?? false,
          requested: data?.requested ?? false,
        };

        console.log('Toggle Follow API:', result);

        return result;
      } catch (error: any) {
        console.error('Toggle follow failed:', error);
        throw error;
      }
    },
    []
  );

  const followUser = useCallback(
    async (userId: string): Promise<void> => {
      try {
        await apiClient.post(`/social/follow/${userId}`);
        toast.success('User followed successfully');
      } catch (error: any) {
        toast.error(error?.response?.data?.message || 'Failed to follow user');
        throw error;
      }
    },
    [toast]
  );

  const unfollowUser = useCallback(
    async (userId: string): Promise<void> => {
      try {
        await apiClient.post(`/social/follow/${userId}`);
        toast.success('User unfollowed successfully');
      } catch (error: any) {
        toast.error(error?.response?.data?.message || 'Failed to unfollow user');
        throw error;
      }
    },
    [toast]
  );

  const getFollowers = useCallback(
    async (
      username: string,
      page = 1,
      limit = 20
    ): Promise<{ followers: FollowUser[]; hasMore: boolean }> => {
      const response = await apiClient.get(`/social/followers/${username}`, {
        page: page.toString(),
        limit: limit.toString(),
      });
      return {
        followers: response.data.followers,
        hasMore: response.pagination?.hasMore || false,
      };
    },
    []
  );

  const getFollowing = useCallback(
    async (
      username?: string,
      page = 1,
      limit = 20
    ): Promise<{ following: FollowUser[]; hasMore: boolean }> => {
      const response = await apiClient.get(`/social/following/${username}`, {
        page: page.toString(),
        limit: limit.toString(),
      });
      return {
        following: response.data.following,
        hasMore: response.pagination?.hasMore || false,
      };
    },
    []
  );

  const getFollowersOrFollowing = useCallback(
    async (
      username: string,
      type: 'followers' | 'following',
      options: { page?: number; limit?: number } = {}
    ): Promise<{ users: FollowUser[]; hasMore: boolean; nextCursor?: string }> => {
      const { page = 1, limit = 20 } = options;
      const endpoint =
        type === 'followers' ? `/social/followers/${username}` : `/social/following/${username}`;

      const response = await apiClient.get(endpoint, {
        page: page.toString(),
        limit: limit.toString(),
      });

      return {
        users: response.data.users || response.data[type] || [],
        hasMore: response.pagination?.hasMore || false,
        nextCursor: response.pagination?.nextCursor,
      };
    },
    []
  );

  // ── Posts ─────────────────────────────────────────────────────────────────

  const createPost = useCallback(async (data: CreatePostData): Promise<Post> => {
    const response = await apiClient.post('/social/posts', data);
    return response.data.post;
  }, []);

  const getPosts = useCallback(
    async (
      options: {
        userId?: string;
        username?: string;
        page?: number;
        limit?: number;
        sortBy?: string;
        sortOrder?: string;
        mediaType?: string;
        hasMedia?: boolean;
        cursor?: string;
      } = {}
    ): Promise<{ posts: Post[]; pagination: Pagination }> => {
      const {
        userId,
        username,
        page = 1,
        limit = 20,
        sortBy,
        sortOrder,
        mediaType,
        hasMedia,
        cursor,
      } = options;
      const params: Record<string, string> = { page: page.toString(), limit: limit.toString() };
      if (username) params.username = username;
      if (userId) params.userId = userId;
      if (sortBy) params.sortBy = sortBy;
      if (sortOrder) params.sortOrder = sortOrder;
      if (mediaType) params.mediaType = mediaType;
      if (hasMedia !== undefined) params.hasMedia = hasMedia.toString();
      if (cursor) params.cursor = cursor;
      const response = await apiClient.get('/social/posts', params);
      return response.data;
    },
    []
  );

  const getPost = useCallback(async (postId: string): Promise<Post> => {
    const response = await apiClient.get(`/social/posts/${postId}`);
    return response.data.post;
  }, []);

  const updatePost = useCallback(
    async (
      postId: string,
      data: {
        caption?: string;
        location?: string;
        tags?: string[];
        settings?: { commentsDisabled?: boolean; hideLikes?: boolean };
      }
    ): Promise<Post> => {
      const response = await apiClient.put(`/social/posts/${postId}`, data);
      return response.data.post;
    },
    []
  );

  const deletePost = useCallback(async (postId: string): Promise<void> => {
    await apiClient.delete(`/social/posts/${postId}`);
  }, []);

  const hidePost = useCallback(async (postId: string): Promise<void> => {
    await apiClient.post(`/social/posts/${postId}/hide`);
  }, []);

  // ── Like ──────────────────────────────────────────────────────────────────

  const togglePostLike = useCallback(async (postId: string): Promise<void> => {
    await apiClient.post(`/social/posts/${postId}/like`);
  }, []);

  const likePost = useCallback(async (postId: string) => togglePostLike(postId), [togglePostLike]);
  const unlikePost = useCallback(
    async (postId: string) => togglePostLike(postId),
    [togglePostLike]
  );

  // ── Repost ────────────────────────────────────────────────────────────────

  const toggleRepost = useCallback(async (postId: string): Promise<void> => {
    await apiClient.post(`/social/posts/${postId}/repost`);
  }, []);

  const repostPost = useCallback(async (postId: string) => toggleRepost(postId), [toggleRepost]);
  const unrepostPost = useCallback(async (postId: string) => toggleRepost(postId), [toggleRepost]);

  const getRepostPosts = useCallback(async (): Promise<Post[]> => {
    const response = await apiClient.get('/social/reposted-posts');
    return response.data.posts;
  }, []);

  // ── Share ─────────────────────────────────────────────────────────────────

  const sharePost = useCallback(async (postId: string, caption?: string): Promise<void> => {
    await apiClient.post(`/social/posts/${postId}/share`, { caption });
  }, []);

  const sharePostWithUsers = useCallback(
    async (postId: string, userIds: string[], message?: string): Promise<void> => {
      await apiClient.post('/socialChat/share-post', { postId, userIds, message });
    },
    []
  );

  // ── Save ──────────────────────────────────────────────────────────────────

  const togglePostSave = useCallback(async (postId: string): Promise<void> => {
    await apiClient.post(`/social/posts/${postId}/save`);
  }, []);

  const savePost = useCallback(async (postId: string) => togglePostSave(postId), [togglePostSave]);
  const unsavePost = useCallback(
    async (postId: string) => togglePostSave(postId),
    [togglePostSave]
  );

  // ── Activity Post Fetchers ────────────────────────────────────────────────

  const getLikedPosts = useCallback(
    async (page = 1, limit = 20): Promise<{ posts: Post[]; hasMore: boolean }> => {
      const response = await apiClient.get('/social/liked-posts', {
        page: page.toString(),
        limit: limit.toString(),
      });
      const payload = (response as any)?.data;
      return { posts: payload?.posts ?? [], hasMore: payload?.pagination?.hasMore ?? false };
    },
    []
  );

  const getSavedPosts = useCallback(
    async (page = 1, limit = 20): Promise<{ posts: Post[]; hasMore: boolean }> => {
      const response = await apiClient.get('/social/saved-posts', {
        page: page.toString(),
        limit: limit.toString(),
      });
      const payload = (response as any)?.data;
      return { posts: payload?.posts ?? [], hasMore: payload?.pagination?.hasMore ?? false };
    },
    []
  );

  const getHiddenPosts = useCallback(
    async (page = 1, limit = 20): Promise<{ posts: Post[]; hasMore: boolean }> => {
      const response = await apiClient.get('/social/hidden-posts', {
        page: page.toString(),
        limit: limit.toString(),
      });
      const payload = (response as any)?.data;
      return { posts: payload?.posts ?? [], hasMore: payload?.pagination?.hasMore ?? false };
    },
    []
  );

  const getCommentedPosts = useCallback(
    async (page = 1, limit = 20): Promise<{ posts: Post[]; hasMore: boolean }> => {
      const response = await apiClient.get('/social/commented-posts', {
        page: page.toString(),
        limit: limit.toString(),
      });
      const payload = (response as any)?.data;
      return { posts: payload?.posts ?? [], hasMore: payload?.pagination?.hasMore ?? false };
    },
    []
  );

  const getSharedPosts = useCallback(
    async (page = 1, limit = 20): Promise<{ posts: Post[]; hasMore: boolean }> => {
      const response = await apiClient.get('/social/shared-posts', {
        page: page.toString(),
        limit: limit.toString(),
      });
      const payload = (response as any)?.data;
      return { posts: payload?.posts ?? [], hasMore: payload?.pagination?.hasMore ?? false };
    },
    []
  );

  // ── Comments ──────────────────────────────────────────────────────────────

  const addComment = useCallback(
    async (postId: string, data: CreateCommentData): Promise<Comment> => {
      const response = await apiClient.post(`/social/posts/${postId}/comments`, data);
      return response.data.comment;
    },
    []
  );

  const getComments = useCallback(
    async (
      postId: string,
      page = 1,
      limit = 20
    ): Promise<{ comments: Comment[]; hasMore: boolean }> => {
      const response = await apiClient.get(`/social/posts/${postId}/comments`, {
        page: page.toString(),
        limit: limit.toString(),
      });
      return { comments: response.data.comments, hasMore: response.pagination?.hasMore || false };
    },
    []
  );

  const updateComment = useCallback(
    async (commentId: string, content: string): Promise<Comment> => {
      const response = await apiClient.put(`/social/comments/${commentId}`, { content });
      return response.data.comment;
    },
    []
  );

  const deleteComment = useCallback(async (commentId: string) => {
    await apiClient.delete(`/social/comments/${commentId}`);
  }, []);
  const toggleCommentLike = useCallback(async (commentId: string) => {
    await apiClient.post(`/social/comments/${commentId}/like`);
  }, []);
  const likeComment = useCallback(
    async (commentId: string) => toggleCommentLike(commentId),
    [toggleCommentLike]
  );
  const unlikeComment = useCallback(
    async (commentId: string) => toggleCommentLike(commentId),
    [toggleCommentLike]
  );

  // ── Stories ───────────────────────────────────────────────────────────────

  const createStory = useCallback(async (data: CreateStoryData): Promise<Story> => {
    const response = await apiClient.post('/social/stories', data);
    return response.data.story;
  }, []);

  const getStories = useCallback(async (userId?: string): Promise<StoryGroup[]> => {
    const params: Record<string, string> = {};
    if (userId) params.userId = userId;
    const response = await apiClient.get('/social/stories', params);
    return response.data.stories;
  }, []);

  const getMyStories = useCallback(async (): Promise<Story[]> => {
    const response = await apiClient.get('/social/my-stories');
    return response.data.stories;
  }, []);

  const viewStory = useCallback(async (storyId: string): Promise<void> => {
    await apiClient.post(`/social/stories/${storyId}/view`);
  }, []);

  const deleteStory = useCallback(async (storyId: string): Promise<void> => {
    await apiClient.delete(`/social/stories/${storyId}`);
  }, []);

  /** Toggle like on a story — calls POST /social/stories/:storyId/like */
  const toggleLikeStory = useCallback(async (storyId: string): Promise<{ liked: boolean }> => {
    const response = await apiClient.post(`/social/stories/${storyId}/like`);
    return response.data; // { liked: true|false }
  }, []);

  /** Share a story — calls POST /social/stories/:storyId/share */
  const shareStory = useCallback(async (storyId: string, caption?: string): Promise<void> => {
    await apiClient.post(`/social/stories/${storyId}/share`, { caption });
  }, []);

  /** Get likes for a story */
  const getStoryLikes = useCallback(async (storyId: string, page = 1, limit = 20) => {
    const response = await apiClient.get(`/social/stories/${storyId}/likes`, {
      page: page.toString(),
      limit: limit.toString(),
    });
    return response.data;
  }, []);

  /** Get comments for a story */
  const getStoryComments = useCallback(async (storyId: string, page = 1, limit = 20) => {
    const response = await apiClient.get(`/social/stories/${storyId}/comments`, {
      page: page.toString(),
      limit: limit.toString(),
    });
    return response.data;
  }, []);

  /** Add a comment (or reply) to a story */
  const addStoryComment = useCallback(
    async (storyId: string, content: string, parentId?: string) => {
      const response = await apiClient.post(`/social/stories/${storyId}/comments`, {
        content,
        parentId: parentId ?? null,
      });
      return response.data.comment;
    },
    []
  );

  /** Delete a story comment */
  const deleteStoryComment = useCallback(
    async (storyId: string, commentId: string): Promise<void> => {
      await apiClient.delete(`/social/stories/${storyId}/comments/${commentId}`);
    },
    []
  );

  /** Toggle like on a story comment */
  const toggleLikeStoryComment = useCallback(
    async (commentId: string): Promise<{ liked: boolean }> => {
      const response = await apiClient.post(`/social/stories/comments/${commentId}/like`);
      return response.data;
    },
    []
  );

  // ── User Management ───────────────────────────────────────────────────────

  const blockUser = useCallback(async (userId: string) => {
    await apiClient.post(`/social/block/${userId}`);
  }, []);
  const unblockUser = useCallback(async (userId: string) => {
    await apiClient.delete(`/social/block/${userId}`);
  }, []);

  const getBlockedUsers = useCallback(
    async (page = 1, limit = 20): Promise<{ users: SearchUser[]; hasMore: boolean }> => {
      const response = await apiClient.get('/social/blocked-users', {
        page: page.toString(),
        limit: limit.toString(),
      });
      return { users: response.data.users, hasMore: response.pagination?.hasMore || false };
    },
    []
  );

  // ── Feed ──────────────────────────────────────────────────────────────────

  const getFeed = useCallback(
    async (
      options: {
        page?: number;
        limit?: number;
        cursor?: string;
        mediaType?: string;
        hasMedia?: boolean;
      } = {}
    ): Promise<{ posts: Post[]; pagination: Pagination }> => {
      const { page = 1, limit = 20, cursor, mediaType, hasMedia } = options;
      const params: Record<string, string> = { page: page.toString(), limit: limit.toString() };
      if (cursor) params.cursor = cursor;
      if (mediaType) params.mediaType = mediaType;
      if (hasMedia !== undefined) params.hasMedia = hasMedia.toString();
      const response = await apiClient.get('/social/feed', params);
      return response.data;
    },
    []
  );

  const getExploreFeed = useCallback(
    async (
      options: {
        page?: number;
        limit?: number;
        cursor?: string;
        mediaType?: string;
        hasMedia?: boolean;
        sortBy?: string;
        categoryId?: string;
      } = {}
    ): Promise<{ posts: Post[]; pagination: Pagination }> => {
      const { page = 1, limit = 20, cursor, mediaType, hasMedia, sortBy, categoryId } = options;
      const params: Record<string, string> = { page: page.toString(), limit: limit.toString() };
      if (cursor) params.cursor = cursor;
      if (mediaType) params.mediaType = mediaType;
      if (hasMedia !== undefined) params.hasMedia = hasMedia.toString();
      if (sortBy) params.sortBy = sortBy;
      if (categoryId) params.categoryId = categoryId;
      const response = await apiClient.get('/social/explore', params);
      return response.data;
    },
    []
  );

  // ── Search ────────────────────────────────────────────────────────────────

  const searchUsers = useCallback(
    async (
      query: string,
      page = 1,
      limit = 20
    ): Promise<{ users: SearchUser[]; hasMore: boolean }> => {
      const response = await apiClient.get('/social/search', {
        q: query,
        page: page.toString(),
        limit: limit.toString(),
      });

      const payload = response.data ?? {};
      const users = Array.isArray(payload)
        ? (payload as SearchUser[])
        : (payload.users ?? payload.data?.users ?? []);
      const hasMore = response.pagination?.hasMore ?? payload.pagination?.hasMore ?? false;

      return {
        users: users as SearchUser[],
        hasMore,
      };
    },
    []
  );

  // ── Interests ─────────────────────────────────────────────────────────────

  const getInterestCategories = useCallback(async () => {
    const response = await apiClient.get('/social/interests/categories');
    return response.data.categories;
  }, []);

  const getUserInterests = useCallback(async () => {
    const response = await apiClient.get('/social/interests');
    return response.data.interests;
  }, []);

  const updateUserInterests = useCallback(
    async (interests: Array<{ categoryId: string; intensity: number; isVisible?: boolean }>) => {
      const response = await apiClient.put('/social/interests', { interests });
      return response.data.interests;
    },
    []
  );

  const getPersonalizedFeed = useCallback(
    async (
      options: { page?: number; limit?: number; cursor?: string; categoryId?: string } = {}
    ): Promise<{ posts: Post[]; pagination: Pagination }> => {
      const { page = 1, limit = 20, cursor, categoryId } = options;
      const params: Record<string, string> = { page: page.toString(), limit: limit.toString() };
      if (cursor) params.cursor = cursor;
      if (categoryId) params.categoryId = categoryId;
      const response = await apiClient.get('/social/personalized-feed', params);
      return response.data;
    },
    []
  );

  return {
    // Profile
    getProfile,
    updateProfile,

    // Follow
    followUser,
    unfollowUser,
    getFollowers,
    getFollowing,
    getFollowersOrFollowing,
    // Posts
    createPost,
    getPosts,
    getPost,
    updatePost,
    deletePost,
    hidePost,
    likePost,
    unlikePost,
    sharePost,
    sharePostWithUsers,
    savePost,
    unsavePost,
    toggleFollow,
    // Activity fetchers
    getLikedPosts,
    getSavedPosts,
    getHiddenPosts,
    getCommentedPosts,
    getSharedPosts,

    // Repost
    repostPost,
    unrepostPost,
    getRepostPosts,

    // Comments
    addComment,
    getComments,
    updateComment,
    deleteComment,
    likeComment,
    unlikeComment,

    // Stories
    createStory,
    getStories,
    getMyStories,
    viewStory,
    deleteStory,
    toggleLikeStory, // ← NEW
    shareStory, // ← NEW
    getStoryLikes, // ← NEW
    getStoryComments, // ← NEW
    addStoryComment, // ← NEW
    deleteStoryComment, // ← NEW
    toggleLikeStoryComment, // ← NEW

    // User Management
    blockUser,
    unblockUser,
    getBlockedUsers,

    // Feed
    getFeed,
    getExploreFeed,

    // Search
    searchUsers,

    // Interests
    getInterestCategories,
    getUserInterests,
    updateUserInterests,
    getPersonalizedFeed,
  };
};
