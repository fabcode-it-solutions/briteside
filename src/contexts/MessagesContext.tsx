'use client';

import React, {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useSocialConversations } from '@/hooks/useSocialChat';
import { useEventChat } from '@/hooks/useEventChat';
import { useSocialSocket } from '@/hooks/useSocialSocket';
import { useUserStore } from '@/stores/userStore';
import { usePathname, useSearchParams } from 'next/navigation';
import type { SocialConversation, SocialConversationUser } from '@/types/socialChat';
import type { ChatAccessList } from '@/types/chat';

interface MessagesContextType {
  conversations: SocialConversation[];
  chatAccessList: ChatAccessList[] | null;
  unreadCount: number;
  unreadPriorityCount: number; // ✅ NEW — exposed so sidebar/badge can use it
  loading: boolean;
  hasMore: boolean;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
  removeConversation: (id: string) => void;
  startConversation: (
    userId: string,
    hint?: Partial<SocialConversationUser>
  ) => Promise<SocialConversation>;
  // ✅ NEW — call this when user opens the Priority tab to clear the badge
  markPriorityRead: (messageId?: string) => void;
}

const MessagesContext = createContext<MessagesContextType | undefined>(undefined);

interface MessagesRouteSyncProps {
  onRouteChange: (
    pathname: string | null,
    conversationId: string | null,
    tab: string | null
  ) => void;
}

function MessagesRouteSync({ onRouteChange }: MessagesRouteSyncProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    onRouteChange(pathname ?? null, searchParams.get('conversationId'), searchParams.get('tab'));
  }, [onRouteChange, pathname, searchParams]);

  return null;
}

export function MessagesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useUserStore();
  const { onNewMessage, onSeen, onPriorityMessage } = useSocialSocket();

  const {
    conversations,
    loading,
    hasMore,
    loadMore,
    refresh,
    removeConversation,
    startConversation,
  } = useSocialConversations();

  const { chatAccessList } = useEventChat();

  // ── General chat unread ──────────────────────────────────────────────────
  const [unreadConvIds, setUnreadConvIds] = useState<Set<string>>(new Set());
  const activeConvIdRef = useRef<string | null>(null);
  const activeTabRef = useRef<string | null>(null);

  // ── Priority unread ──────────────────────────────────────────────────────
  // Store unread priority message IDs so we get an accurate count
  // even when multiple arrive before the user opens the tab.
  const [unreadPriorityIds, setUnreadPriorityIds] = useState<Set<string>>(new Set());

  // Keep user id in a ref so socket callbacks never hold stale closures
  const userIdRef = useRef<string | undefined>(user?.id);
  useEffect(() => {
    userIdRef.current = user?.id;
  }, [user?.id]);

  // ── Track active URL ─────────────────────────────────────────────────────
  const syncActiveRoute = useCallback(
    (pathname: string | null, convId: string | null, tab: string | null) => {
      const isOnMessages =
        pathname?.startsWith('/messages') || pathname?.startsWith('/social/chatbox');

      if (isOnMessages) {
        activeConvIdRef.current = convId;
        activeTabRef.current = tab;

        // Clear general unread when opening that conversation
        if (convId) {
          setUnreadConvIds(prev => {
            if (!prev.has(convId)) return prev;
            const next = new Set(prev);
            next.delete(convId);
            return next;
          });
        }

        // ✅ Clear ALL priority unread when user navigates to priority tab
        if (tab === 'priority') {
          setUnreadPriorityIds(new Set());
        }
      } else {
        activeConvIdRef.current = null;
        activeTabRef.current = null;
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      activeConvIdRef.current = null;
      activeTabRef.current = null;
    };
  }, []);

  // ── Sync initial general unread from API data ────────────────────────────
  useEffect(() => {
    if (!user?.id || conversations.length === 0) return;
    setUnreadConvIds(prev => {
      const next = new Set(prev);
      conversations.forEach(c => {
        const last = c.lastMessageSent;
        if (last && !last.isSeen && last.senderId !== user.id && activeConvIdRef.current !== c.id) {
          next.add(c.id);
        } else if (last?.isSeen || last?.senderId === user.id) {
          next.delete(c.id);
        }
      });
      return next;
    });
  }, [conversations, user?.id]);

  // ── Socket: new general message ──────────────────────────────────────────
  useEffect(() => {
    const unsub = onNewMessage(({ conversationId, message }) => {
      if (message.senderId === userIdRef.current) return;
      if (activeConvIdRef.current === conversationId) return;

      setUnreadConvIds(prev => {
        if (prev.has(conversationId)) return prev;
        const next = new Set(prev);
        next.add(conversationId);
        return next;
      });
    });
    return () => {
      if (unsub) unsub();
    };
  }, [onNewMessage]);

  // ── Socket: seen ─────────────────────────────────────────────────────────
  useEffect(() => {
    const unsub = onSeen(({ conversationId }) => {
      setUnreadConvIds(prev => {
        if (!prev.has(conversationId)) return prev;
        const next = new Set(prev);
        next.delete(conversationId);
        return next;
      });
    });
    return () => {
      if (unsub) unsub();
    };
  }, [onSeen]);

  // ── Socket: new priority message ─────────────────────────────────────────
  useEffect(() => {
    if (!onPriorityMessage) return; // guard until hook is updated

    const unsub = onPriorityMessage(({ messageId }) => {
      // Don't badge if the user is already looking at the priority tab
      if (activeTabRef.current === 'priority') return;

      setUnreadPriorityIds(prev => {
        if (prev.has(messageId)) return prev;
        const next = new Set(prev);
        next.add(messageId);
        return next;
      });
    });
    return () => {
      if (unsub) unsub();
    };
  }, [onPriorityMessage]);

  // ── markPriorityRead — call when user opens Priority tab or a specific msg ──
  const markPriorityRead = useMemo(
    () => (messageId?: string) => {
      if (messageId) {
        setUnreadPriorityIds(prev => {
          if (!prev.has(messageId)) return prev;
          const next = new Set(prev);
          next.delete(messageId);
          return next;
        });
      } else {
        setUnreadPriorityIds(new Set());
      }
    },
    []
  );

  // ── Counts ───────────────────────────────────────────────────────────────
  const eventUnread = useMemo(
    () => (chatAccessList || []).reduce((sum, e) => sum + (e.unreadCount ?? 0), 0),
    [chatAccessList]
  );

  const unreadPriorityCount = unreadPriorityIds.size;

  // Total badge = general + event + priority
  const unreadCount = unreadConvIds.size + eventUnread + unreadPriorityCount;

  // ── Context value ────────────────────────────────────────────────────────
  const value = useMemo(
    () => ({
      conversations,
      chatAccessList,
      unreadCount,
      unreadPriorityCount,
      loading,
      hasMore,
      loadMore,
      refresh,
      removeConversation,
      startConversation,
      markPriorityRead,
    }),
    [
      conversations,
      chatAccessList,
      unreadCount,
      unreadPriorityCount,
      loading,
      hasMore,
      loadMore,
      refresh,
      removeConversation,
      startConversation,
      markPriorityRead,
    ]
  );

  return (
    <MessagesContext.Provider value={value}>
      <Suspense fallback={null}>
        <MessagesRouteSync onRouteChange={syncActiveRoute} />
      </Suspense>
      {children}
    </MessagesContext.Provider>
  );
}

export const useMessagesContext = () => {
  const context = useContext(MessagesContext);
  if (!context) throw new Error('useMessagesContext must be used within a MessagesProvider');
  return context;
};
