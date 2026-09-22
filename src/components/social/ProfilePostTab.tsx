/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useCallback } from 'react';
import { Grid, Play, Heart } from 'lucide-react';

import EmptyState from './EmptyState';
import InfiniteScroll from './InfiniteScroll';
import PostViewerModal from './PostModal';
import { Post } from '@/types/social';

interface ProfilePostsTabProps {
  posts: Post[];
  loading: boolean;
  hasMore: boolean;
  loadMore: () => void;
  isOwnProfile: boolean;
  onLike: (postId: string) => Promise<void>;
  onSave: (postId: string) => Promise<void>;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  onRepost: (postId: string) => Promise<void>;
  onUserClick: (userId: string) => void;
  onHidden: (postId: string) => void;
  onDeletePost?: (postId: string) => void;
}
interface MediaThumbnailProps {
  post: Post;
  onClick: (post: Post) => void;
}

const MediaThumbnail = React.memo<MediaThumbnailProps>(({ post, onClick }) => {
  const isVideo = post.mediaTypes?.[0] === 'video';
  const src = post.mediaUrls?.[0] ?? '/assets/bg.jpg';
  const hasMedia = !!src;

  return (
    <div
      className="relative aspect-square overflow-hidden rounded-md cursor-pointer group"
      onClick={() => onClick(post)}
    >
      {/* Media */}
      {hasMedia ? (
        isVideo ? (
          <video
            src={src}
            className="w-full h-full object-cover"
            muted
            playsInline
            preload="metadata"
          />
        ) : (
          <img src={src} alt={post.caption ?? 'Post'} className="w-full h-full object-cover" />
        )
      ) : (
        /* Text-only post fallback */
        <div className="w-full h-full bg-muted flex items-center justify-center p-3">
          <p className="text-xs text-muted-foreground line-clamp-4 text-center">{post.caption}</p>
        </div>
      )}
      {isVideo && (
        <div className="absolute top-2 right-2">
          <Play className="h-4 w-4  text-primary dark:text-white drop-shadow-lg" />
        </div>
      )}
      <div className="absolute top-2 left-2">
        <span className="flex items-center gap-1 text-xs bg-black/70  text-primary dark:text-white px-2 py-0.5 rounded-full">
          <Heart className="h-3 w-3" />
          {post.likesCount ?? 0}
        </span>
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
        <span className=" text-primary dark:text-white text-sm line-clamp-2">{post.caption}</span>
      </div>
    </div>
  );
});

MediaThumbnail.displayName = 'MediaThumbnail';

// ─── ProfilePostsTab ──────────────────────────────────────────────────────────

const ProfilePostsTab = React.memo<ProfilePostsTabProps>(
  ({ posts, loading, hasMore, loadMore, isOwnProfile, onLike, onShare, onDeletePost }) => {
    const [viewingPost, setViewingPost] = useState<Post | null>(null);
    const [localPosts, setLocalPosts] = useState<Post[]>(posts);

    const handleThumbnailClick = useCallback((post: Post) => {
      setViewingPost(post);
    }, []);

    const handleModalClose = useCallback(() => {
      setViewingPost(null);
    }, []);

    const handleDeletePost = useCallback(
      (postId: string) => {
        onDeletePost?.(postId); // ← just bubble up, no local state
      },
      [onDeletePost]
    );

    // Update local posts when props change
    React.useEffect(() => {
      setLocalPosts(posts);
    }, [posts]);

    if (localPosts.length === 0 && !loading) {
      return (
        <EmptyState
          icon={<Grid className="w-16 h-16 text-gray-400" />}
          title={isOwnProfile ? 'No posts yet' : 'No posts'}
          description={
            isOwnProfile
              ? 'Share your first post with the community'
              : "This user hasn't shared any posts yet"
          }
          actionText={isOwnProfile ? 'Create Post' : undefined}
          actionHref={isOwnProfile ? '/social/create' : undefined}
        />
      );
    }

    const grid = (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {posts.map(post => (
          <MediaThumbnail key={post.id} post={post} onClick={handleThumbnailClick} />
        ))}
      </div>
    );

    return (
      <>
        {hasMore ? (
          <InfiniteScroll hasMore={hasMore} loadMore={loadMore} loading={loading}>
            {grid}
          </InfiniteScroll>
        ) : (
          grid
        )}

        <PostViewerModal
          post={viewingPost}
          onClose={handleModalClose}
          onLike={onLike}
          onShare={onShare}
          onDeletePost={handleDeletePost}
        />
      </>
    );
  }
);

ProfilePostsTab.displayName = 'ProfilePostsTab';

export default ProfilePostsTab;
