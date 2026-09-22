'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';

import type { SocialConversation } from '@/types/socialChat';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';

interface ConversationListProps {
  conversations: SocialConversation[];
  loading?: boolean;
  error?: string | null;
  selectedId?: string | null;
  onSelect: (conversationId: string) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
}

const getLastMessagePreview = (conv: SocialConversation): string => {
  if (!conv.lastMessageSent) return 'No messages yet';
  const { messageType, content, metadata } = conv.lastMessageSent;
  if (messageType === 'text') return content || 'Sent a message';
  if (messageType === 'file' && metadata?.isVoiceNote) return '🎤 Sent a voice message';
  switch (messageType) {
    case 'image':
      return '📷 Sent an image';
    case 'video':
      return '🎥 Sent a video';
    case 'file':
      return '📎 Sent an attachment';
    case 'location':
      return '📍 shared a location';
    default:
      return 'Sent an attachment';
  }
};

export const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  loading = false,
  error = null,
  selectedId,
  onSelect,
  onLoadMore,
  hasMore = false,
}) => {
  return (
    <div className="h-full flex flex-col">
      <div className="px-6 py-4 border-b border-input flex items-center pl-8 space-x-3 bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <MessageCircle className="w-6 h-6  text-primary dark:text-white animate-pulse" />
        <h2 className="text-lg font-semibold text-foreground">Chats</h2>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {loading && conversations.length === 0 && (
          <div className="p-6 text-sm text-muted-foreground animate-pulse">
            Loading conversations...
          </div>
        )}

        {error && (
          <div className="p-6 text-sm text-destructive bg-destructive/10 m-4 rounded-lg">
            {error}
          </div>
        )}

        {conversations.length === 0 && !loading ? (
          <div className="p-12 text-center text-muted-foreground animate-fade-in">
            No conversations yet.
          </div>
        ) : (
          <ul className="divide-y">
            {conversations.map(conv => {
              const user = conv.secondUser;
              const isActive = selectedId === conv.id;
              const name = user ? `${user.firstName} ${user.lastName}` : 'Conversation';
              const lastMessagePreview = getLastMessagePreview(conv);
              const isUnread = conv.lastMessageSent && !conv.lastMessageSent.isSeen;

              return (
                <li key={conv.id}>
                  <button
                    onClick={() => onSelect(conv.id)}
                    className={`w-full flex items-center px-6 py-4 hover:bg-muted transition-all duration-200 ease-in-out group ${
                      isActive ? 'bg-muted' : ''
                    }`}
                  >
                    <div className="mr-4 flex-shrink-0 transform group-hover:scale-105 transition-transform duration-200">
                      <Avatar className="h-10 w-10">
                        {user?.image ? (
                          <AvatarImage src={user.image} alt={user?.userName || name} />
                        ) : (
                          <AvatarFallback>
                            {(
                              `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}` ||
                              `${user?.userName?.[0] ?? ''}`
                            ).toUpperCase()}
                          </AvatarFallback>
                        )}
                      </Avatar>
                    </div>

                    <div className="text-left flex-1 min-w-0">
                      <div className="text-base font-medium text-foreground mb-0.5 truncate">
                        {name}
                      </div>
                      <div
                        className={`text-sm truncate transition-colors duration-200 ${
                          isUnread
                            ? 'text-foreground font-semibold'
                            : 'text-muted-foreground group-hover:text-foreground'
                        }`}
                        title={lastMessagePreview}
                      >
                        {lastMessagePreview}
                      </div>
                    </div>

                    {isUnread && (
                      <div className="ml-3 w-3 h-3 rounded-full bg-primary flex-shrink-0 animate-pulse" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {hasMore && (
          <div className="p-6">
            <button
              onClick={onLoadMore}
              className="w-full py-3 px-4 text-sm  text-primary dark:text-white hover: text-primary dark:text-white bg-muted hover:bg-muted rounded-lg transition-all duration-200 font-medium"
            >
              Load more conversations
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConversationList;
