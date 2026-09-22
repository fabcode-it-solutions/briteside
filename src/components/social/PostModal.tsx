/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useCallback, useEffect } from 'react';
import {
  Heart,
  MessageSquare,
  Share2,
  MoreHorizontal,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  MessageCircle,
  MessageCircleOff,
  Trash2,
  Pencil,
  Loader2,
} from 'lucide-react';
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
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { Badge } from '../ui/Badge';
import MentionInputDynamic from '../social/MentionInput';
import InlineComments from './InlineComments';
import { Post } from '@/types/social';
import { ReadMore } from '../ui/ReadMore';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem } from '../ui/Dropdown-menu';
import { DropdownMenuSeparator, DropdownMenuTrigger } from '@radix-ui/react-dropdown-menu';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/contexts/AuthContext';
import type { InterestCategory } from '@/types/social';
import ShareModal from './ShareModal';
import { usePathname } from 'next/navigation';
import { useFollowToggle } from '@/hooks/useFollowToggle';
import { MapPin as MapPinIcon } from 'lucide-react';

interface PostViewerModalProps {
  post: Post | null;
  onClose: () => void;
  onLike: (postId: string) => Promise<void>;
  onShare: (postId: string) => void;
  onDeletePost?: (postId: string) => void;
  onFollowChange?: (userId: string, isFollowing: boolean) => void;
  handleEditPost?: (postId: string, caption: string) => void;
  handleToggleFollowerCount?: (postId: string) => void;
  handleToggleComments?: (postId: string) => void;
  handleDeletePost?: (postId: string) => void;
  postSettings?: Record<string, { hideFollowerCount?: boolean; commentsOff?: boolean }>;
  isStory?: boolean;
  storyIds?: any;
  onShareCountChange?: (storyId: string, delta: number) => void;
  onCommentCountChange?: (delta: number) => void;
}

const PostViewerModal = React.memo<PostViewerModalProps>(
  ({
    post,
    onClose,
    onLike,
    onShare,
    onDeletePost,
    onFollowChange,
    isStory,
    storyIds,
    onShareCountChange,
    onCommentCountChange,
  }) => {
    const { getInterestCategories, updatePost, deletePost } = useSocialApi();
    const toast = useToast();
    const { user: currentUser } = useAuth();
    const pathname = usePathname();

    const [localComments, setLocalComments] = useState<
      Array<{ id: string; author: string; content: string; timestamp: string }>
    >([]);
    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const [mediaIndex, setMediaIndex] = useState(0);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [editContent, setEditContent] = useState('');
    const [editMentionedUserIds, setEditMentionedUserIds] = useState<string[]>([]);
    const [editCategories, setEditCategories] = useState<string[]>([]);
    const [editLocation, setEditLocation] = useState('');
    const [availableCategories, setAvailableCategories] = useState<InterestCategory[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [categoryError, setCategoryError] = useState<string>('');
    const [loadingCategories, setLoadingCategories] = useState(false);
    const [localHideLikes, setLocalHideLikes] = useState(false);
    const [localCommentsDisabled, setLocalCommentsDisabled] = useState(false);
    const [isTogglingLikes, setIsTogglingLikes] = useState(false);
    const [isTogglingComments, setIsTogglingComments] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [shareModalOpen, setShareModalOpen] = useState(false);

    // ── Follow state via shared hook ──────────────────────────────────────────
    const { toggleFollow, loadingIds, seedStates, getState } = useFollowToggle();

    // Sync when the post changes (modal opened with a new post)
    useEffect(() => {
      if (post) {
        setLocalComments([]);
        setLiked(post.isLiked ?? false);
        setLikeCount(post.likesCount ?? 0);
        setMediaIndex(0);
        setLocalHideLikes(post.hideLikes ?? false);
        setLocalCommentsDisabled(post.commentsDisabled ?? false);

        // Force-set follow state from fresh post data
        seedStates([
          {
            id: post.user.id,
            isFollowing: post.isFollowing ?? false,
            isRequested: (post as any).isRequested ?? (post.user as any)?.isRequested ?? false,
          },
        ]);
      }
    }, [post?.id]);

    const { following: isFollowing, requested: isRequested } = getState(post?.user.id ?? '');
    const isFollowLoading = loadingIds[post?.user.id ?? ''] ?? false;

    const handleFollowToggle = useCallback(async () => {
      if (!post) return;
      const data = await toggleFollow(post.user.id);
      if (data) onFollowChange?.(post.user.id, data.following);
    }, [post, toggleFollow, onFollowChange]);

    const handleEditClick = (postId: string, caption: string) => {
      setEditContent(caption);
      setEditMentionedUserIds([]);
      setEditCategories(post?.tags || []);
      setEditLocation(post?.location || '');
      setEditDialogOpen(true);

      const loadCategories = async () => {
        setLoadingCategories(true);
        try {
          const categories = await getInterestCategories();
          setAvailableCategories(categories || []);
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

        if (post) {
          post.caption = editContent.trim() || undefined;
          post.location = editLocation.trim() || undefined;
          post.tags = editCategories;
        }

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
        onClose();
      } catch (error) {
        toast.error('Failed to delete post. Please try again.');
      } finally {
        setIsDeleting(false);
        setDeleteDialogOpen(false);
      }
    };

    const handleToggleEditCategory = (categoryName: string) => {
      setEditCategories(prev => (prev.includes(categoryName) ? [] : [categoryName]));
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
        post.hideLikes = newHideLikes;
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
        post.commentsDisabled = newCommentsDisabled;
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

    const handleLike = useCallback(async () => {
      if (!post) return;
      const wasLiked = liked;
      setLiked(!wasLiked);
      setLikeCount(prev => (wasLiked ? prev - 1 : prev + 1));
      try {
        await onLike(post.id);
        toast.success(wasLiked ? 'Post unliked' : 'Post liked');
      } catch (error) {
        setLiked(wasLiked);
        setLikeCount(prev => (wasLiked ? prev + 1 : prev - 1));
        toast.error('Failed to update like');
      }
    }, [post, liked, onLike, toast]);

    if (!post) return null;

    const isOwnPost = !!currentUser && currentUser.id === post.user.id;
    const mediaUrls = post.mediaUrls ?? [];
    const mediaTypes = post.mediaTypes ?? [];
    const totalMedia = mediaUrls.length;
    const currentUrl = mediaUrls[mediaIndex] ?? '';
    const currentType = mediaTypes[mediaIndex] ?? 'image';
    const isVideo = currentType === 'video';
    const displayName = `${post.user?.firstName ?? ''} ${post.user?.lastName ?? ''}`.trim();
    const initials =
      `${post.user?.firstName?.[0] ?? ''}${post.user?.lastName?.[0] ?? ''}`.toUpperCase();
    const createdAt = post.createdAt
      ? new Date(post.createdAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : '';

    return (
      <Dialog open={!!post} onOpenChange={open => !open && onClose()}>
        <DialogContent className="max-w-4xl w-full h-[90vh] p-0 gap-0">
          <div className="flex h-full overflow-hidden rounded-lg">
            {/* ── Left: media viewer ── */}
            <div className="flex-1 bg-black flex items-center justify-center relative min-w-0 overflow-hidden">
              {isVideo ? (
                <video
                  key={currentUrl}
                  src={currentUrl}
                  controls
                  className="w-full h-full object-contain"
                />
              ) : (
                <img
                  key={currentUrl}
                  src={currentUrl || '/assets/images (1).png'}
                  alt={post.caption ?? 'Post media'}
                  className="w-full h-full object-contain"
                />
              )}

              {totalMedia > 1 && (
                <>
                  <button
                    onClick={() => setMediaIndex(i => Math.max(0, i - 1))}
                    disabled={mediaIndex === 0}
                    className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 disabled:opacity-30  text-primary dark:text-white rounded-full p-1.5 transition-colors"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setMediaIndex(i => Math.min(totalMedia - 1, i + 1))}
                    disabled={mediaIndex === totalMedia - 1}
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 disabled:opacity-30  text-primary dark:text-white rounded-full p-1.5 transition-colors"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {mediaUrls.map((_: any, i: number) => (
                      <button
                        key={i}
                        onClick={() => setMediaIndex(i)}
                        className={`w-2 h-2 rounded-full transition-colors ${i === mediaIndex ? 'bg-white' : 'bg-white/40'}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* ── Right: info + comments ── */}
            <div className="w-80 flex-shrink-0 bg-background border-l flex flex-col h-full overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b shrink-0">
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    {post.user?.image && <AvatarImage src={post.user.image} alt={displayName} />}
                    <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-sm leading-tight">{displayName}</p>
                    <p className="text-xs text-muted-foreground">@{post.user?.username}</p>
                  </div>
                </div>

                {!isOwnPost && pathname === '/feed' && (
                  <button
                    onClick={handleFollowToggle}
                    disabled={isFollowLoading}
                    className={`flex items-center justify-center gap-2 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${
                      isFollowing || isRequested
                        ? 'text-muted-foreground hover:text-foreground hover:bg-muted/10'
                        : ' text-primary dark:text-white hover:text-primary/90 hover:bg-primary/8'
                    } ${isFollowLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {isFollowLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isFollowing ? (
                      'Following'
                    ) : isRequested ? (
                      'Requested'
                    ) : (
                      'Follow'
                    )}
                  </button>
                )}

                {isOwnPost && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-52">
                      <DropdownMenuItem
                        onClick={() => handleEditClick(post.id, post.caption || '')}
                      >
                        <Pencil className="h-4 w-4 mr-2" />
                        Edit post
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
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete post
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              {/* Caption + meta */}
              {(post.caption || post.location || createdAt) && (
                <div className="px-4 py-3 border-b space-y-1.5 shrink-0">
                  {post.caption && (
                    <ReadMore text={post.caption} wordLimit={200} className="text-sm" />
                  )}
                  {post.location && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPinIcon className="h-3 w-3" />
                      {post.location}
                    </div>
                  )}
                  {createdAt && <p className="text-xs text-muted-foreground">{createdAt}</p>}
                </div>
              )}

              {/* Action bar */}
              <div className="flex items-center gap-1 px-3 py-2 border-b shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLike}
                  className={liked ? 'text-green-500 hover:text-green-600' : ''}
                >
                  <Heart className={`h-4 w-4 mr-1.5 ${liked ? 'fill-green-500' : ''}`} />
                  {!localHideLikes && <span className="text-sm">{likeCount}</span>}
                </Button>

                <Button variant="ghost" size="sm" disabled={localCommentsDisabled}>
                  <MessageSquare className="h-4 w-4 mr-1.5" />
                  <span className="text-sm">
                    {(post.commentsCount ?? 0) + localComments.length}
                  </span>
                </Button>

                <Button variant="ghost" size="sm" onClick={() => setShareModalOpen(true)}>
                  <Share2 className="h-4 w-4 mr-1.5" />
                  <span className="text-sm">{post.sharesCount ?? 0}</span>
                </Button>
              </div>

              {/* InlineComments */}
              <InlineComments
                postId={post.id}
                fullPageMode={true}
                className="flex-1 min-h-0"
                disabled={localCommentsDisabled}
              />
            </div>
          </div>
        </DialogContent>

        {post && (
          <ShareModal
            isOpen={shareModalOpen}
            onClose={() => setShareModalOpen(false)}
            postId={post.id}
            postCaption={post.caption}
          />
        )}

        {/* Edit Post Dialog */}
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
                  <MapPinIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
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

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this post?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your post and remove all
                associated comments and likes.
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
      </Dialog>
    );
  }
);

PostViewerModal.displayName = 'PostViewerModal';
export default PostViewerModal;
