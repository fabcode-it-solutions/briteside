/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useCallback, useMemo, useRef, Suspense, useEffect } from 'react';
import {
  Heart,
  MessageSquare,
  Share,
  Bookmark,
  UserCheck,
  Repeat2,
  Lock,
  Users,
  Pencil,
  Eye,
  EyeOff,
  MessageCircle,
  MessageCircleOff,
  Trash2,
  Loader2,
} from 'lucide-react';
import Image from 'next/image';
import type { Post, InterestCategory } from '@/types/social';
import { ReportMenu } from '../ui/ReportMenu';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { useToast } from '@/contexts/ToastContext';
import SwiperSliderPost from '../ui/SwiperSliderPost';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/Dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../ui/Dialog';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogHeader,
  AlertDialogContent,
  AlertDialogAction,
  AlertDialogTitle,
  AlertDialogFooter,
  AlertDialogDescription,
} from '../ui/AlertDialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { Badge } from '../ui/Badge';
import MentionInputDynamic from '../social/MentionInput';
import { MapPin } from 'lucide-react';
import { useSocialApi } from '@/hooks/useSocialApi';
import { formatRelativeTime } from '@/lib/formatTime';
import { apiClient } from '@/lib/api-client';

interface PostCardProps {
  post: Post;
  hideActions?: boolean;
  onPostClick?: (post: Post) => void;
  onLike: (postId: string) => Promise<void>;
  onSave: (postId: string) => Promise<void>;
  onComment?: (postId: string) => void;
  onToggleComments?: (postId: string) => void;
  onShare: (postId: string) => void;
  onRepost: (postId: string) => Promise<void>;
  onUserClick: (userId: string) => void;
  // ── Follow state now passed from parent ──────────────────────────────────
  isFollowing?: boolean;
  isRequested?: boolean;
  isFollowLoading?: boolean;
  onFollowToggle?: (userId: string) => void;
  // ─────────────────────────────────────────────────────────────────────────
  className?: string;
  onHidden?: (postId: string) => void;
  isHiddenContext?: boolean;
  isCommentsOpen?: boolean;
  onStoryClick?: (userId: string) => void;
  onStoryPostClick?: (post: Post) => void;
  onDeletePost?: (postId: string) => void;
  onUpdatePost?: (postId: string, updatedPost: Partial<Post>) => void;
}

// ─── PostMedia ────────────────────────────────────────────────────────────────
const PostMedia = React.memo<{
  mediaUrls: string[];
  mediaTypes: string[];
  alt: string;
}>(({ mediaUrls, mediaTypes, alt }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [errorFlags, setErrorFlags] = useState<boolean[]>([]);
  const isErrored = errorFlags[currentIndex] ?? false;

  const handlePrevious = useCallback(
    () => setCurrentIndex(prev => (prev > 0 ? prev - 1 : mediaUrls.length - 1)),
    [mediaUrls.length]
  );
  const handleNext = useCallback(
    () => setCurrentIndex(prev => (prev < mediaUrls.length - 1 ? prev + 1 : 0)),
    [mediaUrls.length]
  );

  if (mediaUrls.length === 0) return null;

  const effectiveSrc =
    !isErrored && mediaUrls[currentIndex] ? mediaUrls[currentIndex] : '/assets/images/download.png';

  return (
    <div className="relative aspect-video bg-muted group">
      {mediaTypes[currentIndex] === 'video' ? (
        <video
          src={mediaUrls[currentIndex]}
          className="w-full h-full object-cover"
          controls
          preload="metadata"
          playsInline
        />
      ) : (
        <Image
          src={effectiveSrc}
          alt={alt}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 600px"
          priority={currentIndex === 0}
          onError={() => {
            if (!isErrored) {
              setErrorFlags(prev => {
                const next = prev.length ? [...prev] : Array(mediaUrls.length).fill(false);
                if (!next[currentIndex]) next[currentIndex] = true;
                return next;
              });
            }
          }}
        />
      )}
      {mediaUrls.length > 1 && (
        <>
          <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm  text-primary dark:text-white px-3 py-1 rounded-full text-xs font-medium z-10">
            {currentIndex + 1}/{mediaUrls.length}
          </div>
          <button
            onClick={handlePrevious}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/60  text-primary dark:text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-all z-10 opacity-0 group-hover:opacity-100"
            aria-label="Previous image"
            type="button"
          >
            ←
          </button>
          <button
            onClick={handleNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-black/60  text-primary dark:text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-all z-10 opacity-0 group-hover:opacity-100"
            aria-label="Next image"
            type="button"
          >
            →
          </button>
        </>
      )}
    </div>
  );
});
PostMedia.displayName = 'PostMedia';

// ─── PostCaption ──────────────────────────────────────────────────────────────
const PostCaption = React.memo<{ caption: string; characterLimit?: number }>(
  ({ caption, characterLimit = 100 }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const shouldTruncate = caption.length > characterLimit;
    const displayText =
      isExpanded || !shouldTruncate ? caption : `${caption.slice(0, characterLimit)}...`;

    if (!caption) return null;

    return (
      <div className="p-4">
        <p className="text-card-foreground text-sm whitespace-pre-wrap">
          {displayText}
          {shouldTruncate && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="ml-1 text-muted-foreground hover:text-foreground font-medium transition-colors"
            >
              {isExpanded ? 'Show less' : 'more'}
            </button>
          )}
        </p>
      </div>
    );
  }
);
PostCaption.displayName = 'PostCaption';

// ─── PostActions ──────────────────────────────────────────────────────────────
const PostActions = React.memo<{
  post: Post;
  onLike: () => Promise<void>;
  onSave: () => Promise<void>;
  onComment?: () => void;
  onToggleComments?: () => void;
  onShare: () => void;
  onRepost: () => Promise<void>;
  isCommentsOpen?: boolean;
  localHideLikes: boolean;
  localCommentsDisabled: boolean;
}>(
  ({
    post,
    onLike,
    onSave,
    onComment,
    onToggleComments,
    onShare,
    onRepost,
    localHideLikes,
    localCommentsDisabled,
  }) => {
    const [isLiking, setIsLiking] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isReposting, setIsReposting] = useState(false);
    const toast = useToast();

    const handleLike = useCallback(async () => {
      if (isLiking) return;
      setIsLiking(true);
      try {
        await onLike();
        toast.success(post.isLiked ? 'Post unliked' : 'Post liked');
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to update like');
      } finally {
        setIsLiking(false);
      }
    }, [onLike, isLiking, post.isLiked, toast]);

    const handleSave = useCallback(async () => {
      if (isSaving) return;
      setIsSaving(true);
      try {
        await onSave();
        toast.success(post.isSaved ? 'Post unsaved' : 'Post saved');
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to update save status');
      } finally {
        setIsSaving(false);
      }
    }, [onSave, isSaving, post.isSaved, toast]);

    const handleRepost = useCallback(async () => {
      if (isReposting) return;
      setIsReposting(true);
      try {
        await onRepost();
        toast.success(post.isReposted ? 'Repost removed' : 'Post reposted');
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Failed to repost');
      } finally {
        setIsReposting(false);
      }
    }, [onRepost, isReposting, post.isReposted, toast]);

    return (
      <div className="p-4">
        <div className="flex items-center justify-between p-4 pt-3 border-t">
          <div className="flex items-center gap-4">
            <button
              onClick={handleLike}
              disabled={isLiking}
              className={`flex items-center gap-1.5 transition-colors ${
                post.isLiked ? 'text-green-500' : 'text-muted-foreground hover:text-green-500'
              } ${isLiking ? 'opacity-50' : ''}`}
              aria-label={post.isLiked ? 'Unlike post' : 'Like post'}
            >
              <Heart className={`h-5 w-5 ${post.isLiked ? 'fill-green-500' : ''}`} />
              {!localHideLikes && (
                <span className="text-sm font-medium">{post.likesCount || 0}</span>
              )}
            </button>

            <button
              onClick={() => {
                if (localCommentsDisabled) return;
                onToggleComments ? onToggleComments() : onComment ? onComment() : undefined;
              }}
              disabled={localCommentsDisabled}
              className={`flex items-center gap-1.5 transition-colors ${
                localCommentsDisabled
                  ? 'text-muted-foreground opacity-40 cursor-not-allowed pointer-events-none'
                  : 'text-muted-foreground hover: text-primary dark:text-white cursor-pointer'
              }`}
              aria-label="View comments"
              aria-disabled={localCommentsDisabled}
              title={localCommentsDisabled ? 'Comments are disabled' : 'View comments'}
            >
              <MessageSquare className="h-5 w-5" />
              <span className="text-sm font-medium">{post.commentsCount || 0}</span>
            </button>

            <button
              onClick={handleRepost}
              disabled={isReposting}
              className={`flex items-center gap-1.5 transition-all ${
                post.isReposted ? 'text-primary' : 'text-muted-foreground hover:text-primary'
              } ${isReposting ? 'opacity-50' : ''}`}
              aria-label={post.isReposted ? 'Remove repost' : 'Repost'}
            >
              <Repeat2 className={`h-5 w-5 ${isReposting ? 'animate-spin' : ''}`} />
              <span className="text-sm font-medium">{post.repostsCount || 0}</span>
            </button>

            <button
              onClick={onShare}
              className="text-muted-foreground hover: text-primary dark:text-white transition-colors"
              aria-label="Share post"
            >
              <Share className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-col items-end gap-1">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className={`transition-colors px-3 ${
                post.isSaved ? 'text-primary' : 'text-muted-foreground hover:text-primary'
              } ${isSaving ? 'opacity-50' : ''}`}
              aria-label={post.isSaved ? 'Unsave post' : 'Save post'}
            >
              <Bookmark className={`h-5 w-5 ${post.isSaved ? 'fill-primary' : ''}`} />
            </button>
            <span className="text-xs text-muted-foreground">
              {formatRelativeTime(post.createdAt)}
            </span>
          </div>
        </div>
      </div>
    );
  }
);
PostActions.displayName = 'PostActions';

// ─── StoryFooter ──────────────────────────────────────────────────────────────
const StoryFooter = React.memo<{
  post: Post;
  createdAt: string;
  onViewStory: () => void;
  onSave: () => Promise<void>;
  onRepost: () => Promise<void>;
  onShare: () => void;
  onComment: () => void;
  isCommentsOpen?: boolean;
  localHideLikes: boolean;
  localCommentsDisabled: boolean;
}>(
  ({
    post,
    createdAt,
    onShare,
    onComment,
    isCommentsOpen,
    localHideLikes,
    localCommentsDisabled,
  }) => {
    const [liked, setLiked] = useState(post.isLiked ?? false);
    const [likeCount, setLikeCount] = useState(post.likesCount ?? 0);
    const [isLiking, setIsLiking] = useState(false);
    const toast = useToast();

    useEffect(() => {
      setLiked(post.isLiked ?? false);
      setLikeCount(post.likesCount ?? 0);
    }, [post.isLiked, post.likesCount]);

    const handleLike = useCallback(
      async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (isLiking) return;
        const wasLiked = liked;
        setLiked(!wasLiked);
        setLikeCount(c => (wasLiked ? Math.max(0, c - 1) : c + 1));
        setIsLiking(true);
        try {
          await apiClient.post(`/social/stories/${post.id}/like`);
          toast.success(wasLiked ? 'Story unliked' : 'Story liked');
        } catch (err) {
          setLiked(wasLiked);
          setLikeCount(c => (wasLiked ? c + 1 : Math.max(0, c - 1)));
          toast.error('Failed to update like');
        } finally {
          setIsLiking(false);
        }
      },
      [isLiking, liked, post.id, toast]
    );

    const handleCommentClick = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        if (localCommentsDisabled) return;
        onComment();
      },
      [localCommentsDisabled, onComment]
    );

    return (
      <div className="p-4">
        <div className="flex items-center justify-between p-4 pt-3 border-t">
          <div className="flex items-center gap-4">
            <button
              onClick={handleLike}
              disabled={isLiking}
              className={`flex items-center gap-1.5 transition-colors ${
                liked ? 'text-green-500' : 'text-muted-foreground hover:text-green-500'
              } ${isLiking ? 'opacity-50' : ''}`}
              aria-label={liked ? 'Unlike story' : 'Like story'}
            >
              <Heart className={`h-5 w-5 ${liked ? 'fill-green-500' : ''}`} />
              {!localHideLikes && <span className="text-sm font-medium">{likeCount}</span>}
            </button>

            <button
              onClick={handleCommentClick}
              disabled={localCommentsDisabled}
              className={`flex items-center gap-1.5 transition-colors ${
                localCommentsDisabled
                  ? 'text-muted-foreground opacity-40 cursor-not-allowed pointer-events-none'
                  : isCommentsOpen
                    ? ' text-primary dark:text-white cursor-pointer'
                    : 'text-muted-foreground hover: text-primary dark:text-white cursor-pointer'
              }`}
              aria-label={localCommentsDisabled ? 'Comments are disabled' : 'Toggle comments'}
              aria-disabled={localCommentsDisabled}
              title={localCommentsDisabled ? 'Comments are disabled' : 'Toggle comments'}
            >
              <MessageSquare className="h-5 w-5" />
              <span className="text-sm font-medium">{post.commentsCount ?? 0}</span>
            </button>

            <button
              onClick={e => {
                e.stopPropagation();
                onShare();
              }}
              className="text-muted-foreground hover: text-primary dark:text-white transition-colors"
              aria-label="Share story"
            >
              <Share className="h-5 w-5" />
            </button>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-xs text-muted-foreground">{formatRelativeTime(createdAt)}</span>
          </div>
        </div>
      </div>
    );
  }
);
StoryFooter.displayName = 'StoryFooter';

// ─── PostCard ─────────────────────────────────────────────────────────────────
const PostCard = React.memo<PostCardProps>(
  ({
    post,
    hideActions = false,
    onLike,
    onPostClick,
    onSave,
    onComment,
    onToggleComments,
    onShare,
    onRepost,
    onUserClick,
    // ── Follow state from parent — no local hook needed ───────────────────────
    isFollowing = false,
    isRequested = false,
    isFollowLoading = false,
    onFollowToggle,
    // ─────────────────────────────────────────────────────────────────────────
    className = '',
    onHidden,
    isCommentsOpen,
    isHiddenContext = false,
    onStoryClick,
    onStoryPostClick,
    onDeletePost,
    onUpdatePost,
  }) => {
    const { getInterestCategories, updatePost, deletePost } = useSocialApi();
    const toast = useToast();
    const { user } = useAuth();

    const isStory = post.isStory === true;

    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [editContent, setEditContent] = useState('');
    const [editMentionedUserIds, setEditMentionedUserIds] = useState<string[]>([]);
    const [editCategories, setEditCategories] = useState<string[]>([]);
    const [editLocation, setEditLocation] = useState('');
    const [availableCategories, setAvailableCategories] = useState<InterestCategory[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [categoryError, setCategoryError] = useState<string>('');
    const [loadingCategories, setLoadingCategories] = useState(false);
    const [localHideLikes, setLocalHideLikes] = useState(post.hideLikes ?? false);
    const [localCommentsDisabled, setLocalCommentsDisabled] = useState(
      post.commentsDisabled ?? false
    );
    const [isTogglingLikes, setIsTogglingLikes] = useState(false);
    const [isTogglingComments, setIsTogglingComments] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
      setLocalHideLikes(post.hideLikes ?? false);
      setLocalCommentsDisabled(post.commentsDisabled ?? false);
    }, [post.hideLikes, post.commentsDisabled]);

    const openStory = useCallback(() => {
      if (onStoryPostClick) onStoryPostClick(post);
      else onStoryClick?.(post.user.id);
    }, [onStoryPostClick, onStoryClick, post]);

    const handleUserClick = useCallback(
      () => onUserClick(post.user.username),
      [onUserClick, post.user.username]
    );

    const handleProfileClick = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        if (isStory || post.user.hasStory) openStory();
        else handleUserClick();
      },
      [isStory, post.user.hasStory, openStory, handleUserClick]
    );

    const handleLike = useCallback(() => onLike(post.id), [onLike, post.id]);
    const handleSave = useCallback(() => onSave(post.id), [onSave, post.id]);
    const handleRepost = useCallback(() => onRepost(post.id), [onRepost, post.id]);
    const handleComment = useCallback(() => onComment?.(post.id), [onComment, post.id]);
    const handleToggleComments = useCallback(() => {
      if (onToggleComments) onToggleComments(post.id);
      else if (onComment) onComment(post.id);
    }, [onToggleComments, onComment, post.id]);
    const handleShare = useCallback(() => onShare(post.id), [onShare, post.id]);

    // ── Follow — purely delegates to parent, no local state ──────────────────
    const handleFollowToggle = useCallback(() => {
      onFollowToggle?.(post.user.id);
    }, [onFollowToggle, post.user.id]);

    const handleEditClick = (postId: string, caption: string) => {
      setEditContent(caption);
      setEditMentionedUserIds([]);
      setEditLocation(post?.location || '');
      setEditDialogOpen(true);
      const loadCategories = async () => {
        setLoadingCategories(true);
        try {
          const categories = await getInterestCategories();
          setAvailableCategories(categories || []);
          if (post?.tags && post.tags.length > 0) setEditCategories(post.tags);
          else setEditCategories([]);
        } catch (error) {
          toast.error('Failed to load categories. Please try again.');
        } finally {
          setLoadingCategories(false);
        }
      };
      loadCategories();
    };

    const handleSaveEdit = async () => {
      if (editCategories.length === 0) {
        setCategoryError('Please select a Category');
        toast.error('Please select a category for your post.');
        return;
      }
      if (!post) return;
      setIsSaving(true);
      try {
        const categoryIds = editCategories
          .map(categoryName => {
            const category = availableCategories.find(cat => cat.name === categoryName);
            return category?.id;
          })
          .filter((id): id is string => Boolean(id));

        await updatePost(post.id, {
          caption: editContent.trim() || undefined,
          location: editLocation.trim() || undefined,
          tags: categoryIds,
        });

        onUpdatePost?.(post.id, {
          caption: editContent.trim() || undefined,
          location: editLocation.trim() || undefined,
          tags: editCategories,
        });

        toast.success('Your post has been successfully updated.');
        setEditDialogOpen(false);
        setEditContent('');
        setEditMentionedUserIds([]);
        setEditCategories([]);
        setEditLocation('');
        setCategoryError('');
      } catch (error) {
        toast.error('Failed to update your post. Please try again.');
      } finally {
        setIsSaving(false);
      }
    };

    const handleDeleteClick = () => setDeleteDialogOpen(true);

    const handleConfirmDelete = async () => {
      if (!post || isDeleting) return;
      setIsDeleting(true);
      try {
        await deletePost(post.id);
        toast.success('Post deleted successfully');
        onDeletePost?.(post.id);
      } catch (error) {
        toast.error('Failed to delete post. Please try again.');
      } finally {
        setIsDeleting(false);
        setDeleteDialogOpen(false);
      }
    };

    const handleToggleEditCategory = (categoryName: string) => {
      setEditCategories(prev =>
        prev.includes(categoryName) ? prev.filter(cat => cat !== categoryName) : [categoryName]
      );
      setCategoryError('');
    };

    const handleToggleLikeCount = async (postId: string) => {
      if (!post || isTogglingLikes) return;
      setIsTogglingLikes(true);
      try {
        const newHideLikes = !localHideLikes;
        await updatePost(postId, {
          settings: { hideLikes: newHideLikes, commentsDisabled: localCommentsDisabled },
        });
        setLocalHideLikes(newHideLikes);
        onUpdatePost?.(post.id, { hideLikes: newHideLikes });
        toast.success(newHideLikes ? 'Like count is now hidden' : 'Like count is now visible');
      } catch (error) {
        toast.error('Failed to update like count visibility. Please try again.');
      } finally {
        setIsTogglingLikes(false);
      }
    };

    const handleToggleCommenting = async (postId: string) => {
      if (!post || isTogglingComments) return;
      setIsTogglingComments(true);
      try {
        const newCommentsDisabled = !localCommentsDisabled;
        await updatePost(postId, {
          settings: { commentsDisabled: newCommentsDisabled, hideLikes: localHideLikes },
        });
        setLocalCommentsDisabled(newCommentsDisabled);
        onUpdatePost?.(post.id, { commentsDisabled: newCommentsDisabled });
        toast.success(
          newCommentsDisabled
            ? 'Comments are now disabled for this post'
            : 'Comments are now enabled for this post'
        );
      } catch (error) {
        toast.error('Failed to update comment settings. Please try again.');
      } finally {
        setIsTogglingComments(false);
      }
    };

    const userDisplayName = useMemo(
      () => `${post.user.firstName} ${post.user.lastName}`,
      [post.user.firstName, post.user.lastName]
    );

    const canViewPost = useMemo(() => {
      if (!post.visibility) return true;
      if (post.visibility === 'public') return true;
      if (post.visibility === 'private') return user?.id === post.user.id;
      if (post.visibility === 'followers') return user?.id === post.user.id || post.isFollowing;
      return true;
    }, [post.visibility, post.user.id, post.isFollowing, user?.id]);

    if (!canViewPost) return null;

    const hasMedia = Array.isArray(post.mediaUrls) && post.mediaUrls.length > 0;
    const hasStoryRing = post.user.hasStory || isStory;

    return (
      <div
        className={cn(
          'bg-card max-w-117.5 w-full mx-auto shadow-sm overflow-hidden hover:shadow-md transition-shadow',
          isCommentsOpen ? 'rounded-t-xl rounded-b-none' : 'rounded-xl',
          className
        )}
      >
        <article>
          {/* ── Header ──────────────────────────────────────────────────────── */}
          <div className="p-4 pb-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  onClick={handleProfileClick}
                  className="shrink-0 relative"
                  aria-label={
                    hasStoryRing
                      ? `View ${userDisplayName}'s story`
                      : `View ${userDisplayName}'s profile`
                  }
                >
                  {post.user.image ? (
                    <div className="relative">
                      <div
                        className={`rounded-full ${hasStoryRing ? 'p-[2px] bg-gradient-to-tr from-orange-500 to-orange-400' : ''}`}
                      >
                        <Image
                          src={post.user.image}
                          alt={userDisplayName}
                          width={40}
                          height={40}
                          className={`rounded-full object-cover ${hasStoryRing ? 'border-2 border-background' : ''}`}
                        />
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        hasStoryRing
                          ? 'p-[3px] bg-gradient-to-tr from-orange-500 to-orange-400'
                          : 'bg-linear-to-br from-primary to-secondary'
                      }`}
                    >
                      <div
                        className={`rounded-full flex items-center justify-center ${
                          hasStoryRing
                            ? 'w-full h-full bg-card'
                            : 'w-full h-full bg-linear-to-br from-primary to-secondary'
                        }`}
                      >
                        <span className="text-card-foreground font-semibold text-sm">
                          {post.user.firstName[0]}
                          {post.user.lastName[0]}
                        </span>
                      </div>
                    </div>
                  )}
                </button>

                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        handleUserClick();
                      }}
                      className="font-semibold text-card-foreground hover: text-primary dark:text-white transition-colors truncate max-w-[150px] sm:max-w-[200px] md:max-w-none"
                    >
                      {userDisplayName}
                    </button>
                    {post.user.isVerified && (
                      <UserCheck className="h-4 w-4 text-primary" aria-label="Verified Account" />
                    )}
                    {post.visibility === 'private' && (
                      <Lock className="h-3 w-3 text-muted-foreground" aria-label="Private post" />
                    )}
                    {post.visibility === 'followers' && (
                      <Users
                        className="h-3 w-3 text-muted-foreground"
                        aria-label="Followers only"
                      />
                    )}
                    {isStory && (
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400">
                        Story
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-muted-foreground truncate max-w-[150px] sm:max-w-[200px] md:max-w-none">
                    @{post.user.username}
                  </span>
                </div>
              </div>

              {!hideActions && (
                <div className="flex items-center gap-2">
                  {user && user.id !== post.user.id && (
                    <>
                      {/* ── Follow button — reads props, calls parent handler ── */}
                      <button
                        onClick={handleFollowToggle}
                        disabled={isFollowLoading}
                        className={`text-sm font-medium transition-colors px-3 py-1.5 rounded-lg ${
                          isFollowing
                            ? 'text-muted-foreground hover:text-foreground hover:bg-muted/10'
                            : isRequested
                              ? 'text-muted-foreground hover:text-foreground hover:bg-muted/10'
                              : ' text-primary dark:text-white hover:text-primary/90 hover:bg-primary/8'
                        } ${isFollowLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        aria-label={
                          isFollowing
                            ? `Unfollow ${userDisplayName}`
                            : isRequested
                              ? `Cancel follow request for ${userDisplayName}`
                              : `Follow ${userDisplayName}`
                        }
                      >
                        {isFollowLoading
                          ? '…'
                          : isFollowing
                            ? 'Following'
                            : isRequested
                              ? 'Requested'
                              : 'Follow'}
                      </button>
                      {!isStory && (
                        <ReportMenu
                          type="post"
                          postId={post.id}
                          targetUserId={post.user.id}
                          onPostHidden={onHidden}
                          isHiddenContext={isHiddenContext}
                        />
                      )}
                    </>
                  )}

                  {user && user.id === post.user.id && !isStory && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          aria-label="More options"
                          className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted/50 transition-colors p-2"
                        >
                          <span className="text-xl leading-none">⋮</span>
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuItem
                          onClick={() => handleEditClick(post.id, post.caption || '')}
                        >
                          <Pencil className="h-4 w-4 mr-2" /> Edit post
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleToggleLikeCount(post.id)}
                          disabled={isTogglingLikes}
                        >
                          {isTogglingLikes ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              {localHideLikes ? 'Unhiding...' : 'Hiding...'}
                            </>
                          ) : localHideLikes ? (
                            <>
                              <Eye className="h-4 w-4 mr-2" /> Unhide like count
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-4 w-4 mr-2" /> Hide like count
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleToggleCommenting(post.id)}
                          disabled={isTogglingComments}
                        >
                          {isTogglingComments ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              {localCommentsDisabled ? 'Turning on ...' : 'Turning off ...'}
                            </>
                          ) : localCommentsDisabled ? (
                            <>
                              <MessageCircle className="h-4 w-4 mr-2" /> Turn on commenting
                            </>
                          ) : (
                            <>
                              <MessageCircleOff className="h-4 w-4 mr-2" /> Turn off commenting
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={handleDeleteClick}
                        >
                          <Trash2 className="h-4 w-4 mr-2" /> Delete post
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── Media ───────────────────────────────────────────────────────── */}
          {hasMedia && (
            <div
              className="relative mt-4 cursor-pointer"
              onClick={() => {
                if (isStory) openStory();
                else onPostClick?.(post);
              }}
            >
              <Suspense fallback={<div className="aspect-video bg-muted animate-pulse" />}>
                <SwiperSliderPost
                  mediaUrls={post.mediaUrls}
                  mediaTypes={post.mediaTypes}
                  aspectRatios={post.aspectRatios}
                  alt={`Post by ${userDisplayName}`}
                />
              </Suspense>
            </div>
          )}

          {/* ── Caption ─────────────────────────────────────────────────────── */}
          <PostCaption caption={post.caption || ''} characterLimit={100} />

          {/* ── Actions / Story footer ───────────────────────────────────────── */}
          {!hideActions &&
            (isStory ? (
              <StoryFooter
                post={post}
                createdAt={post.createdAt}
                onViewStory={openStory}
                onSave={handleSave}
                onRepost={handleRepost}
                onShare={handleShare}
                onComment={handleToggleComments}
                isCommentsOpen={isCommentsOpen}
                localHideLikes={localHideLikes}
                localCommentsDisabled={localCommentsDisabled}
              />
            ) : (
              <PostActions
                post={post}
                onLike={handleLike}
                onSave={handleSave}
                onComment={handleComment}
                onToggleComments={handleToggleComments}
                onShare={handleShare}
                onRepost={handleRepost}
                isCommentsOpen={isCommentsOpen}
                localHideLikes={localHideLikes}
                localCommentsDisabled={localCommentsDisabled}
              />
            ))}
        </article>

        {/* ── Edit Post Dialog ─────────────────────────────────────────────────── */}
        {!isStory && (
          <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
            <DialogContent className="sm:max-w-lg max-h-[90vh]">
              <DialogHeader>
                <DialogTitle>Edit Post</DialogTitle>
                <DialogDescription>Update your post caption, tags, and location.</DialogDescription>
              </DialogHeader>
              <div className="space-y-5 py-2">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Caption</Label>
                  <MentionInputDynamic
                    value={editContent}
                    onChange={setEditContent}
                    onMentionedUsersChange={setEditMentionedUserIds}
                    placeholder="Write a caption... Type @ to tag someone!"
                    maxLength={380}
                    inputMode="textarea"
                    className="w-full bg-background border border-input rounded-xl px-3 py-2 min-h-20 max-h-50 resize-none text-sm focus-visible:ring-1 focus-visible:ring-ring"
                    showEmojiPicker={true}
                    emojiPickerSide="top"
                    emojiPickerAlign="end"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium flex items-center gap-1.5">
                    Category
                    <span className="text-xs text-destructive font-normal">*</span>
                    {editCategories.length === 0 && (
                      <span className="text-xs text-muted-foreground font-normal ml-1">
                        — Select a category
                      </span>
                    )}
                  </Label>
                  {loadingCategories ? (
                    <div className="flex items-center gap-2 py-4">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm text-muted-foreground">Loading categories...</span>
                    </div>
                  ) : availableCategories.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {availableCategories.map(category => {
                        const isSelected = editCategories.includes(category.name);
                        return (
                          <Badge
                            key={category.id}
                            variant={isSelected ? 'default' : 'outline'}
                            className={`cursor-pointer text-xs transition-colors hover:bg-primary/20 ${isSelected ? 'bg-primary text-primary-foreground' : ''}`}
                            onClick={() => handleToggleEditCategory(category.name)}
                          >
                            <span className="mr-1">{category.icon}</span>
                            {category.name}
                          </Badge>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground py-2">
                      No categories available. Please try refreshing.
                    </div>
                  )}
                  {categoryError && (
                    <p className="text-sm text-destructive flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-destructive"></span>
                      {categoryError}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Location</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={editLocation}
                      onChange={e => setEditLocation(e.target.value)}
                      placeholder="Add a location"
                      className="pl-9"
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setEditDialogOpen(false)}
                  disabled={isSaving}
                >
                  Cancel
                </Button>
                <Button onClick={handleSaveEdit} disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* ── Delete Confirmation Dialog ───────────────────────────────────────── */}
        {!isStory && (
          <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this post?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your post and remove
                  all associated comments and likes.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleConfirmDelete}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    'Delete'
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    );
  }
);

PostCard.displayName = 'PostCard';
export default PostCard;
