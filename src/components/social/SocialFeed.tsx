/* eslint-disable @typescript-eslint/prefer-as-const */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import React, { useCallback, useMemo, Suspense, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Users, Compass, Sparkles, Search, UserPlus, Check } from 'lucide-react';
import Image from 'next/image';
import { useSocialFeed } from '@/hooks/useSocialFeed';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useSearch } from '@/hooks/useSearch';
import { useFollowToggle } from '@/hooks/useFollowToggle';
import { useToast } from '@/contexts/ToastContext';
import PostCard from './PostCard';
import InlineComments from './InlineComments';
import EmptyState from './EmptyState';
import LoadingSpinner from './LoadingSpinner';
import ShareModal from './ShareModal';
import InterestModal, { UserInterest } from './InterestModal';
import InfiniteScroll from './InfiniteScroll';
import PostViewerModal from './PostModal';
import { Post } from '@/types/social';
import StoryViewerModal from './createStory/StoryViewModal';
import { cn } from '@/lib/utils';

interface SocialFeedProps {
  feedType?: 'following' | 'explore' | 'user' | 'personalized';
  userId?: string;
  className?: string;
  categoryFilter?: string | null;
  onInitialLoaded?: () => void;
}

const SocialFeed = React.memo<SocialFeedProps>(
  ({ feedType = 'following', userId, className = '', categoryFilter = null, onInitialLoaded }) => {
    const router = useRouter();
    const toast = useToast();
    const [shareModalOpen, setShareModalOpen] = useState(false);
    const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
    const [selectedPostCaption, setSelectedPostCaption] = useState<string | undefined>();

    const {
      posts,
      loading,
      error,
      hasMore,
      page,
      refresh,
      toggleLike,
      toggleSave,
      updatePost,
      fetchPosts,
      removePost,
    } = useSocialFeed({ feedType, userId, pageSize: 10, categoryId: categoryFilter });

    const [initialLoadNotified, setInitialLoadNotified] = useState(false);

    useEffect(() => {
      if (!loading && !initialLoadNotified) {
        setInitialLoadNotified(true);
        onInitialLoaded?.();
      }
    }, [loading, initialLoadNotified, onInitialLoaded]);

    const handleCreatePost = useCallback(() => router.push('/social/create'), [router]);
    const { repostPost, unrepostPost } = useSocialApi();

    // ── Single shared follow hook for the entire feed ─────────────────────────
    const { toggleFollow, loadingIds: followLoading, seedStates, getState } = useFollowToggle();

    // Seed follow states when posts load — the locallyUpdatedIds guard inside
    // seedStates ensures any user-triggered toggle is never overwritten here.
    useEffect(() => {
      if (posts.length > 0) {
        seedStates(
          posts
            .map((p: any) => ({
              id: p.user?.id,
              isFollowing: p.isFollowing ?? false,
              isRequested: p.isRequested ?? false, // ← isRequested lives at post level
            }))
            .filter((u: any) => Boolean(u.id))
        );
      }
    }, [posts, seedStates]);

    // Central handler — owns the toast so PostCard doesn't need to know about it
    const handleFollowToggle = useCallback(
      async (targetUserId: string, username?: string) => {
        const data = await toggleFollow(targetUserId);
        if (data) {
          const message = data.requested
            ? `Follow request sent to @${username ?? targetUserId}`
            : data.following
              ? `Following @${username ?? targetUserId}`
              : `Unfollowed @${username ?? targetUserId}`;
          toast.success(message);
        }
      },
      [toggleFollow, toast]
    );

    const handleRepost = useCallback(
      async (postId: string) => {
        const post = posts.find(p => p.id === postId);
        if (!post) return;
        updatePost(postId, {
          isReposted: !post.isReposted,
          repostsCount: post.isReposted ? post.repostsCount - 1 : post.repostsCount + 1,
        });
        try {
          if (post.isReposted) await unrepostPost(postId);
          else await repostPost(postId);
        } catch (err) {
          updatePost(postId, { isReposted: post.isReposted, repostsCount: post.repostsCount });
        }
      },
      [repostPost, unrepostPost, posts, updatePost]
    );

    // ── People search (following tab) ─────────────────────────────────────────
    const {
      query: peopleQuery,
      setQuery: setPeopleQuery,
      results: peopleResults,
      loading: peopleSearching,
      hasSearched: peopleHasSearched,
    } = useSearch({ minLength: 2, debounceDelay: 300 });

    // Seed search result follow states (same guard applies)
    useEffect(() => {
      if (peopleResults.length > 0) {
        seedStates(
          peopleResults.map(u => ({
            id: u.id,
            isFollowing: u.isFollowing,
            isRequested: (u as any).isRequested,
          }))
        );
      }
    }, [peopleResults, seedStates]);

    const handleUserClick = useCallback((uid: string) => router.push(`/profile/${uid}`), [router]);

    // ── Comments ──────────────────────────────────────────────────────────────
    const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(null);

    // ── Modals ────────────────────────────────────────────────────────────────
    const [postModalPost, setPostModalPost] = useState<Post | null>(null);
    const [postModalOpen, setPostModalOpen] = useState(false);
    const [storyModalPost, setStoryModalPost] = useState<Post | null>(null);
    const [storyModalOpen, setStoryModalOpen] = useState(false);

    const handleOpenStoryModal = useCallback((post: Post) => {
      setStoryModalPost(post);
      setStoryModalOpen(true);
    }, []);

    const handleOpenStoryByUser = useCallback(
      (authorPost: Post) => {
        const storyItem = (posts as any[]).find(
          (item: any) => item.isStory && item.user?.id === authorPost.user.id
        );

        if (storyItem) {
          const story = storyItem.stories?.[0];
          if (story) {
            const storyPost: Post = {
              id: story.id,
              caption: `Story by @${storyItem.user.username}`,
              mediaUrls: [story.mediaUrl],
              mediaTypes: [story.mediaType || 'image'],
              aspectRatios: [],
              commentsCount: story.commentsCount ?? 0,
              commentsDisabled: story.commentsDisabled ?? false,
              createdAt: story.createdAt,
              hideLikes: false,
              isArchived: false,
              isFollowing: storyItem.isFollowing,
              isLiked: story.isLiked ?? false,
              isReposted: story.isReposted ?? false,
              isSaved: story.isSaved ?? false,
              isStory: true,
              likesCount: story.likesCount ?? 0,
              location: undefined,
              repostsCount: story.repostsCount ?? 0,
              sharesCount: story.sharesCount ?? 0,
              tags: [],
              updatedAt: story.createdAt,
              visibility: 'public' as 'public',
              user: storyItem.user,
              userId: storyItem.user.id,
            };
            setStoryModalPost(storyPost);
            setStoryModalOpen(true);
            return;
          }
        }
        setStoryModalPost({ ...authorPost, isStory: true });
        setStoryModalOpen(true);
      },
      [posts]
    );

    const handleComment = useCallback((postId: string) => {
      setOpenCommentsPostId(prev => (prev === postId ? null : postId));
    }, []);

    const handleCommentCountChange = useCallback(
      (postId: string, delta: number) => {
        updatePost(postId, {
          commentsCount: (posts.find(p => p.id === postId)?.commentsCount || 0) + delta,
        });
      },
      [posts, updatePost]
    );

    const [interestModalOpen, setInterestModalOpen] = useState(false);
    const openInterestModal = useCallback(() => setInterestModalOpen(true), []);

    const handleInterestsSaved = useCallback(
      (_interests: UserInterest[]) => {
        refresh();
        setInterestModalOpen(false);
      },
      [refresh]
    );

    const handleShare = useCallback(
      (postId: string) => {
        const post = posts.find(p => p.id === postId);
        setSelectedPostId(postId);
        setSelectedPostCaption(post?.caption);
        setShareModalOpen(true);
      },
      [posts]
    );

    const handleLike = useCallback(
      async (postId: string) => {
        try {
          await toggleLike(postId);
        } catch {
          /* noop */
        }
      },
      [toggleLike]
    );

    const handleSave = useCallback(
      async (postId: string) => {
        try {
          await toggleSave(postId);
        } catch {
          /* noop */
        }
      },
      [toggleSave]
    );

    const handlePostHidden = useCallback((postId: string) => removePost(postId), [removePost]);

    const handleLoadMore = useCallback(() => {
      if (!loading && hasMore) fetchPosts(page + 1, false);
    }, [loading, hasMore, fetchPosts, page]);

    // ── Skeletons ─────────────────────────────────────────────────────────────
    const PostSkeleton = () => (
      <article className="bg-card max-w-[470px] max-h-[390px] rounded-xl shadow-sm w-full mx-auto border border-border overflow-hidden mb-6 animate-pulse">
        <div className="p-4 pb-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-muted shrink-0" />
              <div className="flex flex-col gap-1.5">
                <div className="h-4 w-24 bg-muted rounded" />
                <div className="h-3 w-20 bg-muted rounded" />
              </div>
            </div>
            <div className="h-8 w-16 bg-muted rounded-lg" />
          </div>
        </div>
        <div className="relative mt-4">
          <div className="w-full aspect-square bg-muted" />
        </div>
        <div className="px-4 pt-3 space-y-2">
          <div className="h-3 w-full bg-muted rounded" />
          <div className="h-3 w-3/4 bg-muted rounded" />
        </div>
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-5 w-12 bg-muted rounded" />
              ))}
              <div className="h-5 w-5 bg-muted rounded" />
            </div>
            <div className="h-5 w-5 bg-muted rounded" />
          </div>
        </div>
      </article>
    );

    const FeedSkeleton = () => (
      <div className="space-y-6 w-full">
        {Array.from({ length: 3 }).map((_, i) => (
          <PostSkeleton key={i} />
        ))}
      </div>
    );

    const emptyStateConfig = useMemo(() => {
      switch (feedType) {
        case 'following':
          return {
            icon: <Users className="w-16 h-16 text-muted-foreground" />,
            title: 'No posts in your feed',
            description: 'Follow people to see their posts here',
            actionText: 'Discover People',
            actionHref: '/social/discover',
          };
        case 'explore':
          return {
            icon: <Compass className="w-16 h-16 text-muted-foreground" />,
            title: 'No posts to explore',
            description: 'Check back later for new content',
            actionText: 'Refresh',
            onAction: refresh,
          };
        case 'personalized':
          return {
            icon: <Sparkles className="w-16 h-16 text-muted-foreground" />,
            title: 'No personalized posts yet',
            description: 'Set your interests to see content tailored for you',
            actionText: 'Set Interests',
            onAction: openInterestModal,
          };
        case 'user':
          return {
            icon: <Plus className="w-16 h-16 text-muted-foreground" />,
            title: 'No posts yet',
            description: 'Share your first post with the community',
            actionText: 'Create Post',
            onAction: handleCreatePost,
          };
        default:
          return {
            icon: <Users className="w-16 h-16 text-muted-foreground" />,
            title: 'No posts available',
            description: 'Check back later',
          };
      }
    }, [feedType, refresh, handleCreatePost, openInterestModal]);

    return (
      <div className={`max-w-2xl mx-auto ${className}`}>
        {/* ── People search (following tab only) ────────────────────────────── */}
        {feedType === 'following' && (
          <div className="p-4 bg-card border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                value={peopleQuery}
                onChange={e => setPeopleQuery(e.target.value)}
                placeholder="Search people..."
                className="w-full pl-10 pr-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div className="mt-3 space-y-3">
              {peopleSearching ? (
                <div className="flex justify-center py-6">
                  <LoadingSpinner size="md" />
                </div>
              ) : peopleResults.length > 0 ? (
                peopleResults.map(u => {
                  const { following: isFollowing, requested: isRequested } = getState(u.id, u);
                  const isBusy = !!followLoading[u.id];
                  return (
                    <div
                      key={u.id}
                      className="bg-card rounded-lg border border-border p-3 flex items-center space-x-3"
                    >
                      <button onClick={() => handleUserClick(u.id)} className="flex-shrink-0">
                        <div className="relative w-12 h-12">
                          {u.image ? (
                            <Image
                              src={u.image}
                              alt={`${u.firstName} ${u.lastName}`}
                              fill
                              className="rounded-full object-cover"
                              sizes="48px"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                              <span className=" text-primary dark:text-white font-semibold text-sm">
                                {u.firstName?.[0]}
                                {u.lastName?.[0]}
                              </span>
                            </div>
                          )}
                        </div>
                      </button>
                      <div className="flex-1 min-w-0">
                        <button onClick={() => handleUserClick(u.id)} className="text-left">
                          <div className="font-medium text-card-foreground truncate">
                            {u.firstName} {u.lastName}
                          </div>
                          <div className="text-sm text-muted-foreground">@{u.username}</div>
                        </button>
                      </div>
                      <div>
                        {isFollowing ? (
                          <button
                            onClick={() => handleFollowToggle(u.id, u.username)}
                            disabled={isBusy}
                            className={`px-3 py-1 rounded-md font-medium transition active:scale-95 bg-muted/5 text-muted-foreground hover:bg-muted/10 ${isBusy ? 'opacity-60' : ''}`}
                          >
                            {isBusy ? (
                              <LoadingSpinner size="sm" />
                            ) : (
                              <>
                                <Check className="w-4 h-4 mr-2 inline" />
                                Following
                              </>
                            )}
                          </button>
                        ) : isRequested ? (
                          <button
                            onClick={() => handleFollowToggle(u.id, u.username)}
                            disabled={isBusy}
                            className={`px-3 py-1 rounded-md font-medium transition active:scale-95 bg-muted/5 text-muted-foreground hover:bg-muted/10 ${isBusy ? 'opacity-60' : ''}`}
                          >
                            {isBusy ? <LoadingSpinner size="sm" /> : 'Requested'}
                          </button>
                        ) : (
                          <button
                            onClick={() => handleFollowToggle(u.id, u.username)}
                            disabled={isBusy}
                            className={`px-3 py-1 rounded-md font-medium transition active:scale-95 bg-primary text-primary-foreground hover:bg-primary/90 ${isBusy ? 'opacity-60' : ''}`}
                          >
                            {isBusy ? (
                              <LoadingSpinner size="sm" />
                            ) : (
                              <>
                                <UserPlus className="w-4 h-4 mr-2 inline" />
                                Follow
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : peopleHasSearched ? (
                <div className="bg-card rounded-xl shadow-sm border border-border p-6 text-center">
                  <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-card-foreground mb-1">
                    No users found
                  </h3>
                  <p className="text-muted-foreground">Try searching with different keywords</p>
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* ── Feed list ─────────────────────────────────────────────────────── */}
        <div className="md:p-4">
          {loading && posts.length === 0 && <FeedSkeleton />}

          {posts.length > 0 && (
            <InfiniteScroll
              hasMore={hasMore}
              loadMore={handleLoadMore}
              loading={loading}
              threshold={300}
            >
              <div className="space-y-6">
                {posts.map((item: any) => {
                  // ── Story card ─────────────────────────────────────────────
                  if (item.isStory) {
                    const story = item.stories?.[0];
                    if (!story) return null;

                    const storyPost: Post = {
                      id: story.id,
                      caption: `Story by @${item.user.username}`,
                      mediaUrls: [story.mediaUrl],
                      mediaTypes: [story.mediaType || 'image'],
                      aspectRatios: [],
                      commentsCount: story.commentsCount ?? 0,
                      commentsDisabled: story.commentsDisabled ?? false,
                      createdAt: story.createdAt,
                      hideLikes: false,
                      isArchived: false,
                      isFollowing: item.isFollowing,
                      isLiked: story.isLiked ?? false,
                      isReposted: story.isReposted ?? false,
                      isSaved: story.isSaved ?? false,
                      isStory: true,
                      likesCount: story.likesCount ?? 0,
                      location: undefined,
                      repostsCount: story.repostsCount ?? 0,
                      sharesCount: story.sharesCount ?? 0,
                      tags: [],
                      updatedAt: story.createdAt,
                      visibility: 'public' as 'public',
                      user: item.user,
                      userId: item.user.id,
                    };

                    const storyFollowState = getState(item.user.id, {
                      isFollowing: item.isFollowing ?? false,
                      isRequested: item.isRequested ?? false,
                    });

                    return (
                      <div
                        className="max-w-117.5 w-full mx-auto mb-6 rounded-xl overflow-hidden border-2 border-input"
                        key={`story-${story.id}`}
                      >
                        <Suspense fallback={<PostSkeleton />}>
                          <PostCard
                            post={storyPost}
                            onLike={handleLike}
                            onSave={handleSave}
                            onComment={handleComment}
                            onToggleComments={handleComment}
                            onShare={handleShare}
                            onRepost={handleRepost}
                            onUserClick={handleUserClick}
                            isFollowing={storyFollowState.following}
                            isRequested={storyFollowState.requested}
                            isFollowLoading={!!followLoading[item.user.id]}
                            onFollowToggle={uid => handleFollowToggle(uid, item.user.username)}
                            onHidden={handlePostHidden}
                            onStoryPostClick={handleOpenStoryModal}
                            isCommentsOpen={openCommentsPostId === storyPost.id}
                          />
                        </Suspense>
                        {openCommentsPostId === storyPost.id && (
                          <InlineComments
                            storyId={storyPost.id}
                            mode="story"
                            onClose={() => setOpenCommentsPostId(null)}
                            onUserClick={handleUserClick}
                            onCommentCountChange={delta =>
                              handleCommentCountChange(storyPost.id, delta)
                            }
                            disabled={storyPost.commentsDisabled ?? false}
                            className="-mt-6"
                          />
                        )}
                      </div>
                    );
                  }

                  // ── Regular post card ──────────────────────────────────────
                  const post = item;
                  const hasMedia = Array.isArray(post.mediaUrls) && post.mediaUrls.length > 0;
                  const isOpen = openCommentsPostId === post.id;

                  const postFollowState = getState(post.user.id, {
                    isFollowing: post.isFollowing ?? false,
                    isRequested: post.isRequested ?? false, // ← correct
                  });

                  return (
                    <div
                      key={post.id}
                      className={cn(
                        'max-w-117.5 w-full mx-auto mb-6 rounded-xl overflow-hidden',
                        !hasMedia ? 'border-2 border-emerald-500' : 'border border-border'
                      )}
                    >
                      <Suspense fallback={<PostSkeleton />}>
                        <PostCard
                          post={post}
                          onPostClick={clickedPost => {
                            setPostModalPost(clickedPost);
                            setPostModalOpen(true);
                          }}
                          onLike={handleLike}
                          onSave={handleSave}
                          onComment={handleComment}
                          onToggleComments={handleComment}
                          onShare={handleShare}
                          onRepost={handleRepost}
                          onUserClick={handleUserClick}
                          isFollowing={postFollowState.following}
                          isRequested={postFollowState.requested}
                          isFollowLoading={!!followLoading[post.user.id]}
                          onFollowToggle={uid => handleFollowToggle(uid, post.user.username)}
                          onHidden={handlePostHidden}
                          isCommentsOpen={isOpen}
                          onStoryPostClick={
                            post.user?.hasStory ? () => handleOpenStoryByUser(post) : undefined
                          }
                          onUpdatePost={(postId, updated) => updatePost(postId, updated)}
                          onDeletePost={handlePostHidden}
                        />
                      </Suspense>
                      {isOpen && (
                        <InlineComments
                          postId={post.id}
                          onClose={() => setOpenCommentsPostId(null)}
                          onUserClick={handleUserClick}
                          onCommentCountChange={delta => handleCommentCountChange(post.id, delta)}
                          disabled={post.commentsDisabled ?? false}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </InfiniteScroll>
          )}

          {/* ── Empty / error states ──────────────────────────────────────── */}
          {!loading && posts.length === 0 && (
            <>
              {error ? (
                <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-8 text-center">
                  <p className="text-destructive font-medium mb-4">Failed to load posts: {error}</p>
                  <button
                    onClick={refresh}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              ) : categoryFilter ? (
                <div className="flex flex-col items-center justify-center py-16 px-4">
                  <div className="w-20 h-20 bg-muted/30 rounded-full flex items-center justify-center mb-4">
                    <Compass className="w-10 h-10 text-muted-foreground/40" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    No posts in this category
                  </h3>
                  <p className="text-sm text-muted-foreground text-center max-w-sm">
                    Try selecting a different category or check back later for new content
                  </p>
                </div>
              ) : (
                <EmptyState {...emptyStateConfig} />
              )}
            </>
          )}
        </div>

        {/* ── Modals ────────────────────────────────────────────────────────── */}
        {interestModalOpen && (
          <InterestModal
            isOpen={interestModalOpen}
            onClose={() => setInterestModalOpen(false)}
            onSave={handleInterestsSaved}
          />
        )}

        {selectedPostId && (
          <ShareModal
            isOpen={shareModalOpen}
            onClose={() => setShareModalOpen(false)}
            postId={selectedPostId}
            postCaption={selectedPostCaption}
          />
        )}

        {postModalOpen && postModalPost && (
          <PostViewerModal
            post={postModalPost}
            onClose={() => {
              setPostModalOpen(false);
              setPostModalPost(null);
            }}
            onLike={handleLike}
            onShare={handleShare}
            onDeletePost={handlePostHidden}
          />
        )}

        {storyModalOpen && storyModalPost && (
          <StoryViewerModal
            post={storyModalPost}
            onClose={() => {
              setStoryModalOpen(false);
              setStoryModalPost(null);
            }}
            onLike={handleLike}
            onShare={handleShare}
            onDeletePost={handlePostHidden}
            isStory={true}
            storyIds={[storyModalPost.id]}
          />
        )}
      </div>
    );
  }
);

SocialFeed.displayName = 'SocialFeed';
export default SocialFeed;
