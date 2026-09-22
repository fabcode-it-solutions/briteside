'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Send, CornerDownRight, MessageSquare } from 'lucide-react';
import * as Separator from '@radix-ui/react-separator';
import { ScrollArea as SocialArea } from '@/components/ui/SocialArea';
import LoadingSpinner from './LoadingSpinner';
import InfiniteScroll from './InfiniteScroll';
import CommentItem from './CommentItem';
import { useComments } from '@/hooks/useComments';

import { useToast } from '@/contexts/ToastContext';
import { MyEmojiPicker } from '../ui/EmojiPicker';
import MentionInput from './MentionInput';
import { Avatar, AvatarImage, AvatarFallback } from '@radix-ui/react-avatar';
import { useAuth } from '@/contexts/AuthContext';
import { useStoryComments } from '@/hooks/useStoryComment';

interface InlineCommentsProps {
  postId?: string;
  storyId?: string;
  mode?: 'post' | 'story';
  className?: string;
  onClose?: () => void;
  onUserClick?: (userId: string) => void;
  fullPageMode?: boolean;
  onCommentCountChange?: (delta: number) => void;
  disabled?: boolean;
}

function usePostAdapter(postId: string) {
  const hook = useComments(postId);
  const add = useCallback(
    (content: string, mentionedUserIds?: string[]) => hook.add(content, mentionedUserIds),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hook.add]
  );
  return { ...hook, add };
}

function useStoryAdapter(storyId: string) {
  const hook = useStoryComments(storyId);
  const add = useCallback(
    (content: string, _mentionedUserIds?: string[]) => hook.add(content),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hook.add]
  );
  return { ...hook, add };
}

const InlineComments: React.FC<InlineCommentsProps> = ({
  postId,
  storyId,
  mode = 'post',
  className = '',
  onClose,
  fullPageMode = false,
  onUserClick,
  onCommentCountChange,
  disabled = false,
}) => {
  const postHook = usePostAdapter(postId ?? '');
  const storyHook = useStoryAdapter(storyId ?? '');
  const active = mode === 'story' ? storyHook : postHook;

  const { comments, loading, hasMore, adding, fetchMore, add, like, unlike } = active;

  const [value, setValue] = useState('');
  const [mentionedUserIds, setMentionedUserIds] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const { error: showError, success: showSuccess } = useToast();
  const [replyTo, setReplyTo] = useState<{ parentId: string; username: string } | null>(null);
  const { user } = useAuth();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, []);

  const handleAdd = useCallback(async () => {
    if (!value.trim() || adding || disabled) return;
    try {
      await add(value.trim(), mentionedUserIds.length > 0 ? mentionedUserIds : undefined);
      setValue('');
      setMentionedUserIds([]);
      setReplyTo(null);
      showSuccess('Success', 'Comment added');
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      onCommentCountChange?.(1);
    } catch {
      showError('Error', 'Failed to add comment');
    }
  }, [
    add,
    value,
    mentionedUserIds,
    adding,
    disabled,
    showError,
    showSuccess,
    onCommentCountChange,
  ]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAdd();
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleLike = useCallback(
    async (commentId: string) => {
      const c = comments.find(c => c.id === commentId);
      if (!c) return;
      c.isLiked ? await unlike(commentId) : await like(commentId);
    },
    [comments, like, unlike]
  );

  const isInitialLoading = loading && comments.length === 0;
  const isLoadingMore = loading && comments.length > 0;

  return (
    <div
      className={`flex flex-col w-full overflow-hidden ${className} ${
        fullPageMode ? 'h-full bg-card' : 'max-w-117.5 mx-auto bg-card  rounded-b-xl max-h-125'
      }`}
    >
      <Separator.Root className="h-px bg-border mx-4 shrink-0" />
      <div ref={scrollContainerRef} className="flex-1 min-h-0 overflow-y-auto">
        <InfiniteScroll
          hasMore={hasMore}
          loadMore={fetchMore}
          loading={isLoadingMore}
          className="h-full"
        >
          <SocialArea className="px-4">
            {isInitialLoading ? (
              <div className="py-8 flex justify-center">
                <LoadingSpinner size="lg" />
              </div>
            ) : comments.length === 0 ? (
              <div className="py-10 flex flex-col items-center text-center">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mb-3">
                  <CornerDownRight className="w-5 h-5 text-muted-foreground/40" />
                </div>
                <p className="text-sm text-muted-foreground font-medium">No comments yet.</p>
                <p className="text-xs text-muted-foreground/60">Start the conversation below!</p>
              </div>
            ) : (
              <div className="py-4">
                {comments.map(comment => (
                  <CommentItem
                    key={comment.id}
                    comment={comment}
                    onUserClick={onUserClick ?? (() => {})}
                    onLike={handleLike}
                    onReply={(parentId, username) => {
                      setReplyTo({ parentId, username });
                      setValue(v => (v.startsWith(`@${username}`) ? v : `@${username} ${v}`));
                      inputRef.current?.focus();
                    }}
                  />
                ))}
              </div>
            )}
          </SocialArea>
        </InfiniteScroll>
      </div>

      <Separator.Root className="h-[1px] bg-border shrink-0" />

      {/* Input footer */}
      {!disabled ? (
        <div className="p-4 bg-background shrink-0">
          {replyTo && (
            <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
              <div>
                Replying to <span className="text-green-500">@{replyTo.username}</span>
              </div>
              <button
                onClick={() => setReplyTo(null)}
                className="text-sm hover:text-foreground transition-colors"
              >
                Cancel
              </button>
            </div>
          )}

          {/* ← Wrap the input row so it's hidden when disabled */}
          {!disabled && (
            <div className="flex items-center gap-3">
              <div className="shrink-0">
                <Avatar className="w-8 h-8 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                  <AvatarImage src={user?.image} alt="User avatar" />
                  <AvatarFallback className="text-xs font-semibold">
                    {user?.firstName?.[0]}
                    {user?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
              </div>

              <div className="relative flex-1">
                <MentionInput
                  ref={inputRef}
                  value={value}
                  onChange={setValue}
                  onMentionedUsersChange={setMentionedUserIds}
                  onKeyDown={handleKeyDown}
                  placeholder={`${fullPageMode ? 'Write a comment.' : '"Write a comment... Type @ to tag someone"'}`}
                  maxLength={500}
                  inputMode="input"
                  className="w-full bg-muted border-none placeholder:whitespace-normal shadow-none px-4 py-2 focus-visible:ring-0 min-h-11 max-h-25 resize-none text-sm rounded-xl"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2">
                  <MyEmojiPicker
                    onEmojiSelect={emoji => {
                      setValue(v => v + emoji);
                      inputRef.current?.focus();
                    }}
                  />
                </div>
              </div>

              <button
                onClick={handleAdd}
                disabled={adding || !value.trim()}
                className="shrink-0 p-2.5 bg-primary text-primary-foreground hover:bg-primary/90 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm"
                aria-label="Send comment"
              >
                {adding ? <LoadingSpinner size="sm" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="p-4 bg-background shrink-0">
          <div className="flex items-center justify-center py-4 text-muted-foreground">
            <MessageSquare className="w-5 h-5 mr-2" />
            <span className="text-sm">Comments are disabled for this post</span>
          </div>
        </div>
      )}
    </div>
  );
};

InlineComments.displayName = 'InlineComments';
export default InlineComments;
