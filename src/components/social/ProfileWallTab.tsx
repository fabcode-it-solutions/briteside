/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useCallback, useEffect } from 'react';
import {
  Send,
  Loader2,
  X,
  Trash2,
  Check,
  MessageSquare,
  Heart,
  Share,
  Repeat2,
  Bookmark,
} from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/TextArea';
import { useAuth } from '@/contexts/AuthContext';
import { useWallApi, WallPost } from '@/hooks/useProfileWall';
import ConfirmationModal from '../common/ConfirmationModal';
import { formatRelativeTime } from '@/lib/formatTime';
import InfiniteScroll from './InfiniteScroll';
import { Badge } from '../ui/Badge';
import { useRouter } from 'next/navigation';
import InlineComments from './InlineComments';
import { useSocialApi } from '@/hooks/useSocialApi';
import ShareModal from './ShareModal';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ProfileWallTabProps {
  username: string;
  isOwnProfile: boolean;
  onPostDeleted?: (postId: string) => void;
  profileUser?: {
    id: string;
    firstName?: string;
    lastName?: string;
    username?: string;
    image?: string;
    name?: string;
    avatarUrl?: string;
  };
}

interface PendingAction {
  postId: string;
  type: 'approve' | 'reject' | 'delete' | 'author-delete';
}

interface EngagementState {
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  repostsCount: number;
  isLiked: boolean;
  isSaved: boolean;
  isReposted: boolean;
}

// Numeric-only keys of EngagementState for counter updates
type EngagementCounterField = 'likesCount' | 'commentsCount' | 'sharesCount' | 'repostsCount';

// StatusPost shape returned by useWallApi (extend with engagement flags)
interface StatusPostWithEngagement {
  id: string;
  caption?: string;
  createdAt: string;
  likesCount?: number;
  commentsCount?: number;
  sharesCount?: number;
  repostsCount?: number;
  isLiked?: boolean;
  isSaved?: boolean;
  isReposted?: boolean;
  user?: {
    firstName: string;
    lastName: string;
    username: string;
    image?: string;
  };
}

// ─── Reusable engagement bar ──────────────────────────────────────────────────

interface EngagementBarProps {
  postId: string;
  eng: EngagementState;
  isCommentsOpen: boolean;
  onLike: (id: string) => void;
  onComment: (id: string) => void;
  onRepost: (id: string) => void;
  onShare: (id: string) => void;
  onSave: (id: string) => void;
}

const EngagementBar = React.memo<EngagementBarProps>(
  ({ postId, eng, isCommentsOpen, onLike, onComment, onRepost, onShare, onSave }) => (
    <div className="flex items-center gap-5 pt-2 border-t border-border mt-2">
      {/* Like */}
      <button
        onClick={() => onLike(postId)}
        className={`flex items-center gap-1.5 text-sm transition-colors ${
          eng.isLiked ? 'text-green-500' : 'text-muted-foreground hover:text-green-500'
        }`}
        aria-label={eng.isLiked ? 'Unlike' : 'Like'}
      >
        <Heart className={`h-4 w-4 ${eng.isLiked ? 'fill-green-500' : ''}`} />
        <span>{eng.likesCount}</span>
      </button>

      {/* Comment */}
      <button
        onClick={() => onComment(postId)}
        className={`flex items-center gap-1.5 text-sm transition-colors ${
          isCommentsOpen ? 'text-primary' : 'text-muted-foreground hover:text-primary'
        }`}
        aria-label="Toggle comments"
      >
        <MessageSquare className="h-4 w-4" />
        <span>{eng.commentsCount}</span>
      </button>

      {/* Repost */}
      <button
        onClick={() => onRepost(postId)}
        className={`flex items-center gap-1.5 text-sm transition-colors ${
          eng.isReposted ? 'text-primary' : 'text-muted-foreground hover:text-primary'
        }`}
        aria-label={eng.isReposted ? 'Remove repost' : 'Repost'}
      >
        <Repeat2 className="h-4 w-4" />
        <span>{eng.repostsCount}</span>
      </button>

      {/* Share */}
      <button
        onClick={() => onShare(postId)}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover: text-primary dark:text-white transition-colors"
        aria-label="Share"
      >
        <Share className="h-4 w-4" />
        <span>{eng.sharesCount}</span>
      </button>

      {/* Save — right aligned */}
      <button
        onClick={() => onSave(postId)}
        className={`flex items-center gap-1.5 text-sm transition-colors ml-auto ${
          eng.isSaved ? 'text-primary' : 'text-muted-foreground hover:text-primary'
        }`}
        aria-label={eng.isSaved ? 'Unsave' : 'Save'}
      >
        <Bookmark className={`h-4 w-4 ${eng.isSaved ? 'fill-primary' : ''}`} />
      </button>
    </div>
  )
);
EngagementBar.displayName = 'EngagementBar';

// ─── Main component ───────────────────────────────────────────────────────────

const ProfileWallTab = React.memo<ProfileWallTabProps>(
  ({ username, isOwnProfile, profileUser, onPostDeleted }) => {
    const router = useRouter();
    const { user } = useAuth();

    const {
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
    } = useWallApi();

    const { likePost, savePost, repostPost } = useSocialApi();

    // ── Local state ───────────────────────────────────────────────────────────
    const [wallMessage, setWallMessage] = useState('');
    const [page, setPage] = useState(1);
    const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
    const [shareModalPostId, setShareModalPostId] = useState<string | null>(null);
    const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(null);
    const [engagementState, setEngagementState] = useState<Record<string, EngagementState>>({});
    const [statusEng, setStatusEng] = useState<EngagementState | null>(null);

    // ── Handlers (defined before return to avoid hoisting issues) ─────────────

    const handlePost = useCallback(async () => {
      if (!wallMessage.trim() || posting) return;
      try {
        await postOnWall(username, wallMessage.trim());
        setWallMessage('');
      } catch {
        // error handled by hook
      }
    }, [wallMessage, posting, postOnWall, username]);

    // ── Effects ───────────────────────────────────────────────────────────────

    useEffect(() => {
      getWallPosts(username, 1);
    }, [username, getWallPosts]);

    // Seed status post engagement from API
    useEffect(() => {
      if (!statusPost) return;

      const sp = statusPost as StatusPostWithEngagement;

      setStatusEng(prev => {
        if (prev) return prev;
        return {
          likesCount: Number(sp.likesCount ?? 0),
          commentsCount: Number(sp.commentsCount ?? 0),
          sharesCount: Number(sp.sharesCount ?? 0),
          repostsCount: Number(sp.repostsCount ?? 0),
          isLiked: Boolean(sp.isLiked),
          isSaved: Boolean(sp.isSaved),
          isReposted: Boolean(sp.isReposted),
        };
      });
    }, [statusPost]);

    // Seed wall post engagement
    useEffect(() => {
      if (!wallPosts.length) return;
      setEngagementState(prev => {
        const next = { ...prev };
        wallPosts.forEach(wp => {
          const key = wp.postId ?? wp.id;
          if (!key) return;
          if (next[key]) return;
          next[key] = {
            likesCount: wp.likesCount ?? 0,
            commentsCount: wp.commentsCount ?? 0,
            sharesCount: wp.sharesCount ?? 0,
            repostsCount: wp.repostsCount ?? 0,
            isLiked: wp.isLiked ?? false,
            isSaved: wp.isSaved ?? false,
            isReposted: wp.isReposted ?? false,
          };
        });
        return next;
      });
    }, [wallPosts]);

    // ── Helpers ───────────────────────────────────────────────────────────────

    const resolveAuthor = useCallback(
      (post: WallPost) => {
        if (post.author) return post.author;
        if (user && post.authorId === user.id) {
          return {
            id: user.id,
            firstName: user.firstName,
            lastName: user.lastName,
            username: user.username,
            image: user.image,
          };
        }
        if (profileUser && post.authorId === profileUser.id) {
          return {
            id: profileUser.id,
            firstName: profileUser.firstName ?? profileUser.name ?? 'Unknown',
            lastName: profileUser.lastName ?? '',
            username: profileUser.username ?? '',
            image: profileUser.image ?? profileUser.avatarUrl,
          };
        }
        return null;
      },
      [user, profileUser]
    );

    const getInitials = (firstName: string, lastName: string) =>
      `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase();

    // ── Generic optimistic engagement updater ─────────────────────────────────

    const optimisticUpdate = useCallback(
      (
        setter: React.Dispatch<React.SetStateAction<EngagementState | null>>,
        field: 'isLiked' | 'isSaved' | 'isReposted',
        counterField?: EngagementCounterField
      ) => {
        setter(prev => {
          if (!prev) return prev;
          const toggled = !prev[field];
          const update: Partial<EngagementState> = { [field]: toggled };
          if (counterField !== undefined) {
            update[counterField] = toggled
              ? prev[counterField] + 1
              : Math.max(0, prev[counterField] - 1);
          }
          return { ...prev, ...update };
        });
      },
      []
    );

    const optimisticMapUpdate = useCallback(
      (
        postId: string,
        field: 'isLiked' | 'isSaved' | 'isReposted',
        counterField?: EngagementCounterField
      ) => {
        setEngagementState(prev => {
          const cur = prev[postId];
          if (!cur) return prev;
          const toggled = !cur[field];
          const update: Partial<EngagementState> = { [field]: toggled };
          if (counterField !== undefined) {
            update[counterField] = toggled
              ? cur[counterField] + 1
              : Math.max(0, cur[counterField] - 1);
          }
          return { ...prev, [postId]: { ...cur, ...update } };
        });
      },
      []
    );

    // ── Status post engagement handlers ───────────────────────────────────────

    const handleStatusLike = useCallback(
      async (postId: string) => {
        optimisticUpdate(setStatusEng, 'isLiked', 'likesCount');
        try {
          await likePost(postId);
        } catch {
          optimisticUpdate(setStatusEng, 'isLiked', 'likesCount');
        }
      },
      [likePost, optimisticUpdate]
    );

    const handleStatusSave = useCallback(
      async (postId: string) => {
        optimisticUpdate(setStatusEng, 'isSaved');
        try {
          await savePost(postId);
        } catch {
          optimisticUpdate(setStatusEng, 'isSaved');
        }
      },
      [savePost, optimisticUpdate]
    );

    const handleStatusRepost = useCallback(
      async (postId: string) => {
        optimisticUpdate(setStatusEng, 'isReposted', 'repostsCount');
        try {
          await repostPost(postId);
        } catch {
          optimisticUpdate(setStatusEng, 'isReposted', 'repostsCount');
        }
      },
      [repostPost, optimisticUpdate]
    );

    const handleStatusShare = useCallback((postId: string) => {
      setShareModalPostId(postId);
    }, []);

    const handleStatusComment = useCallback((postId: string) => {
      setOpenCommentsPostId(prev => (prev === postId ? null : postId));
    }, []);

    // ── Wall post engagement handlers ─────────────────────────────────────────

    const handleWallPostLike = useCallback(
      async (postId: string) => {
        optimisticMapUpdate(postId, 'isLiked', 'likesCount');
        try {
          await likePost(postId);
        } catch {
          optimisticMapUpdate(postId, 'isLiked', 'likesCount');
        }
      },
      [likePost, optimisticMapUpdate]
    );

    const handleWallPostSave = useCallback(
      async (postId: string) => {
        optimisticMapUpdate(postId, 'isSaved');
        try {
          await savePost(postId);
        } catch {
          optimisticMapUpdate(postId, 'isSaved');
        }
      },
      [savePost, optimisticMapUpdate]
    );

    const handleWallPostRepost = useCallback(
      async (postId: string) => {
        optimisticMapUpdate(postId, 'isReposted', 'repostsCount');
        try {
          await repostPost(postId);
        } catch {
          optimisticMapUpdate(postId, 'isReposted', 'repostsCount');
        }
      },
      [repostPost, optimisticMapUpdate]
    );

    const handleWallPostShare = useCallback((postId: string) => setShareModalPostId(postId), []);
    const handleWallPostComment = useCallback(
      (postId: string) => setOpenCommentsPostId(prev => (prev === postId ? null : postId)),
      []
    );
    const handleUserClick = useCallback((id: string) => router.push(`/profile/${id}`), [router]);

    // ── Moderation ────────────────────────────────────────────────────────────

    const openApprove = useCallback(
      (id: string) => setPendingAction({ postId: id, type: 'approve' }),
      []
    );
    const openReject = useCallback(
      (id: string) => setPendingAction({ postId: id, type: 'reject' }),
      []
    );
    const openDelete = useCallback(
      (id: string) => setPendingAction({ postId: id, type: 'delete' }),
      []
    );
    const openAuthorDelete = useCallback(
      (id: string) => setPendingAction({ postId: id, type: 'author-delete' }),
      []
    );
    const closeModal = useCallback(() => setPendingAction(null), []);

    const handleConfirm = useCallback(async () => {
      if (!pendingAction) return;
      const { postId, type } = pendingAction;
      try {
        if (type === 'author-delete') await deleteWallPost(postId);
        else if (type === 'delete') await moderateWallPost(postId, 'rejected');
        else await moderateWallPost(postId, type === 'approve' ? 'approved' : 'rejected');
        if (['delete', 'author-delete', 'reject'].includes(type)) onPostDeleted?.(postId);
      } finally {
        setPendingAction(null);
      }
    }, [pendingAction, moderateWallPost, deleteWallPost, onPostDeleted]);

    const handleLoadMore = useCallback(async () => {
      if (loading || !pagination?.hasMore) return;
      const next = page + 1;
      await getWallPosts(username, next);
      setPage(next);
    }, [loading, pagination?.hasMore, page, username, getWallPosts]);

    // ── Derived ───────────────────────────────────────────────────────────────

    const approvedPosts = wallPosts.filter(p => p.status === 'approved');
    const ownerPendingPosts = isOwnProfile
      ? wallPosts.filter(p => p.status === 'pending' && p.authorId !== user?.id)
      : [];
    const myPendingPosts = !isOwnProfile
      ? wallPosts.filter(p => p.status === 'pending' && p.authorId === user?.id)
      : [];

    const modalConfig = pendingAction
      ? pendingAction.type === 'approve'
        ? {
            title: 'Approve post?',
            message: 'This post will become visible on your wall.',
            confirmButtonText: 'Approve',
            variant: 'info' as const,
          }
        : pendingAction.type === 'reject'
          ? {
              title: 'Reject post?',
              message: 'This post will be removed.',
              confirmButtonText: 'Reject',
              variant: 'warning' as const,
            }
          : pendingAction.type === 'author-delete'
            ? {
                title: 'Delete your post?',
                message: 'Your pending post will be permanently deleted.',
                confirmButtonText: 'Delete',
                variant: 'danger' as const,
              }
            : {
                title: 'Remove post?',
                message: 'This post will be permanently removed from your wall.',
                confirmButtonText: 'Remove',
                variant: 'danger' as const,
              }
      : null;

    // ── Render ────────────────────────────────────────────────────────────────

    return (
      <div className="space-y-6">
        {/* Confirmation modal */}
        {modalConfig && (
          <ConfirmationModal
            isOpen={!!pendingAction}
            onClose={closeModal}
            onConfirm={handleConfirm}
            title={modalConfig.title}
            message={modalConfig.message}
            confirmButtonText={modalConfig.confirmButtonText}
            variant={modalConfig.variant}
          />
        )}

        {/* Share modal */}
        {shareModalPostId && (
          <ShareModal
            isOpen={!!shareModalPostId}
            onClose={() => setShareModalPostId(null)}
            postId={shareModalPostId}
          />
        )}

        {/* Error banner */}
        {error && (
          <div className="flex items-center justify-between gap-2 px-4 py-2 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20">
            <span>{error}</span>
            <button onClick={clearError} aria-label="Dismiss error">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Write on wall (visitors only) */}
        {!isOwnProfile && (
          <Card>
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-1">Write on their wall</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Leave a kind message — it&rsquo;ll appear after approval.
              </p>
              <div className="space-y-3">
                <Textarea
                  placeholder="Share something positive…"
                  value={wallMessage}
                  onChange={e => setWallMessage(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && e.ctrlKey) handlePost();
                  }}
                  className="min-h-[100px]"
                  maxLength={280}
                  disabled={posting}
                />
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">
                    {wallMessage.length}/280 · Ctrl+Enter to post
                  </span>
                  <Button onClick={handlePost} disabled={!wallMessage.trim() || posting}>
                    {posting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Posting…
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Post
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* My pending posts */}
        {myPendingPosts.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              Your Pending Posts <Badge variant="secondary">{myPendingPosts.length}</Badge>
            </h3>
            {myPendingPosts.map(post => {
              const author = resolveAuthor(post);
              const isModerating = moderatingIds.has(post.id);
              return (
                <Card key={post.id} className="border-blue-500/30 bg-blue-500/5">
                  <CardContent className="pt-6">
                    <div className="flex gap-3">
                      <Avatar
                        className="h-10 w-10 shrink-0 cursor-pointer"
                        onClick={() => author && router.push(`/profile/${author.username}`)}
                      >
                        {author?.image && (
                          <AvatarImage src={author.image} alt={`${author.firstName}`} />
                        )}
                        <AvatarFallback>
                          {author ? getInitials(author.firstName, author.lastName) : '?'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div
                          className="flex items-center gap-2 mb-1 cursor-pointer"
                          onClick={() => author && router.push(`/profile/${author.username}`)}
                        >
                          {author ? (
                            <>
                              <span className="font-semibold text-sm">
                                {author.firstName} {author.lastName}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                @{author.username}
                              </span>
                            </>
                          ) : (
                            <span className="text-xs text-muted-foreground">Unknown user</span>
                          )}
                          <span className="text-xs text-muted-foreground shrink-0">
                            {formatRelativeTime(post.createdAt)}
                          </span>
                          <Badge variant="outline" className="text-xs ml-auto">
                            Awaiting approval
                          </Badge>
                        </div>
                        <p className="text-sm mb-3 text-foreground break-words">{post.content}</p>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => openAuthorDelete(post.id)}
                          disabled={isModerating}
                          className="h-8"
                        >
                          {isModerating ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <>
                              <Trash2 className="h-3 w-3 mr-1" />
                              Delete
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Owner moderation queue */}
        {isOwnProfile && ownerPendingPosts.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              Pending Approval <Badge variant="secondary">{ownerPendingPosts.length}</Badge>
            </h3>
            {ownerPendingPosts.map(post => {
              const author = resolveAuthor(post);
              const isModerating = moderatingIds.has(post.id);
              return (
                <Card key={post.id} className="border-yellow-500/50 bg-yellow-500/5">
                  <CardContent className="pt-6">
                    <div className="flex gap-3">
                      <Avatar
                        className="h-10 w-10 shrink-0 cursor-pointer"
                        onClick={() => author && router.push(`/profile/${author.username}`)}
                      >
                        {author?.image && (
                          <AvatarImage src={author.image} alt={`${author.firstName}`} />
                        )}
                        <AvatarFallback>
                          {author ? getInitials(author.firstName, author.lastName) : '?'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div
                          className="flex items-center gap-2 mb-1 cursor-pointer"
                          onClick={() => author && router.push(`/profile/${author.username}`)}
                        >
                          {author ? (
                            <>
                              <span className="font-semibold text-sm">
                                {author.firstName} {author.lastName}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                @{author.username}
                              </span>
                            </>
                          ) : (
                            <span className="text-xs text-muted-foreground">Unknown user</span>
                          )}
                          <span className="text-xs text-muted-foreground shrink-0">
                            {formatRelativeTime(post.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm mb-3 text-foreground break-words">{post.content}</p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => openApprove(post.id)}
                            disabled={isModerating}
                            className="h-8"
                          >
                            {isModerating ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <>
                                <Check className="h-3 w-3 mr-1" />
                                Approve
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => openReject(post.id)}
                            disabled={isModerating}
                            className="h-8"
                          >
                            <Trash2 className="h-3 w-3 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Approved wall posts */}
        {loading && approvedPosts.length === 0 ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <div className="flex gap-3 animate-pulse">
                    <div className="h-10 w-10 rounded-full bg-muted shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-32" />
                      <div className="h-4 bg-muted rounded w-full" />
                      <div className="h-4 bg-muted rounded w-3/4" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : approvedPosts.length > 0 ? (
          <InfiniteScroll
            hasMore={pagination?.hasMore ?? false}
            loadMore={handleLoadMore}
            loading={loading}
            threshold={300}
          >
            <div className="space-y-4">
              {approvedPosts.map(post => {
                const author = resolveAuthor(post);
                const isModerating = moderatingIds.has(post.id);
                const engKey = post.postId ?? post.id;
                const eng = engagementState[engKey] ?? null;
                const isCommentsOpen = openCommentsPostId === engKey;

                return (
                  <Card key={post.id}>
                    <CardContent className="pt-6">
                      <div className="flex gap-3">
                        <Avatar
                          className="h-10 w-10 shrink-0 cursor-pointer"
                          onClick={() => author && router.push(`/profile/${author.username}`)}
                        >
                          {author?.image && (
                            <AvatarImage src={author.image} alt={`${author.firstName}`} />
                          )}
                          <AvatarFallback>
                            {author ? getInitials(author.firstName, author.lastName) : '?'}
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 min-w-0">
                          <div
                            className="flex items-center gap-2 mb-1 cursor-pointer"
                            onClick={() => author && router.push(`/profile/${author.username}`)}
                          >
                            {author ? (
                              <>
                                <span className="font-semibold text-sm">
                                  {author.firstName} {author.lastName}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                  @{author.username}
                                </span>
                              </>
                            ) : (
                              <span className="text-sm font-semibold text-muted-foreground">
                                Unknown user
                              </span>
                            )}
                            <span className="text-xs text-muted-foreground shrink-0">
                              {formatRelativeTime(post.createdAt)}
                            </span>
                          </div>

                          <p className="text-sm text-foreground break-words mb-3">{post.content}</p>

                          {eng ? (
                            <EngagementBar
                              postId={engKey}
                              eng={eng}
                              isCommentsOpen={isCommentsOpen}
                              onLike={handleWallPostLike}
                              onComment={handleWallPostComment}
                              onRepost={handleWallPostRepost}
                              onShare={handleWallPostShare}
                              onSave={handleWallPostSave}
                            />
                          ) : (
                            <div className="flex items-center gap-4 pt-2 border-t border-border mt-2">
                              <span className="text-xs text-muted-foreground italic">
                                Engagement not available for this post
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Owner delete */}
                        {isOwnProfile && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDelete(post.id)}
                            disabled={isModerating}
                            className="shrink-0 self-start text-muted-foreground hover:text-destructive"
                          >
                            {isModerating ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                      </div>

                      {isCommentsOpen && (
                        <div className="mt-4 pt-4">
                          <InlineComments
                            fullPageMode
                            postId={engKey}
                            onClose={() => setOpenCommentsPostId(null)}
                            onUserClick={handleUserClick}
                            disabled={false}
                          />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </InfiniteScroll>
        ) : null}

        {/* Empty state */}
        {!loading && approvedPosts.length === 0 && !statusPost && (
          <Card>
            <CardContent className="py-12 flex flex-col items-center text-center gap-3">
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                <MessageSquare className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-sm">No wall posts yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {isOwnProfile
                    ? 'When someone writes on your wall, their messages will appear here.'
                    : 'Be the first to leave a kind message on their wall!'}
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }
);

ProfileWallTab.displayName = 'ProfileWallTab';
export default ProfileWallTab;
