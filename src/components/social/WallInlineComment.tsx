'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Send, Loader2, Trash2, Heart, CornerDownRight } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { formatRelativeTime } from '@/lib/formatTime';
import { useWallEngagement, WallComment } from '@/hooks/useWallEngagement';
import * as Separator from '@radix-ui/react-separator';

interface WallInlineCommentsProps {
  wallPostId: string;
  onClose?: () => void;
  onUserClick?: (username: string) => void;
  onCommentCountChange?: (delta: number) => void;
  className?: string;
}

const WallInlineComments: React.FC<WallInlineCommentsProps> = ({
  wallPostId,
  onClose,
  onUserClick,
  onCommentCountChange,
  className = '',
}) => {
  const { user } = useAuth();
  const toast = useToast();
  const { getComments, addComment, deleteComment, toggleCommentLike } = useWallEngagement();

  const [comments, setComments] = useState<WallComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [value, setValue] = useState('');
  const [replyTo, setReplyTo] = useState<{ parentId: string; username: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load comments on mount
  useEffect(() => {
    setLoading(true);
    getComments(wallPostId)
      .then(setComments)
      .catch(() => toast.error('Failed to load comments'))
      .finally(() => setLoading(false));
  }, [wallPostId]);

  // Focus input on open
  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, []);

  // Escape to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleAdd = useCallback(async () => {
    if (!value.trim() || adding) return;
    setAdding(true);
    try {
      const comment = await addComment(wallPostId, value.trim(), replyTo?.parentId);
      if (replyTo) {
        // inject reply under parent
        setComments(prev =>
          prev.map(c =>
            c.id === replyTo.parentId
              ? { ...c, replies: [...(c.replies ?? []), comment], repliesCount: c.repliesCount + 1 }
              : c
          )
        );
      } else {
        setComments(prev => [comment, ...prev]);
      }
      onCommentCountChange?.(1);
      setValue('');
      setReplyTo(null);
      toast.success('Comment added');
    } catch {
      toast.error('Failed to add comment');
    } finally {
      setAdding(false);
    }
  }, [value, adding, wallPostId, replyTo, addComment, onCommentCountChange, toast]);

  const handleDelete = useCallback(
    async (comment: WallComment) => {
      try {
        await deleteComment(comment.id);
        if (comment.parentId) {
          setComments(prev =>
            prev.map(c =>
              c.id === comment.parentId
                ? {
                    ...c,
                    replies: (c.replies ?? []).filter(r => r.id !== comment.id),
                    repliesCount: Math.max(0, c.repliesCount - 1),
                  }
                : c
            )
          );
        } else {
          setComments(prev => prev.filter(c => c.id !== comment.id));
        }
        onCommentCountChange?.(-1);
      } catch {
        toast.error('Failed to delete comment');
      }
    },
    [deleteComment, onCommentCountChange, toast]
  );

  const handleLikeComment = useCallback(
    async (commentId: string, isReply = false, parentId?: string) => {
      try {
        const { liked } = await toggleCommentLike(commentId);
        const updateComment = (c: WallComment): WallComment =>
          c.id === commentId
            ? {
                ...c,
                isLiked: liked,
                likesCount: liked ? c.likesCount + 1 : Math.max(0, c.likesCount - 1),
              }
            : c;

        if (isReply && parentId) {
          setComments(prev =>
            prev.map(c =>
              c.id === parentId ? { ...c, replies: (c.replies ?? []).map(updateComment) } : c
            )
          );
        } else {
          setComments(prev => prev.map(updateComment));
        }
      } catch {
        toast.error('Failed to update like');
      }
    },
    [toggleCommentLike, toast]
  );

  const CommentRow = ({
    comment,
    isReply = false,
    parentId,
  }: {
    comment: WallComment;
    isReply?: boolean;
    parentId?: string;
  }) => (
    <div className={`flex gap-2 ${isReply ? 'ml-8 mt-2' : 'mt-3'}`}>
      <Avatar
        className="h-7 w-7 shrink-0 cursor-pointer"
        onClick={() => onUserClick?.(comment.user.username)}
      >
        {comment.user.image ? (
          <AvatarImage src={comment.user.image} />
        ) : (
          <AvatarFallback className="text-xs">
            {comment.user.firstName[0]}
            {comment.user.lastName[0]}
          </AvatarFallback>
        )}
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="bg-muted rounded-xl px-3 py-2">
          <button
            onClick={() => onUserClick?.(comment.user.username)}
            className="font-semibold text-xs hover: text-primary dark:text-white transition-colors"
          >
            {comment.user.firstName} {comment.user.lastName}
          </button>
          <p className="text-sm mt-0.5 break-words">{comment.content}</p>
        </div>
        <div className="flex items-center gap-3 mt-1 px-1">
          <span className="text-xs text-muted-foreground">
            {formatRelativeTime(comment.createdAt)}
          </span>
          <button
            onClick={() => handleLikeComment(comment.id, isReply, parentId)}
            className={`text-xs font-medium transition-colors flex items-center gap-1 ${
              comment.isLiked ? 'text-green-500' : 'text-muted-foreground hover:text-green-500'
            }`}
          >
            <Heart className={`h-3 w-3 ${comment.isLiked ? 'fill-green-500' : ''}`} />
            {comment.likesCount > 0 && comment.likesCount}
          </button>
          {!isReply && (
            <button
              onClick={() => {
                setReplyTo({ parentId: comment.id, username: comment.user.username });
                setValue(`@${comment.user.username} `);
                inputRef.current?.focus();
              }}
              className="text-xs font-medium text-muted-foreground hover: text-primary dark:text-white transition-colors flex items-center gap-1"
            >
              <CornerDownRight className="h-3 w-3" />
              Reply
            </button>
          )}
          {user?.id === comment.userId && (
            <button
              onClick={() => handleDelete(comment)}
              className="text-xs text-muted-foreground hover:text-destructive transition-colors"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>
        {/* Replies */}
        {!isReply &&
          (comment.replies ?? []).map(reply => (
            <CommentRow key={reply.id} comment={reply} isReply parentId={comment.id} />
          ))}
      </div>
    </div>
  );

  return (
    <div
      className={`bg-card border border-border border-t-0 rounded-b-xl overflow-hidden ${className}`}
    >
      <Separator.Root className="h-px bg-border" />

      {/* Comments list */}
      <div className="max-h-64 overflow-y-auto px-4 pb-2">
        {loading ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : comments.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-muted-foreground">No comments yet. Be the first!</p>
          </div>
        ) : (
          comments.map(c => <CommentRow key={c.id} comment={c} />)
        )}
      </div>

      <Separator.Root className="h-px bg-border" />

      {/* Input */}
      <div className="p-3 flex items-center gap-2">
        <Avatar className="h-7 w-7 shrink-0">
          {user?.image ? (
            <AvatarImage src={user.image} />
          ) : (
            <AvatarFallback className="text-xs">
              {user?.firstName?.[0]}
              {user?.lastName?.[0]}
            </AvatarFallback>
          )}
        </Avatar>
        {replyTo && (
          <span className="text-xs text-muted-foreground shrink-0">
            @{replyTo.username}
            <button
              onClick={() => {
                setReplyTo(null);
                setValue('');
              }}
              className="ml-1 hover:text-foreground"
            >
              ×
            </button>
          </span>
        )}
        <input
          ref={inputRef}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder="Write a comment…"
          className="flex-1 bg-muted rounded-xl px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
          maxLength={500}
        />
        <button
          onClick={handleAdd}
          disabled={adding || !value.trim()}
          className="shrink-0 p-2 bg-primary text-primary-foreground rounded-lg disabled:opacity-30 transition-all"
        >
          {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
};

export default WallInlineComments;
