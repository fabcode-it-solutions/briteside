'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useDiscussion } from '@/hooks/useDiscussion';
import { useDiscussionReplies } from '@/hooks/useDiscussionReplies';
import { useUserStore } from '@/stores/userStore';
import { Loader2, ThumbsUp, Bell, ArrowLeft, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Avatar, AvatarFallback } from '@/components/ui/Avatar';
import { Separator } from '@/components/ui/Separator';
import { Textarea } from '@/components/ui/TextArea';
import MentionInput from '@/components/social/MentionInput';
import { MyEmojiPicker } from '@/components/ui/EmojiPicker';
import { formatRelativeTime } from '@/lib/formatTime';
import { useState, useCallback, useRef, useEffect } from 'react';
import { Send, MoreVertical, Edit2, Trash2, ReplyIcon, X } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/Dropdown-menu';
import { cn } from '@/lib/utils';
import { Reply } from '@/hooks/useDiscussionReplies';
import { ReadMore } from '@/components/ui/ReadMore';

const DiscussionClient = () => {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const discussionId = typeof params?.discussion_id === 'string' ? params.discussion_id : null;
  const replyId = searchParams.get('replyId');
  const currentUserId = useUserStore(state => state.user?.id);

  const {
    discussion,
    loading: discussionLoading,
    toggleLike,
    toggleSubscribe,
    updateReplyCount,
  } = useDiscussion(discussionId || undefined);
  const {
    replies,
    loading: repliesLoading,
    posting,
    postReply,
    updateReply,
    deleteReply,
    toggleLike: toggleReplyLike,
  } = useDiscussionReplies(discussionId || undefined);

  const [newReply, setNewReply] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [replyingTo, setReplyingTo] = useState<{
    id: string;
    userName: string;
    userId: string;
  } | null>(null);
  const [mentionedUserIds, setMentionedUserIds] = useState<string[]>([]);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const replyRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  useEffect(() => {
    if (replyId && !repliesLoading && replies.length > 0) {
      const element = replyRefs.current.get(replyId);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          const contentEl = element.querySelector('.reply-content') as HTMLElement | null;
          if (contentEl) {
            contentEl.classList.add('ring-2', 'ring-primary', 'rounded-lg', 'bg-primary/5');
          }
          setTimeout(() => {
            if (contentEl) {
              contentEl.classList.remove('ring-2', 'ring-primary', 'rounded-lg', 'bg-primary/5');
            }
          }, 2000);
        }, 100);
      }
    }
  }, [replyId, repliesLoading, replies]);

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60)
      return `${diffInMinutes} ${diffInMinutes === 1 ? 'minute' : 'minutes'} ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} ${diffInHours === 1 ? 'hour' : 'hours'} ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 30) return `${diffInDays} ${diffInDays === 1 ? 'day' : 'days'} ago`;
    const diffInMonths = Math.floor(diffInDays / 30);
    if (diffInMonths < 12) return `${diffInMonths} ${diffInMonths === 1 ? 'month' : 'months'} ago`;
    const diffInYears = Math.floor(diffInMonths / 12);
    return `${diffInYears} ${diffInYears === 1 ? 'year' : 'years'} ago`;
  };

  const handleEmojiSelect = useCallback(
    (emoji: string) => {
      if (inputRef.current) {
        const start = inputRef.current.selectionStart || newReply.length;
        const end = inputRef.current.selectionEnd || newReply.length;
        const newValue = newReply.slice(0, start) + emoji + newReply.slice(end);
        setNewReply(newValue);
        setTimeout(() => {
          if (inputRef.current) {
            inputRef.current.focus();
            const newCursorPos = start + emoji.length;
            inputRef.current.setSelectionRange(newCursorPos, newCursorPos);
          }
        }, 0);
      } else {
        setNewReply(prev => prev + emoji);
      }
    },
    [newReply]
  );

  const handlePostReply = useCallback(async () => {
    if (!newReply.trim() || posting) return;

    try {
      let allMentionedUserIds = [...mentionedUserIds];
      if (replyingTo && !allMentionedUserIds.includes(replyingTo.userId)) {
        allMentionedUserIds = [replyingTo.userId, ...allMentionedUserIds];
      }

      await postReply({
        content: newReply,
        parentReplyId: replyingTo?.id || null,
        mentionedUserIds: allMentionedUserIds,
      });

      updateReplyCount(1);
      setNewReply('');
      setReplyingTo(null);
      setMentionedUserIds([]);
    } catch (error) {}
  }, [newReply, posting, mentionedUserIds, replyingTo, postReply, updateReplyCount]);

  const handleReply = useCallback((replyId: string, username: string, userId: string) => {
    setReplyingTo({ id: replyId, userName: username, userId: userId });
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

  const handleDeleteReply = useCallback(
    async (replyId: string) => {
      await deleteReply(replyId);
      updateReplyCount(-1);
    },
    [deleteReply, updateReplyCount]
  );

  const organizeReplies = () => {
    const topLevel: typeof replies = [];
    const nested = new Map<string, typeof replies>();

    replies.forEach(reply => {
      if (!reply.parentReplyId) {
        topLevel.push(reply);
      } else {
        if (!nested.has(reply.parentReplyId)) {
          nested.set(reply.parentReplyId, []);
        }
        nested.get(reply.parentReplyId)!.push(reply);
      }
    });

    return { topLevel, nested };
  };

  const { topLevel, nested } = organizeReplies();

  const renderReply = (reply: Reply, isNested = false) => (
    <div
      key={reply.id}
      className={cn(isNested && 'ml-11 mt-3')}
      ref={el => {
        if (el) replyRefs.current.set(reply.id, el);
      }}
    >
      <div className="flex gap-3">
        <Avatar className="h-8 w-8 shrink-0">
          <AvatarFallback className="capitalize">{reply.user.name[0]}</AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          {editingId === reply.id ? (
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
              <div className="reply-content bg-muted rounded-xl px-3 py-2 relative transition">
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
                {reply.user.id === currentUserId && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="absolute top-2 right-2 h-6 w-6"
                      >
                        <MoreVertical className="h-3.5 w-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => {
                          setEditingId(reply.id);
                          setEditContent(reply.content);
                        }}
                      >
                        <Edit2 className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleDeleteReply(reply.id)}
                        className="text-red-500"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
              <div className="flex items-center gap-3 mt-1 px-1">
                <span className="text-xs text-muted-foreground">
                  {formatTimeAgo(reply.createdAt)}
                  {reply.updatedAt && reply.updatedAt !== reply.createdAt && (
                    <span className="italic"> · edited</span>
                  )}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleReplyLike(reply.id)}
                  className="h-auto p-0 gap-1 hover:bg-transparent!"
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
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const username = reply.user.username || reply.user.name;
                    handleReply(reply.id, username, reply.user.id);
                  }}
                  className="h-auto p-0 gap-1 text-xs text-muted-foreground hover: text-primary dark:text-white hover:bg-transparent!"
                >
                  Reply
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
      {nested.has(reply.id) && (
        <div className="space-y-3 mt-3">
          {nested.get(reply.id)!.map(nestedReply => renderReply(nestedReply, true))}
        </div>
      )}
    </div>
  );

  if (!discussionId) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-muted-foreground">Invalid discussion ID</p>
      </div>
    );
  }

  if (discussionLoading) {
    return (
      <div className="min-h-screen bg-background py-6">
        <div className="max-w-4xl mx-auto px-4">
          <div className="h-9 w-36 bg-muted rounded-lg mb-4 animate-pulse" />

          <Card className="p-6">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-full bg-muted animate-pulse" />
              <div className="flex-1 space-y-3">
                <div className="h-7 w-2/3 bg-muted rounded animate-pulse" />
                <div className="flex items-center gap-2">
                  <div className="h-4 w-24 bg-muted rounded animate-pulse" />
                  <div className="h-4 w-4 bg-muted rounded-full animate-pulse" />
                  <div className="h-4 w-20 bg-muted rounded animate-pulse" />
                  <div className="h-4 w-4 bg-muted rounded-full animate-pulse" />
                  <div className="h-4 w-24 bg-muted rounded animate-pulse" />
                </div>
                <div className="space-y-2">
                  <div className="h-4 w-full bg-muted rounded animate-pulse" />
                  <div className="h-4 w-5/6 bg-muted rounded animate-pulse" />
                  <div className="h-4 w-4/6 bg-muted rounded animate-pulse" />
                </div>
                <div className="h-40 w-full bg-muted rounded-lg animate-pulse" />
                <div className="flex items-center gap-4">
                  <div className="h-8 w-24 bg-muted rounded animate-pulse" />
                  <div className="h-6 w-28 bg-muted rounded animate-pulse" />
                  <div className="h-8 w-24 bg-muted rounded animate-pulse" />
                </div>
              </div>
            </div>
          </Card>

          <Separator className="my-6" />

          <div className="space-y-6">
            <div className="h-6 w-40 bg-muted rounded animate-pulse" />
            <div className="space-y-4">
              {[0, 1, 2].map(i => (
                <div key={i} className="flex gap-3">
                  <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
                  <div className="flex-1 min-w-0">
                    <div className="bg-muted rounded-xl px-3 py-3">
                      <div className="h-4 w-24 bg-muted/70 rounded animate-pulse mb-2" />
                      <div className="space-y-2">
                        <div className="h-3 w-5/6 bg-muted/70 rounded animate-pulse" />
                        <div className="h-3 w-4/6 bg-muted/70 rounded animate-pulse" />
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mt-1 px-1">
                      <div className="h-3 w-24 bg-muted rounded animate-pulse" />
                      <div className="h-4 w-10 bg-muted rounded animate-pulse" />
                      <div className="h-4 w-12 bg-muted rounded animate-pulse" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Card className="p-4">
              <div className="flex items-end gap-2">
                <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
                <div className="flex-1">
                  <div className="h-10 w-full bg-muted rounded-xl animate-pulse" />
                </div>
                <div className="h-10 w-10 rounded-lg bg-muted animate-pulse" />
              </div>
              <div className="h-3 w-80 bg-muted rounded mt-2 animate-pulse" />
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (!discussion) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <MessageSquare className="h-16 w-16 text-muted-foreground/40" />
        <p className="text-muted-foreground">Discussion not found</p>
        <Button onClick={() => router.push('/feed')} variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Feed
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-6">
      <div className="max-w-4xl mx-auto px-4">
        <Button onClick={() => router.push('/feed')} variant="ghost" className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Feed
        </Button>

        <Card className="p-6">
          <div className="flex items-start gap-4">
            <Avatar className="h-12 w-12 shrink-0">
              <AvatarFallback className="capitalize">
                {discussion.user.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <h1 className="text-2xl font-bold mb-2">{discussion.title}</h1>
              <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
                <span className="font-medium capitalize">{discussion.user.name}</span>
                <span>•</span>
                <span>{formatRelativeTime(discussion.createdAt)}</span>
                {discussion.groupName && (
                  <>
                    <span>•</span>
                    <span className="text-xs bg-accent text-foreground px-2 py-1 rounded-full">
                      {discussion.groupName}
                    </span>
                  </>
                )}
              </div>
              {/* <p className="text-muted-foreground mb-4">{discussion.description}</p> */}
              <ReadMore
                text={discussion.description ?? ''}
                wordLimit={120}
                className="text-md text-muted-foreground mb-4"
              />

              {discussion.mediaUrl && (
                <img
                  src={discussion.mediaUrl}
                  alt="Discussion media"
                  className="rounded-lg mb-4 max-w-full"
                />
              )}

              <div className="flex items-center gap-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleLike}
                  className={cn(
                    'gap-1',
                    discussion.isLiked
                      ? 'text-emerald-500'
                      : 'text-muted-foreground hover:text-emerald-400'
                  )}
                >
                  <ThumbsUp
                    fill={discussion.isLiked ? 'currentColor' : 'none'}
                    className="h-4 w-4"
                  />
                  <span>{discussion.likeCount}</span>
                </Button>

                <div className="flex items-center gap-1 text-muted-foreground">
                  <MessageSquare className="h-4 w-4" />
                  <span>{discussion.replyCount} replies</span>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleSubscribe}
                  className={cn(
                    'gap-1',
                    discussion.isSubscribed
                      ? 'text-primary'
                      : 'text-muted-foreground hover:text-primary'
                  )}
                >
                  <Bell
                    className="h-4 w-4"
                    fill={discussion.isSubscribed ? 'currentColor' : 'none'}
                  />
                  <span>{discussion.isSubscribed ? 'Following' : 'Follow'}</span>
                </Button>
              </div>
            </div>
          </div>
        </Card>

        <Separator className="my-6" />

        <div className="space-y-6">
          <h2 className="text-xl font-semibold">Replies ({discussion.replyCount})</h2>

          {repliesLoading ? (
            <div className="space-y-4 py-2">
              {[0, 1, 2].map(i => (
                <div key={i} className="flex gap-3">
                  <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
                  <div className="flex-1 min-w-0">
                    <div className="bg-muted rounded-xl px-3 py-3">
                      <div className="h-4 w-24 bg-muted/70 rounded animate-pulse mb-2" />
                      <div className="space-y-2">
                        <div className="h-3 w-5/6 bg-muted/70 rounded animate-pulse" />
                        <div className="h-3 w-4/6 bg-muted/70 rounded animate-pulse" />
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mt-1 px-1">
                      <div className="h-3 w-24 bg-muted rounded animate-pulse" />
                      <div className="h-4 w-10 bg-muted rounded animate-pulse" />
                      <div className="h-4 w-12 bg-muted rounded animate-pulse" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {topLevel.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No replies yet. Be the first to comment!
                  </p>
                ) : (
                  topLevel.map(reply => renderReply(reply))
                )}
              </div>

              <Card className="p-4">
                {replyingTo && (
                  <div className="flex items-center justify-between bg-primary/10 px-3 py-2 rounded-lg border border-primary/20 mb-3">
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
                  <Avatar className="h-8 w-8 shrink-0">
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
                      className="w-full bg-muted border-none shadow-none px-4 py-2 focus-visible:ring-0 min-h-9 max-h-25 resize-none text-sm rounded-xl"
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
                    className="h-10 w-10 shrink-0  text-primary dark:text-white hover:bg-accent"
                  >
                    {posting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground px-1 mt-2">
                  Press Enter to send · Shift + Enter for new line · Esc to cancel reply
                </p>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DiscussionClient;
