import { useState, useCallback, useEffect, useRef } from 'react';
import { apiClient } from '@/lib/api-client';
import { useUserStore } from '@/stores/userStore';
import {
  EventChatRoom,
  ChatMessage,
  ChatParticipant,
  ChatAccess,
  SendMessageData,
  MessagesResponse,
  ParticipantsResponse,
  ChatAccessList,
  MessageReaction,
} from '@/types/chat';

interface UseEventChatReturn {
  // Chat room
  chatRoom: EventChatRoom | null;
  chatAccess: ChatAccess | null;
  loading: boolean;
  error: string | null;
  chatAccessList: ChatAccessList[] | null;

  // Messages
  messages: ChatMessage[];
  messagesLoading: boolean;
  hasMoreMessages: boolean;

  // Participants
  participants: ChatParticipant[];
  participantsLoading: boolean;

  // Actions
  checkAccess: (eventId: string) => Promise<void>;
  getChatRoom: (eventId: string) => Promise<void>;
  sendMessage: (data: SendMessageData) => Promise<ChatMessage | null>;
  loadMessages: (options?: { before?: string; after?: string }) => Promise<void>;
  loadMoreMessages: () => Promise<void>;
  markAsRead: (messageId?: string) => Promise<void>;
  addReaction: (messageId: string, emoji: string) => Promise<void>;
  removeReaction: (messageId: string, emoji: string) => Promise<void>;
  loadParticipants: () => Promise<ChatParticipant[]>;

  // Real-time (placeholder for WebSocket integration)
  isConnected: boolean;

  // Real-time updaters (used by socket hook)
  applyIncomingMessage: (message: ChatMessage) => void;
  applyReactionAdded: (messageId: string, emoji: string, userId: string) => void;
  applyReactionRemoved: (messageId: string, emoji: string, userId: string) => void;
  applyCallStatusUpdate: (messageId: string, callStatus: string) => void;
}

export const useEventChat = (eventId?: string): UseEventChatReturn => {
  const [chatRoom, setChatRoom] = useState<EventChatRoom | null>(null);
  const [chatAccess, setChatAccess] = useState<ChatAccess | null>(null);
  const [chatAccessList, setChatAccessList] = useState<ChatAccessList[] | null>(null);
  const [accessLoading, setAccessLoading] = useState(false);
  const [roomLoading, setRoomLoading] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loading = accessLoading || roomLoading || listLoading;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const messagesPageRef = useRef(1);
  const messagesLoadedRef = useRef(false);

  const [participants, setParticipants] = useState<ChatParticipant[]>([]);
  const [participantsLoading, setParticipantsLoading] = useState(false);

  const [isConnected, setIsConnected] = useState(false);

  const { user } = useUserStore();

  // Utility: ensure unique messages by id while preserving order (first occurrence wins)
  const dedupeById = useCallback((arr: ChatMessage[]): ChatMessage[] => {
    const seen = new Set<string>();
    const out: ChatMessage[] = [];
    for (const m of arr) {
      if (!m?.id) continue;
      if (seen.has(m.id)) continue;
      seen.add(m.id);
      out.push(m);
    }
    return out;
  }, []);

  const checkAccess = useCallback(
    async (eventId: string) => {
      if (!user) return;

      try {
        setAccessLoading(true);
        setError(null);

        const response = await apiClient.get(`/events/${eventId}/chat/access`);

        if (response.success) {
          setChatAccess(response.data);
        }
      } catch (err) {
        console.error('Failed to check chat access:', err);
        setError(err instanceof Error ? err.message : 'Failed to check access');
      } finally {
        setAccessLoading(false);
      }
    },
    [user]
  );

  const chatAccessEventList = useCallback(async () => {
    if (!user) return;
    setListLoading(true);
    setError(null);
    try {
      const response = await apiClient.get(`/events/chat/accessList`);
      if (response.success) {
        setChatAccessList(response.data);
      }
    } catch (error) {
      console.error('Failed to check chat access list:', error);
      setError(error instanceof Error ? error.message : 'Failed to check access list');
    } finally {
      setListLoading(false);
    }
  }, [user]);

  const getChatRoom = useCallback(
    async (eventId: string) => {
      if (!user) return;

      try {
        setRoomLoading(true);
        setError(null);

        const response = await apiClient.get(`/events/${eventId}/chat`);

        if (response.success) {
          setChatRoom(response.data.chatRoom);
          messagesLoadedRef.current = false; // Reset when getting new chat room
        }
      } catch (err) {
        console.error('Failed to get chat room:', err);
        setError(err instanceof Error ? err.message : 'Failed to load chat');
      } finally {
        setRoomLoading(false);
      }
    },
    [user]
  );

  const sendMessage = useCallback(
    async (data: SendMessageData): Promise<ChatMessage | null> => {
      if (!chatRoom || !user) return null;

      try {
        const response = await apiClient.post(`/chat-rooms/${chatRoom.id}/messages`, data);

        // Support both { data: { message } } and { data: ChatMessage } or raw ChatMessage
        const message: ChatMessage = response?.data?.message ?? response?.data ?? response;

        if (message) {
          // Add message to local state for immediate UI update
          setMessages(prev => {
            const next = [...prev, message];
            return dedupeById(next);
          });

          // Update unread count for current user (reset to 0)
          setChatRoom(prev => (prev ? { ...prev, unreadCount: 0 } : null));

          return message;
        }

        return null;
      } catch (err) {
        console.error('Failed to send message:', err);
        setError(err instanceof Error ? err.message : 'Failed to send message');
        throw err;
      }
    },
    [chatRoom, user, dedupeById]
  );

  const loadMessages = useCallback(
    async (options: { before?: string; after?: string } = {}) => {
      if (!chatRoom) return;

      try {
        setMessagesLoading(true);
        setError(null);

        const params = new URLSearchParams({
          page: '1',
          limit: '50',
          ...options,
        });

        const response = await apiClient.get(`/chat-rooms/${chatRoom.id}/messages?${params}`);

        if (response.success) {
          const data: MessagesResponse = response.data;

          if (options.before || options.after) {
            // Append to existing messages
            setMessages(prev => {
              const newMessages = data.messages.filter(
                msg => !prev.some(existing => existing.id === msg.id)
              );
              return options.before ? [...newMessages, ...prev] : [...prev, ...newMessages];
            });
          } else {
            // Replace all messages
            setMessages(dedupeById(data.messages));
            messagesPageRef.current = 1;
            messagesLoadedRef.current = true;
          }

          setHasMoreMessages(data.hasMore);
        }
      } catch (err) {
        console.error('Failed to load messages:', err);
        setError(err instanceof Error ? err.message : 'Failed to load messages');
      } finally {
        setMessagesLoading(false);
      }
    },
    [chatRoom]
  );

  const loadMoreMessages = useCallback(async () => {
    if (!chatRoom || !hasMoreMessages || messagesLoading) return;

    const oldestMessage = messages[0];
    if (oldestMessage) {
      await loadMessages({ before: oldestMessage.id });
    }
  }, [chatRoom, hasMoreMessages, messagesLoading, messages, loadMessages]);

  const markAsRead = useCallback(
    async (messageId?: string) => {
      if (!chatRoom || !user) return;

      try {
        await apiClient.post(`/chat-rooms/${chatRoom.id}/read`, {
          messageId,
        });

        // Update local unread count
        setChatRoom(prev => (prev ? { ...prev, unreadCount: 0 } : null));
      } catch (err) {
        console.error('Failed to mark as read:', err);
      }
    },
    [chatRoom, user]
  );

  const addReaction = useCallback(
    async (messageId: string, emoji: string) => {
      if (!user) return;

      try {
        const response = await apiClient.post(`/messages/${messageId}/reactions`, {
          emoji,
        });

        if (response.success) {
          // Update message reactions in local state
          setMessages(prev =>
            prev.map(msg => {
              if (msg.id === messageId) {
                const existingReaction = msg.reactions?.find(
                  r => r.userId === user.id && r.emoji === emoji
                );

                if (!existingReaction) {
                  return {
                    ...msg,
                    reactions: [...(msg.reactions || []), response.data.reaction],
                  };
                }
              }
              return msg;
            })
          );
        }
      } catch (err) {
        console.error('Failed to add reaction:', err);
      }
    },
    [user]
  );

  const removeReaction = useCallback(
    async (messageId: string, emoji: string) => {
      if (!user) return;

      try {
        await apiClient.delete(
          `/messages/${messageId}/reactions?emoji=${encodeURIComponent(emoji)}`
        );

        // Update message reactions in local state
        setMessages(prev =>
          prev.map(msg => {
            if (msg.id === messageId) {
              return {
                ...msg,
                reactions: (msg.reactions || []).filter(
                  r => !(r.userId === user.id && r.emoji === emoji)
                ),
              };
            }
            return msg;
          })
        );
      } catch (err) {
        console.error('Failed to remove reaction:', err);
      }
    },
    [user]
  );

  const loadParticipants = useCallback(async (): Promise<ChatParticipant[]> => {
    if (!chatRoom) return [];

    try {
      setParticipantsLoading(true);

      const response = await apiClient.get(`/chat-rooms/${chatRoom.id}/participants`);

      if (response.success) {
        const data = response.data as ParticipantsResponse;
        setParticipants(data.participants);
        return data.participants;
      }
      return [];
    } catch (err) {
      console.error('Failed to load participants:', err);
      return [];
    } finally {
      setParticipantsLoading(false);
    }
  }, [chatRoom]);

  // Auto-mark messages as read when chat room changes
  useEffect(() => {
    if (chatRoom && chatRoom.unreadCount > 0) {
      const timer = setTimeout(() => {
        markAsRead();
      }, 2000); // Mark as read after 2 seconds

      return () => clearTimeout(timer);
    }
  }, [chatRoom?.id, chatRoom?.unreadCount, markAsRead]);

  // Load messages when chat room is available (only once)
  useEffect(() => {
    if (chatRoom && !messagesLoadedRef.current) {
      loadMessages();
    }

    // Cleanup when chat room changes
    return () => {
      if (chatRoom) {
        setMessages([]);
        messagesLoadedRef.current = false;
      }
    };
  }, [chatRoom?.id]);

  useEffect(() => {
    chatAccessEventList();
  }, [chatAccessEventList]);

  return {
    // Chat room
    chatRoom,
    chatAccess,
    chatAccessList,
    loading,
    error,

    // Messages
    messages,
    messagesLoading,
    hasMoreMessages,

    // Participants
    participants,
    participantsLoading,

    // Actions
    checkAccess,
    getChatRoom,
    sendMessage,
    loadMessages,
    loadMoreMessages,
    markAsRead,
    addReaction,
    removeReaction,
    loadParticipants,

    // Real-time
    isConnected,

    // Real-time updaters
    applyIncomingMessage: (message: ChatMessage) => {
      if (!chatRoom || message.eventChatRoomId !== chatRoom.id) return;
      setMessages(prev => {
        if (prev.some(m => m.id === message.id)) return prev;
        const next = [...prev, message];
        return dedupeById(next);
      });
      // Reset unread for current user
      setChatRoom(prev => (prev ? { ...prev, unreadCount: 0 } : null));
    },
    applyReactionAdded: (messageId: string, emoji: string, userId: string) => {
      setMessages(prev =>
        prev.map(msg => {
          if (msg.id !== messageId) return msg;
          const exists = (msg.reactions || []).some(r => r.userId === userId && r.emoji === emoji);
          if (exists) return msg;
          const newReaction = {
            id: `${messageId}:${userId}:${emoji}`,
            messageId,
            userId,
            emoji,
            createdAt: new Date().toISOString(),
            user: {
              id: userId,
              firstName: '',
              lastName: '',
            },
          } as MessageReaction; // minimal shape for UI counters
          return { ...msg, reactions: [...(msg.reactions || []), newReaction] };
        })
      );
    },
    applyReactionRemoved: (messageId: string, emoji: string, userId: string) => {
      setMessages(prev =>
        prev.map(msg => {
          if (msg.id !== messageId) return msg;
          return {
            ...msg,
            reactions: (msg.reactions || []).filter(
              r => !(r.userId === userId && r.emoji === emoji)
            ),
          };
        })
      );
    },
    applyCallStatusUpdate: (messageId: string, callStatus: string) => {
      setMessages(prev =>
        prev.map(msg => {
          if (msg.id !== messageId) return msg;
          return {
            ...msg,
            metadata: {
              ...msg.metadata,
              callStatus,
            },
          };
        })
      );
    },
  };
};
