'use client';

import React, { useState, useCallback, Suspense } from 'react';
import { Heart, Bookmark, EyeOff, Clock, Play } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { Card, CardContent } from '../ui/Card';
import PostCard from './PostCard';
import EmptyState from './EmptyState';
import PostViewerModal from './PostModal';
import { Post } from '@/types/social';

type TabType = 'liked' | 'saved' | 'hidden';

const TAB_CONFIG: Record<
  TabType,
  { icon: React.ReactNode; emptyTitle: string; emptyDescription: string }
> = {
  liked: {
    icon: <Heart className="w-16 h-16 text-gray-400" />,
    emptyTitle: 'No liked posts',
    emptyDescription: 'Posts you like will appear here',
  },
  saved: {
    icon: <Bookmark className="w-16 h-16 text-gray-400" />,
    emptyTitle: 'No saved posts',
    emptyDescription: 'Posts you save will appear here',
  },
  hidden: {
    icon: <EyeOff className="w-16 h-16 text-gray-400" />,
    emptyTitle: 'No hidden posts',
    emptyDescription: 'Posts you hide will appear here',
  },
};

interface ProfileContentTabProps {
  type: TabType;
  posts: Post[];
  loading: boolean;
  onLike: (postId: string) => Promise<void>;
  onSave: (postId: string) => Promise<void>;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  onRepost: (postId: string) => Promise<void>;
  onUserClick: (userId: string) => void;
  onUnhidden?: (postId: string) => void;
}

// ─── Liked Post Card ──────────────────────────────────────────────────────────
// Matches static <LikedPostCard>: Card > aspect-square media + avatar row + heart icon

const LikedPostCard = React.memo<{ post: Post; onClick: (post: Post) => void }>(
  ({ post, onClick }) => {
    const isVideo = post.mediaTypes?.[0] === 'video';
    const src = post.mediaUrls?.[0] ?? '';
    const authorName = `${post.user.firstName} ${post.user.lastName}`;
    const initials = `${post.user.firstName[0] ?? ''}${post.user.lastName[0] ?? ''}`.toUpperCase();

    return (
      <Card
        className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
        onClick={() => onClick(post)}
      >
        <CardContent className="p-0">
          {/* Media — matches static aspect-square */}
          <div className="relative aspect-square overflow-hidden">
            {src ? (
              isVideo ? (
                <>
                  <video
                    src={src}
                    className="w-full h-full object-cover"
                    muted
                    playsInline
                    preload="metadata"
                  />
                  <div className="absolute top-2 right-2">
                    <Play className="h-4 w-4  text-primary dark:text-white drop-shadow-lg" />
                  </div>
                </>
              ) : (
                <img
                  src={src}
                  alt={post.caption ?? 'Post'}
                  className="w-full h-full object-cover"
                />
              )
            ) : (
              <div className="w-full h-full bg-muted flex items-center justify-center p-3">
                <p className="text-xs text-muted-foreground line-clamp-4 text-center">
                  {post.caption}
                </p>
              </div>
            )}

            {/* Hover overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-end p-3">
              <span className=" text-primary dark:text-white text-sm font-medium line-clamp-2">
                {post.caption}
              </span>
            </div>
          </div>

          {/* Footer row — matches static: avatar + name + heart icon */}
          <div className="p-3">
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                {post.user.image && <AvatarImage src={post.user.image} alt={authorName} />}
                <AvatarFallback className="text-xs">{initials}</AvatarFallback>
              </Avatar>
              <span className="text-sm text-muted-foreground truncate flex-1">{authorName}</span>
              <Heart className="h-4 w-4 text-red-500 shrink-0" fill="currentColor" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }
);
LikedPostCard.displayName = 'LikedPostCard';

// ─── Saved Post Card ──────────────────────────────────────────────────────────
// Matches static <SavedPostCard>: same as liked but with clock + date + bookmark icon

const SavedPostCard = React.memo<{ post: Post; onClick: (post: Post) => void }>(
  ({ post, onClick }) => {
    const isVideo = post.mediaTypes?.[0] === 'video';
    const src = post.mediaUrls?.[0] ?? '';
    const authorName = `${post.user.firstName} ${post.user.lastName}`;
    const initials = `${post.user.firstName[0] ?? ''}${post.user.lastName[0] ?? ''}`.toUpperCase();

    const savedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    return (
      <Card
        className="overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
        onClick={() => onClick(post)}
      >
        <CardContent className="p-0">
          <div className="relative aspect-square overflow-hidden">
            {src ? (
              isVideo ? (
                <>
                  <video
                    src={src}
                    className="w-full h-full object-cover"
                    muted
                    playsInline
                    preload="metadata"
                  />
                  <div className="absolute top-2 right-2">
                    <Play className="h-4 w-4  text-primary dark:text-white drop-shadow-lg" />
                  </div>
                </>
              ) : (
                <img
                  src={src}
                  alt={post.caption ?? 'Post'}
                  className="w-full h-full object-cover"
                />
              )
            ) : (
              <div className="w-full h-full bg-muted flex items-center justify-center p-3">
                <p className="text-xs text-muted-foreground line-clamp-4 text-center">
                  {post.caption}
                </p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-end p-3">
              <span className=" text-primary dark:text-white text-sm font-medium line-clamp-2">
                {post.caption}
              </span>
            </div>
          </div>

          {/* Footer — matches static: avatar + name + clock + date + bookmark */}
          <div className="p-3">
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                {post.user.image && <AvatarImage src={post.user.image} alt={authorName} />}
                <AvatarFallback className="text-xs">{initials}</AvatarFallback>
              </Avatar>
              <span className="text-sm text-muted-foreground truncate flex-1">{authorName}</span>
              <div className="ml-auto flex items-center gap-1 shrink-0">
                <Clock className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{savedDate}</span>
                <Bookmark className="h-4 w-4 text-blue-500 ml-1" fill="currentColor" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }
);
SavedPostCard.displayName = 'SavedPostCard';

// ─── ProfileContentTab ────────────────────────────────────────────────────────

const ProfileContentTab = React.memo<ProfileContentTabProps>(
  ({
    type,
    posts,
    loading,
    onLike,
    onSave,
    onComment,
    onShare,
    onRepost,
    onUserClick,
    onUnhidden,
  }) => {
    const { icon, emptyTitle, emptyDescription } = TAB_CONFIG[type];
    const [viewingPost, setViewingPost] = useState<Post | null>(null);

    const handleCardClick = useCallback((post: Post) => {
      setViewingPost(post);
    }, []);

    const handleModalClose = useCallback(() => {
      setViewingPost(null);
    }, []);

    if (posts.length === 0 && !loading) {
      return <EmptyState icon={icon} title={emptyTitle} description={emptyDescription} />;
    }

    // ── Liked tab — grid of LikedPostCards (matches static Activities > Likes) ──
    if (type === 'liked') {
      return (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {posts.map(post => (
              <LikedPostCard key={post.id} post={post} onClick={handleCardClick} />
            ))}
          </div>
          <PostViewerModal
            post={viewingPost}
            onClose={handleModalClose}
            onLike={onLike}
            onShare={onShare}
          />
        </>
      );
    }

    // ── Saved tab — grid of SavedPostCards (matches static Activities > Saved) ──
    if (type === 'saved') {
      return (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {posts.map(post => (
              <SavedPostCard key={post.id} post={post} onClick={handleCardClick} />
            ))}
          </div>
          <PostViewerModal
            post={viewingPost}
            onClose={handleModalClose}
            onLike={onLike}
            onShare={onShare}
          />
        </>
      );
    }

    // ── Hidden tab — full PostCards (no compact card equivalent in static UI) ──
    return (
      <div className="space-y-6">
        {posts.map(post => (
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
              onHidden={onUnhidden}
              isHiddenContext
            />
          </Suspense>
        ))}
      </div>
    );
  }
);

ProfileContentTab.displayName = 'ProfileContentTab';

export default ProfileContentTab;
