'use client';

import { useState, useCallback, useRef } from 'react';
import {
  Loader2,
  Send,
  MoreVertical,
  Edit2,
  Trash2,
  ReplyIcon,
  X,
  ThumbsUp,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/Dropdown-menu';
import { ScrollArea } from '@/components/ui/SocialArea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { Separator } from '@/components/ui/Separator';
import { useDiscussionReplies, Reply } from '@/hooks/useDiscussionReplies';
import { cn } from '@/lib/utils';
import { Textarea } from '@/components/ui/TextArea';
import MentionInput from '@/components/social/MentionInput';
import { MyEmojiPicker } from '@/components/ui/EmojiPicker';

interface Props {
  discussionId: string;
  replyCount: string;
  currentUserId?: string;
  onReplyAdded?: () => void; // ✅
  onReplyDeleted?: () => void;
  discussion: {
    title: string;
    description: string;
    user: {
      name: string;
      profileImage?: string | null;
      hasStory?: boolean;
    };
    createdAt: string;
  };
}

// ─── Delete Confirmation Dialog ───────────────────────────────────────────────
interface DeleteConfirmProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
}

function DeleteConfirmDialog({ isOpen, onClose, onConfirm, isDeleting }: DeleteConfirmProps) {
  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-[360px] p-6">
        <div className="flex flex-col items-center text-center gap-4">
          {/* Icon */}
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>

          {/* Copy */}
          <div>
            <h3 className="text-base font-semibold text-foreground mb-1">Delete reply?</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              This action cannot be undone. The reply will be permanently removed.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 w-full pt-1">
            <Button variant="outline" className="flex-1" onClick={onClose} disabled={isDeleting}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1 gap-2"
              onClick={onConfirm}
              disabled={isDeleting}
            >
              {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isDeleting ? 'Deleting…' : 'Delete'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
export default function DiscussionReplies({
  discussionId,
  replyCount,
  currentUserId,
  discussion,
  onReplyAdded,
  onReplyDeleted,
}: Props) {
  const [open, setOpen] = useState(false);
  const [newReply, setNewReply] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null); // replyId pending delete
  const [isDeleting, setIsDeleting] = useState(false);

  const [replyingTo, setReplyingTo] = useState<{
    id: string;
    userName: string;
    userId: string;
  } | null>(null);
  const [mentionedUserIds, setMentionedUserIds] = useState<string[]>([]);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const { replies, loading, posting, postReply, updateReply, deleteReply, toggleLike } =
    useDiscussionReplies(open ? discussionId : undefined);

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const s = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (s < 60) return 'Just now';
    const m = Math.floor(s / 60);
    if (m < 60) return `${m} ${m === 1 ? 'minute' : 'minutes'} ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} ${h === 1 ? 'hour' : 'hours'} ago`;
    const d = Math.floor(h / 24);
    if (d < 30) return `${d} ${d === 1 ? 'day' : 'days'} ago`;
    const mo = Math.floor(d / 30);
    if (mo < 12) return `${mo} ${mo === 1 ? 'month' : 'months'} ago`;
    const y = Math.floor(mo / 12);
    return `${y} ${y === 1 ? 'year' : 'years'} ago`;
  };

  // ── Emoji insert ───────────────────────────────────────────────────────────
  const handleEmojiSelect = useCallback(
    (emoji: string) => {
      if (inputRef.current) {
        const start = inputRef.current.selectionStart || newReply.length;
        const end = inputRef.current.selectionEnd || newReply.length;
        const next = newReply.slice(0, start) + emoji + newReply.slice(end);
        setNewReply(next);
        setTimeout(() => {
          if (inputRef.current) {
            inputRef.current.focus();
            const pos = start + emoji.length;
            inputRef.current.setSelectionRange(pos, pos);
          }
        }, 0);
      } else {
        setNewReply(prev => prev + emoji);
      }
      inputRef.current?.focus();
    },
    [newReply]
  );

  // ── Post reply ─────────────────────────────────────────────────────────────
  // 3. Call onReplyAdded after successful post
  const handlePostReply = useCallback(async () => {
    if (!newReply.trim() || posting) return;
    try {
      const allMentionedUserIds = replyingTo
        ? [replyingTo.userId, ...mentionedUserIds.filter(id => id !== replyingTo.userId)]
        : mentionedUserIds;

      await postReply({
        content: newReply,
        parentReplyId: replyingTo?.id || null,
        mentionedUserIds: allMentionedUserIds,
      });
      setNewReply('');
      setReplyingTo(null);
      setMentionedUserIds([]);
      onReplyAdded?.();
    } catch (error) {
      console.error('Failed to post reply:', error);
    }
  }, [newReply, posting, mentionedUserIds, replyingTo, postReply, onReplyAdded]);

  const handleReply = useCallback((replyId: string, username: string, userId: string) => {
    setReplyingTo({ id: replyId, userName: username, userId });
    setNewReply(`@${username} `);
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  const handleCancelReply = useCallback(() => {
    setReplyingTo(null);
    setNewReply('');
    setMentionedUserIds([]);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handlePostReply();
      }
      if (e.key === 'Escape' && replyingTo) {
        e.preventDefault();
        handleCancelReply();
      }
    },
    [handlePostReply, handleCancelReply, replyingTo]
  );

  // ── Delete flow ────────────────────────────────────────────────────────────
  /**
   * Step 1 — user clicks "Delete" in the dropdown → open confirmation dialog
   */
  const handleDeleteRequest = useCallback((replyId: string) => {
    setDeleteTarget(replyId);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteReply(deleteTarget);
      onReplyDeleted?.(); // ✅
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  }, [deleteTarget, deleteReply, onReplyDeleted]);

  const handleDeleteCancel = useCallback(() => {
    if (isDeleting) return; // prevent closing while in-flight
    setDeleteTarget(null);
  }, [isDeleting]);

  // ── Reply tree ─────────────────────────────────────────────────────────────
  const organizeReplies = () => {
    const topLevel: typeof replies = [];
    const nested = new Map<string, typeof replies>();
    replies.forEach(reply => {
      if (!reply.parentReplyId) {
        topLevel.push(reply);
      } else {
        if (!nested.has(reply.parentReplyId)) nested.set(reply.parentReplyId, []);
        nested.get(reply.parentReplyId)!.push(reply);
      }
    });
    return { topLevel, nested };
  };

  const { topLevel, nested } = organizeReplies();
  console.log(currentUserId, 'currentuserId');

  const renderReply = (reply: Reply, isNested = false) => (
    <div key={reply.id} className={cn(isNested && 'ml-11 mt-3')}>
      <div className="flex gap-3">
        <Avatar className="h-8 w-8 flex-shrink-0">
          {reply.user.hasStory ? (
            <div className="relative p-0.5 bg-gradient-to-tr from-orange-500 to-orange-400 rounded-full">
              <div className="bg-background rounded-full p-0.5">
                <Avatar className="h-6 w-6">
                  {reply.user.profileImage ? (
                    <AvatarImage src={reply.user.profileImage} alt={reply.user.name} />
                  ) : (
                    <AvatarFallback className="capitalize text-xs">
                      {reply.user.name[0]}
                    </AvatarFallback>
                  )}
                </Avatar>
              </div>
            </div>
          ) : (
            <>
              {reply.user.profileImage ? (
                <AvatarImage src={reply.user.profileImage} alt={reply.user.name} />
              ) : (
                <AvatarFallback className="capitalize">{reply.user.name[0]}</AvatarFallback>
              )}
            </>
          )}
        </Avatar>

        <div className="flex-1 min-w-0">
          {editingId === reply.id ? (
            // ── Edit mode ─────────────────────────────────────────────────── currentuserId show null
            <div className="space-y-2">
              <Textarea
                value={editContent}
                onChange={e => setEditContent(e.target.value)}
                rows={2}
                className="bg-muted rounded-xl"
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => {
                    updateReply(reply.id, editContent);
                    setEditingId(null);
                    setEditContent('');
                  }}
                >
                  Save
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="bg-muted rounded-xl px-3 py-2 relative">
                <span className="text-sm font-semibold capitalize">{reply.user.name}</span>
                {reply.mentions && reply.mentions.length > 0 && (
                  <div className="flex flex-wrap gap-1 my-1">
                    {reply.mentions.map((mention, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center text-xs bg-primary/10  text-primary dark:text-white px-2 py-0.5 rounded-full"
                      >
                        @{mention.username || mention.name}
                      </span>
                    ))}
                  </div>
                )}

                <p className="text-sm">{reply.content}</p>

                {/* ── Owner actions dropdown ─────────────────────────────── */}
                {reply.user.id === currentUserId && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="absolute top-2 right-2 h-6 w-6"
                        aria-label="Reply options"
                      >
                        <MoreVertical className="h-3.5 w-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        className="cursor-pointer"
                        onClick={() => {
                          setEditingId(reply.id);
                          setEditContent(reply.content);
                        }}
                      >
                        <Edit2 className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>

                      {/* ── Delete triggers confirmation, NOT direct delete ── */}
                      <DropdownMenuItem
                        onClick={() => handleDeleteRequest(reply.id)}
                        className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              {/* ── Meta row ───────────────────────────────────────────── */}
              <div className="flex items-center gap-3 mt-1 px-1">
                <span className="text-xs text-muted-foreground">
                  {formatTimeAgo(reply.createdAt)}
                  {reply.updatedAt && reply.updatedAt !== reply.createdAt && (
                    <span className="italic"> · edited</span>
                  )}
                </span>

                {/* Like */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleLike(reply.id)}
                  className="h-auto p-0 gap-1 hover:!bg-transparent"
                  aria-label={reply.isLiked ? 'Unlike reply' : 'Like reply'}
                >
                  <ThumbsUp
                    className={cn(
                      'h-3.5 w-3.5',
                      reply.isLiked
                        ? ' text-primary dark:text-white fill-primary'
                        : 'text-muted-foreground hover:text-primary'
                    )}
                  />
                  {reply.likesCount > 0 && (
                    <span className={reply.isLiked ? 'text-primary' : 'text-muted-foreground'}>
                      {reply.likesCount}
                    </span>
                  )}
                </Button>

                {/* Reply */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const username = reply.user.username || reply.user.name;
                    handleReply(reply.id, username, reply.user.id);
                  }}
                  className="h-auto p-0 gap-1 text-xs text-muted-foreground hover: text-primary dark:text-white hover:!bg-transparent"
                >
                  Reply
                </Button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Nested replies */}
      {nested.has(reply.id) && (
        <div className="space-y-3 mt-3">
          {nested.get(reply.id)!.map(nestedReply => renderReply(nestedReply, true))}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* ── Trigger button ─────────────────────────────────────────────────── */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        className="gap-1 text-muted-foreground hover:text-emerald-400 px-3"
      >
        <ReplyIcon className="text-muted-foreground" />
        {replyCount}
        {/* <span className="text-xs">replies</span> */}
        <span className="hidden [@media(min-width:425px)]:inline text-xs">replies</span>
      </Button>

      {/* ── Replies dialog ─────────────────────────────────────────────────── */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[85vh] flex flex-col p-0">
          <DialogHeader className="p-6 pb-3">
            <DialogTitle className="text-lg">{discussion.title}</DialogTitle>
            <div className="flex items-center gap-2 pt-1">
              <Avatar className="relative flex shrink-0 overflow-hidden rounded-full h-6 w-6">
                {discussion.user.hasStory ? (
                  <div className="relative p-0.5 bg-gradient-to-tr from-orange-500 to-orange-400 rounded-full">
                    <div className="bg-background rounded-full p-0.5">
                      <Avatar className="h-4 w-4">
                        {discussion.user.profileImage ? (
                          <AvatarImage
                            src={discussion.user.profileImage}
                            alt={discussion.user.name}
                          />
                        ) : (
                          <AvatarFallback className="text-xs">
                            {discussion.user.name[0].toUpperCase()}
                          </AvatarFallback>
                        )}
                      </Avatar>
                    </div>
                  </div>
                ) : (
                  <>
                    {discussion.user.profileImage ? (
                      <AvatarImage src={discussion.user.profileImage} alt={discussion.user.name} />
                    ) : (
                      <AvatarFallback>{discussion.user.name[0].toUpperCase()}</AvatarFallback>
                    )}
                  </>
                )}
              </Avatar>
              <span className="text-sm font-medium capitalize">{discussion.user.name}</span>
              <div className="text-xs text-muted-foreground">
                <span className="pr-1">•</span>
                {formatTimeAgo(discussion.createdAt)}
              </div>
            </div>
            <p className="text-sm text-muted-foreground pt-2">{discussion.description}</p>
          </DialogHeader>

          <Separator />

          {loading ? (
            <div className="flex justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
            </div>
          ) : (
            <>
              <ScrollArea className="flex-1 px-6 py-3 min-h-0 overflow-y-auto">
                <div className="space-y-4">
                  {topLevel.length === 0 ? (
                    <p className="text-center text-muted-foreground text-sm py-8">
                      No replies yet. Be the first to comment!
                    </p>
                  ) : (
                    topLevel.map(reply => renderReply(reply))
                  )}
                </div>
              </ScrollArea>

              <Separator />

              {/* ── Composer ─────────────────────────────────────────────── */}
              <div className="px-4 pt-2 pb-4 space-y-2">
                {replyingTo && (
                  <div className="flex items-center justify-between bg-primary/10 px-3 py-2 rounded-lg border border-primary/20">
                    <div className="flex items-center gap-2">
                      <ReplyIcon className="h-3.5 w-3.5 text-primary" />
                      <span className="text-xs text-muted-foreground">
                        Replying to{' '}
                        <span className="font-medium  text-primary dark:text-white capitalize">
                          @{replyingTo.userName}
                        </span>
                      </span>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={handleCancelReply}
                      className="h-5 w-5 hover:bg-primary/20"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                )}

                <div className="flex items-end gap-2">
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    {/* This should show current user's avatar - you may need to get current user data */}
                    <AvatarFallback>Y</AvatarFallback>
                  </Avatar>

                  <div className="relative flex-1">
                    <MentionInput
                      ref={inputRef}
                      value={newReply}
                      onChange={setNewReply}
                      onMentionedUsersChange={setMentionedUserIds}
                      placeholder={
                        replyingTo ? `Reply to @${replyingTo.userName}...` : 'Write a reply...'
                      }
                      inputMode="textarea"
                      maxLength={1000}
                      className="w-full bg-muted border-none shadow-none px-4 py-2 focus-visible:ring-0 min-h-[36px] max-h-[100px] resize-none text-sm rounded-xl"
                      onKeyDown={handleKeyDown}
                      disabled={posting}
                    />
                    <div className="absolute right-2 bottom-2">
                      <MyEmojiPicker onEmojiSelect={handleEmojiSelect} />
                    </div>
                  </div>

                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={handlePostReply}
                    disabled={posting || !newReply.trim()}
                    className="hover: text-primary dark:text-white inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 hover:bg-accent h-10 w-10 flex-shrink-0 text-primary"
                  >
                    {posting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground px-1">
                  Press Enter to send · Shift + Enter for new line · Esc to cancel reply
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ── Delete confirmation ─────────────────────────────────────────────── */}
      <DeleteConfirmDialog
        isOpen={deleteTarget !== null}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
      />
    </>
  );
}
