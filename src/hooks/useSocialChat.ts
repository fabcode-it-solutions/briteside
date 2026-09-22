import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { useUserStore } from '@/stores/userStore';
import { useSocialSocket } from '@/hooks/useSocialSocket';
import type {
  ConversationsResponse,
  CreateConversationRequest,
  MessagesResponse,
  SendSocialMessageRequest,
  SocialConversation,
  SocialConversationUser,
  SocialMessage,
  SocialMessageMetadata,
} from '@/types/socialChat';

interface UseSocialConversationsReturn {
  conversations: SocialConversation[];
  loading: boolean;
  error: string | null;
  page: number;
  hasMore: boolean;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
  removeConversation: (conversationId: string) => void;
  // startConversation accepts an optional secondUser hint to hydrate the list immediately
  startConversation: (
    userId: string,
    secondUserHint?: Partial<SocialConversationUser>
  ) => Promise<SocialConversation>;
}

interface UseSocialMessagesReturn {
  messages: SocialMessage[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
  sendMessage: (data: SendSocialMessageRequest) => Promise<SocialMessage | null>;
  markSeen: (messageId: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;
  updateMessage: (
    messageId: string,
    updates: { content?: string; metadata?: SocialMessageMetadata }
  ) => Promise<void>;
  // Apply incoming realtime events without refetching
  applyIncomingMessage: (message: SocialMessage) => void;
  applyIncomingSeen: (data: { messageId: string; seenAt?: string | null }) => void;
  applyIncomingDeleted: (data: { messageId: string }) => void;
}

export const useSocialConversations = ({
  limit = 20,
}: { limit?: number } = {}): UseSocialConversationsReturn => {
  const [conversations, setConversations] = useState<SocialConversation[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useUserStore();
  const { onConversationUpsert, onConversationDeleted, onNewMessage, onSeen } = useSocialSocket();

  const load = useCallback(
    async (pageToLoad: number, replace = false) => {
      try {
        setLoading(true);
        setError(null);
        const response = await apiClient.get('/socialChat/conversations', {
          page: pageToLoad.toString(),
          limit: limit.toString(),
        });
        const data: ConversationsResponse = response.data;
        setHasMore(data.hasMore);
        setPage(pageToLoad);
        setConversations(prev => (replace ? data.conversations : [...prev, ...data.conversations]));
      } catch (err) {
        console.error('Failed to load conversations', err);
        setError(err instanceof Error ? err.message : 'Failed to load conversations');
      } finally {
        setLoading(false);
      }
    },
    [limit]
  );

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    await load(page + 1);
  }, [loading, hasMore, page, load]);

  const refresh = useCallback(async () => {
    await load(1, true);
  }, [load]);

  const startConversation = useCallback(
    async (userId: string, secondUserHint?: Partial<SocialConversationUser>) => {
      const body: CreateConversationRequest = { userId };
      const response = await apiClient.post('/socialChat/conversations', body);
      const conversation: SocialConversation = response.data.conversation || response.data;

      // If backend didn't return secondUser (sometimes APIs return only id),
      // hydrate it from the provided hint so the UI can render immediately.
      if (!conversation.secondUser && secondUserHint) {
        conversation.secondUser = {
          id: secondUserHint.id as string,
          firstName: secondUserHint.firstName || '',
          lastName: secondUserHint.lastName || '',
          image: secondUserHint.image ?? undefined,
        };
      }

      // Prepend or update list
      setConversations(prev => {
        const existingIdx = prev.findIndex(c => c.id === conversation.id);
        if (existingIdx >= 0) {
          const updated = [...prev];
          updated[existingIdx] = conversation;
          return updated;
        }
        return [conversation, ...prev];
      });
      return conversation;
    },
    []
  );

  const removeConversation = useCallback((conversationId: string) => {
    setConversations(prev => prev.filter(c => c.id !== conversationId));
  }, []);

  useEffect(() => {
    load(1, true);
  }, [load]);

  // Realtime conversation updates
  useEffect(() => {
    const unsubUpsert = onConversationUpsert?.(({ conversation }) => {
      setConversations(prev => {
        const idx = prev.findIndex(c => c.id === conversation.id);
        if (idx >= 0) {
          const copy = [...prev];
          // Preserve lastMessageSent from existing entry if the upsert payload lacks it
          copy[idx] = { ...copy[idx], ...conversation };
          return copy;
        }
        return [conversation, ...prev];
      });
    });
    const unsubDeleted = onConversationDeleted?.(({ conversationId }) => {
      setConversations(prev => prev.filter(c => c.id !== conversationId));
    });
    const unsubNewMessage = onNewMessage?.(({ conversationId, message }) => {
      // 1. Ignore if I sent it (I've already seen it)
      if (message.senderId === user?.id) return;

      setConversations(prev => {
        const existingIdx = prev.findIndex(c => c.id === conversationId);

        // Create the updated last message object
        const updatedLastMessage = {
          id: message.id,
          senderId: message.senderId,
          messageType: message.messageType,
          content: message.content ?? null,
          metadata: message.metadata,
          isSeen: message.isSeen,
          createdAt: message.createdAt,
        };

        if (existingIdx > -1) {
          // 2. If it exists, move it to the top and update message
          const updatedConv = {
            ...prev[existingIdx],
            lastMessageSent: updatedLastMessage,
            updatedAt: message.createdAt, // Ensure it sorts to top
          };
          const filtered = prev.filter(c => c.id !== conversationId);
          return [updatedConv, ...filtered];
        } else {
          /** * 3. CRITICAL: If the conversation isn't in the current list (stale or paged),
           * we should ideally refresh or the Provider will miss the unread count.
           * For now, we can wait for the socket 'onConversationUpsert'
           * or trigger a silent refresh:
           */
          refresh();
          return prev;
        }
      });
    });
    const unsubSeen = onSeen?.(({ conversationId }) => {
      setConversations(prev =>
        prev.map(c =>
          c.id === conversationId && c.lastMessageSent && !c.lastMessageSent.isSeen
            ? { ...c, lastMessageSent: { ...c.lastMessageSent, isSeen: true } }
            : c
        )
      );
    });
    return () => {
      unsubUpsert?.();
      unsubDeleted?.();
      unsubNewMessage?.();
      unsubSeen?.();
    };
  }, [onConversationUpsert, onConversationDeleted, onNewMessage, onSeen]);

  return {
    conversations,
    loading,
    error,
    page,
    hasMore,
    loadMore,
    refresh,
    removeConversation,
    startConversation,
  };
};

export const useSocialMessages = (
  conversationId?: string,
  { limit = 50 }: { limit?: number } = {}
): UseSocialMessagesReturn => {
  const [messages, setMessages] = useState<SocialMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const pageRef = useRef(1);
  const seqRef = useRef(0);
  const seqMapRef = useRef<Map<string, number>>(new Map());

  const getTime = (d: string | undefined): number => {
    if (!d) return 0;
    const t = Date.parse(d);
    return Number.isNaN(t) ? 0 : t;
  };
  const compareMessages = (a: SocialMessage, b: SocialMessage): number => {
    const ta = getTime(a.createdAt);
    const tb = getTime(b.createdAt);
    if (ta !== tb) return ta - tb;
    const sa = seqMapRef.current.get(a.id) ?? 0;
    const sb = seqMapRef.current.get(b.id) ?? 0;
    if (sa !== sb) return sa - sb;
    return (a.id || '').localeCompare(b.id || '');
  };
  const sortAsc = (arr: SocialMessage[]) => [...arr].sort(compareMessages);
  const ensureSeq = (arr: SocialMessage[]) => {
    for (const m of arr) {
      if (!seqMapRef.current.has(m.id)) {
        seqMapRef.current.set(m.id, ++seqRef.current);
      }
    }
  };

  const refresh = useCallback(async () => {
    if (!conversationId) return;
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get(`/socialChat/conversations/${conversationId}/messages`, {
        page: '1',
        limit: limit.toString(),
      });
      const data: MessagesResponse = response.data;
      // Assign sequence in server-returned order
      for (const m of data.messages) {
        if (!seqMapRef.current.has(m.id)) {
          seqMapRef.current.set(m.id, ++seqRef.current);
        }
      }
      setMessages(sortAsc(data.messages));
      setHasMore(data.hasMore);
      pageRef.current = 1;
    } catch (err) {
      console.error('Failed to load messages', err);
      setError(err instanceof Error ? err.message : 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [conversationId, limit]);

  const loadMore = useCallback(async () => {
    if (!conversationId || loading || !hasMore) return;
    const nextPage = pageRef.current + 1;
    try {
      setLoading(true);
      const response = await apiClient.get(`/socialChat/conversations/${conversationId}/messages`, {
        page: nextPage.toString(),
        limit: limit.toString(),
      });
      const data: MessagesResponse = response.data;
      setMessages(prev => {
        // Filter out any duplicates and prepend the older messages
        const newMessages = data.messages.filter(m => !prev.some(x => x.id === m.id));
        ensureSeq(newMessages);
        const merged = [...newMessages, ...prev];
        return sortAsc(merged);
      });
      setHasMore(data.hasMore);
      pageRef.current = nextPage;
    } catch (err) {
      console.error('Failed to load more messages', err);
    } finally {
      setLoading(false);
    }
  }, [conversationId, limit, loading, hasMore]);

  const sendMessage = useCallback(
    async (data: SendSocialMessageRequest) => {
      if (!conversationId) return null;
      try {
        const response = await apiClient.post(
          `/socialChat/conversations/${conversationId}/messages`,
          data
        );
        const message: SocialMessage = response.data.message || response.data;
        // Prefer rendering from socket echo to avoid duplicates; do not append here
        return message;
      } catch (err) {
        console.error('Failed to send message', err);
        setError(err instanceof Error ? err.message : 'Failed to send message');
        return null;
      }
    },
    [conversationId]
  );

  const markSeen = useCallback(async (messageId: string) => {
    try {
      await apiClient.post(`/socialChat/messages/${messageId}/seen`);
      setMessages(prev =>
        prev.map(m =>
          m.id === messageId ? { ...m, isSeen: true, seenAt: new Date().toISOString() } : m
        )
      );
    } catch (err) {
      console.error('Failed to mark message seen', err);
    }
  }, []);

  const deleteMessage = useCallback(async (messageId: string) => {
    try {
      await apiClient.delete(`/socialChat/messages/${messageId}`);
      setMessages(prev => prev.filter(m => m.id !== messageId));
    } catch (err) {
      console.error('Failed to delete message', err);
    }
  }, []);

  const updateMessage = useCallback(
    async (messageId: string, updates: { content?: string; metadata?: SocialMessageMetadata }) => {
      try {
        const response = await apiClient.patch(
          `/socialChat/conversations/messages/${messageId}`,
          updates
        );
        const updatedMessage: SocialMessage = response.data.message || response.data;
        // Update local state
        ensureSeq([updatedMessage]);
        setMessages(prev => sortAsc(prev.map(m => (m.id === messageId ? updatedMessage : m))));
      } catch (err) {
        console.error('Failed to update message', err);
        throw err;
      }
    },
    []
  );

  // External realtime event appliers
  const applyIncomingMessage = useCallback(
    (message: SocialMessage) => {
      if (!conversationId || message.conversationId !== conversationId) return;
      setMessages(prev => {
        if (prev.some(m => m.id === message.id)) return prev;
        ensureSeq([message]);
        const merged = [...prev, message];
        return sortAsc(merged);
      });
    },
    [conversationId]
  );

  const applyIncomingSeen = useCallback((data: { messageId: string; seenAt?: string | null }) => {
    setMessages(prev =>
      prev.map(m =>
        m.id === data.messageId
          ? {
              ...m,
              isSeen: true,
              seenAt: data.seenAt ?? m.seenAt ?? new Date().toISOString(),
            }
          : m
      )
    );
  }, []);

  const applyIncomingDeleted = useCallback((data: { messageId: string }) => {
    setMessages(prev => prev.filter(m => m.id !== data.messageId));
  }, []);

  useEffect(() => {
    if (conversationId) {
      refresh();
    } else {
      setMessages([]);
      setHasMore(true);
      pageRef.current = 1;
    }
  }, [conversationId, refresh]);

  return {
    messages,
    loading,
    error,
    hasMore,
    loadMore,
    refresh,
    sendMessage,
    markSeen,
    deleteMessage,
    updateMessage,
    applyIncomingMessage,
    applyIncomingSeen,
    applyIncomingDeleted,
  };
};
