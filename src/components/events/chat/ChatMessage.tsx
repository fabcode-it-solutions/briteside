'use client';

import React, { useState } from 'react';
import { ChatMessage as ChatMessageType } from '@/types/chat';
import { formatDistanceToNow } from 'date-fns';
import { Reply, Smile } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

interface ChatMessageProps {
  message: ChatMessageType;
  currentUserId: string;
  onReaction: (messageId: string, emoji: string) => void;
  onReply: (messageId: string) => void;
}

const COMMON_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '😡'];

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  currentUserId,
  onReaction,
  onReply,
}) => {
  const [showReactions, setShowReactions] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const router = useRouter();

  const isOwnMessage = message.senderId === currentUserId;
  const isCallMessage = message.metadata?.callId && message.metadata?.callRoute;
  const timeAgo = formatDistanceToNow(new Date(message.createdAt), {
    addSuffix: true,
  });

  const handleEmojiClick = (emoji: string) => {
    onReaction(message.id, emoji);
    setShowReactions(false);
  };

  const groupedReactions = (message.reactions || []).reduce(
    (acc, reaction) => {
      if (!acc[reaction.emoji]) {
        acc[reaction.emoji] = [];
      }
      acc[reaction.emoji].push(reaction);
      return acc;
    },
    {} as Record<string, typeof message.reactions>
  );

  const renderCallJoinButton = () => {
    if (!isCallMessage) return null;

    const isCallEnded = message.metadata?.callStatus === 'ended';

    if (isCallEnded) {
      return (
        <div className="mt-2 p-3 bg-gray-50 border border-input rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <svg
              className="w-4 h-4 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
              />
            </svg>
            <span className="text-sm font-medium text-gray-600">Event Call</span>
          </div>
          <div className="w-full px-4 py-2 bg-gray-200 text-gray-600 rounded-lg text-sm font-medium text-center cursor-not-allowed">
            Call Ended
          </div>
        </div>
      );
    }

    return (
      <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          <svg
            className="w-4 h-4 text-green-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
          <span className="text-sm font-medium text-green-800">Event Call</span>
        </div>
        <button
          onClick={() => router.push(message.metadata?.callRoute as string)}
          className="w-full px-4 py-2 bg-green-600  text-primary dark:text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
        >
          Join Event Call
        </button>
      </div>
    );
  };

  return (
    <div
      className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} group`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className={`max-w-xs lg:max-w-md ${isOwnMessage ? 'order-2' : 'order-1'}`}>
        {/* Message Header */}
        {!isOwnMessage && (
          <div className="flex items-center mb-1">
            <div className="w-6 h-6 bg-muted rounded-full flex items-center justify-center mr-2">
              <span className="text-xs font-medium text-primary">
                {message.sender?.firstName?.[0] || '?'}
              </span>
            </div>
            <span className="text-sm font-medium text-primary">
              {message.sender?.firstName || 'Unknown'} {message.sender?.lastName || ''}
            </span>
            <span className="text-xs text-gray-500 ml-2">{timeAgo}</span>
          </div>
        )}

        {/* Reply Context */}
        {message.replyTo && (
          <div className="mb-2 pl-3 border-l-2 border-input  rounded p-2">
            <div className="text-xs  text-primary dark:text-white mb-1">
              Replying to {message.replyTo.sender?.firstName || 'Unknown'}
            </div>
            <div className="text-sm text- truncate">{message.replyTo.content || ''}</div>
          </div>
        )}

        {/* Message Content */}
        <div
          className={cn(
            'px-4 py-2 rounded-lg',
            isOwnMessage ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
          )}
        >
          <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>

          {isOwnMessage && (
            <div className="text-xs text-primary-foreground/70 mt-1 text-right">{timeAgo}</div>
          )}
        </div>

        {/* Call Join Button */}
        {renderCallJoinButton()}

        {/* Message Reactions */}
        {Object.keys(groupedReactions).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {Object.entries(groupedReactions).map(([emoji, reactions]) => {
              const hasUserReaction = reactions.some(r => r.userId === currentUserId);
              return (
                <button
                  key={emoji}
                  onClick={() => onReaction(message.id, emoji)}
                  className={cn(
                    'inline-flex items-center px-2 py-1 rounded-full text-xs transition-colors',
                    hasUserReaction
                      ? 'bg-primary/10  text-primary dark:text-white border border-primary/20'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  )}
                  title={reactions
                    .map(r => `${r.user?.firstName || 'Unknown'} ${r.user?.lastName || ''}`)
                    .join(', ')}
                >
                  <span className="mr-1">{emoji}</span>
                  <span>{reactions.length}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Message Actions */}
      {showActions && (
        <div className={`flex items-center space-x-1 mx-2 ${isOwnMessage ? 'order-1' : 'order-2'}`}>
          <div className="relative">
            <button
              onClick={() => setShowReactions(!showReactions)}
              className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
              title="Add reaction"
            >
              <Smile className="w-4 h-4" />
            </button>

            {showReactions && (
              <div className="absolute bottom-full mb-2 bg-white border border-input rounded-lg shadow-lg p-2 flex space-x-1 z-10">
                {COMMON_EMOJIS.map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => handleEmojiClick(emoji)}
                    className="p-1 hover:bg-gray-100 rounded transition-colors"
                    title={`React with ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => onReply(message.id)}
            className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
            title="Reply"
          >
            <Reply className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
