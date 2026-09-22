/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import type { Comment } from '@/types/social';
import MentionText from './MentionText';
import { formatRelativeTime } from '@/lib/formatTime';
import { Avatar } from '../ui/Avatar';
import { useToast } from '@/contexts/ToastContext';

interface CommentItemProps {
  comment: Comment;
  onUserClick: (userId: string) => void;
  onLike: (commentId: string) => void;
  onReply?: (parentId: string, username: string) => void;
}

const CommentItem = React.memo<CommentItemProps>(({ comment, onUserClick, onLike, onReply }) => {
  const [isLiking, setIsLiking] = useState(false);
  const toast = useToast();
  const handleLike = useCallback(async () => {
    if (isLiking) return;
    setIsLiking(true);
    try {
      await onLike(comment.id);
      toast.success(comment.isLiked ? 'Like removed' : 'Comment liked');
    } finally {
      setIsLiking(false);
    }
  }, [isLiking, onLike, comment.id]);

  const displayName = `${comment.user.firstName} ${comment.user.lastName}`;
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 60000); // every 1 minute

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-3 ">
      <div className="flex space-x-3">
        <button onClick={() => onUserClick(comment.user.id)} className="flex-shrink-0">
          {comment.user.image ? (
            <img
              src={comment.user.image}
              alt={displayName}
              className="w-8 h-8 rounded-full object-cover"
            />
          ) : (
            <Avatar className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
              <span className=" text-primary dark:text-white font-semibold text-xs">
                {comment.user.firstName?.[0]}
                {comment.user.lastName?.[0]}
              </span>
            </Avatar>
          )}
        </button>

        <div className="flex-1">
          <div className="bg-muted rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <button
                onClick={() => onUserClick(comment.user.id)}
                className="font-semibold text-sm text-foreground hover:underline"
              >
                {displayName}
              </button>
              <p className="text-xs text-muted-foreground">
                {/* {formatRelativeTime(comment.createdAt)} */}
                {formatRelativeTime(comment.createdAt, currentTime)}
              </p>
            </div>

            <p className="text-foreground text-sm mb-2">
              <MentionText
                content={comment.content}
                onUserClick={username => {
                  onUserClick(username);
                }}
              />
            </p>

            <div className="flex items-center space-x-4">
              <button
                onClick={handleLike}
                disabled={isLiking}
                className={`text-xs transition-colors flex items-center ${
                  comment.isLiked
                    ? 'text-green-500 font-semibold'
                    : 'text-muted-foreground hover:text-green-500'
                } ${isLiking ? 'opacity-50' : ''}`}
              >
                <Heart
                  className={`w-3.5 h-3.5 inline mr-1 ${comment.isLiked ? 'fill-green-500' : 'fill-transparent '}`}
                />{' '}
                {comment.likesCount} likes
              </button>

              <button
                onClick={() => onReply?.(comment.id, comment.user.username)}
                className="text-xs text-muted-foreground hover:text-primary"
              >
                Reply
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

CommentItem.displayName = 'CommentItem';

export default CommentItem;
