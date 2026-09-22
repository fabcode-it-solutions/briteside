'use client';

import React, { Suspense, useState, useCallback } from 'react';
import PostCard from './PostCard';
import InfiniteScroll from './InfiniteScroll';
import EmptyState from './EmptyState';

import PostViewerModal from './PostModal';
import { Post } from '@/types/social';

interface ProfilePostListProps {
  posts: Post[];
  loading: boolean;
  hasMore?: boolean;
  loadMore?: () => void;
  emptyIcon: React.ReactNode;
  emptyTitle: string;
  emptyDescription: string;
  emptyActionText?: string;
  emptyActionHref?: string;
  useInfiniteScroll?: boolean;
  onLike: (postId: string) => Promise<void>;
  onSave: (postId: string) => Promise<void>;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  onRepost: (postId: string) => Promise<void>;
  onUserClick: (userId: string) => void;
  onHidden?: (postId: string) => void;
  isHiddenContext?: boolean;
}

const ProfilePostList = React.memo<ProfilePostListProps>(
  ({
    posts,
    loading,
    hasMore = false,
    loadMore,
    emptyIcon,
    emptyTitle,
    emptyDescription,
    emptyActionText,
    emptyActionHref,
    useInfiniteScroll = false,
    onLike,
    onSave,
    onComment,
    onShare,
    onRepost,
    onUserClick,
    onHidden,
    isHiddenContext = false,
  }) => {
    const [viewingPost, setViewingPost] = useState<Post | null>(null);

    const handlePostClick = useCallback((post: Post) => {
      setViewingPost(post);
    }, []);

    const handleModalClose = useCallback(() => {
      setViewingPost(null);
    }, []);

    if (posts.length === 0 && !loading) {
      return (
        <EmptyState
          icon={emptyIcon}
          title={emptyTitle}
          description={emptyDescription}
          actionText={emptyActionText}
          actionHref={emptyActionHref}
        />
      );
    }

    const postCards = posts.map(post => (
      <Suspense
        key={post.id}
        fallback={<div className="h-96 bg-gray-100 animate-pulse rounded-xl" />}
      >
        <PostCard
          post={post}
          onLike={onLike}
          onSave={onSave}
          onComment={onComment}
          onShare={onShare}
          onRepost={onRepost}
          onUserClick={onUserClick}
          onHidden={onHidden}
          isHiddenContext={isHiddenContext}
        />
      </Suspense>
    ));

    return (
      <>
        {useInfiniteScroll && loadMore ? (
          <InfiniteScroll
            hasMore={hasMore}
            loadMore={loadMore}
            loading={loading}
            className="space-y-6"
          >
            {postCards}
          </InfiniteScroll>
        ) : (
          <div className="space-y-6">{postCards}</div>
        )}

        <PostViewerModal
          post={viewingPost}
          onClose={handleModalClose}
          onLike={onLike}
          onShare={onShare}
        />
      </>
    );
  }
);

ProfilePostList.displayName = 'ProfilePostList';

export default ProfilePostList;
