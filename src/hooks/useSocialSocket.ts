import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Socket } from 'socket.io-client';
import { connectSocket, disconnectSocket, getSocket } from '@/lib/socket';
import type { SocialConversation, SocialMessage } from '@/types/socialChat';
import { useUserStore } from '@/stores/userStore';

type NewMessagePayload = { conversationId: string; message: SocialMessage };
type SeenPayload = { messageId: string; conversationId: string };
type DeletedPayload = { messageId: string; conversationId: string };
type ConvUpsertPayload = { conversation: SocialConversation };
type ConvDeletedPayload = { conversationId: string };

type MessageHandler = (payload: NewMessagePayload) => void;
type SeenHandler = (payload: SeenPayload) => void;
type DeletedHandler = (payload: DeletedPayload) => void;
type ConvUpsertHandler = (payload: ConvUpsertPayload) => void;
type ConvDeletedHandler = (payload: ConvDeletedPayload) => void;
type PriorityMessagePayload = {
  messageId: string;
  conversationId: string | null;
  senderId: string;
  amount: number;
  subject: string | null;
  messageContent: string | null;
  paidAt: string | null;
  talentProfileId?: string | null;
};
type PriorityMessageHandler = (payload: PriorityMessagePayload) => void;

export const useSocialSocket = () => {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const joinedRoomsRef = useRef<Set<string>>(new Set());
  const { user } = useUserStore();

  useEffect(() => {
    const s = connectSocket('/chat');
    socketRef.current = s;

    const doJoinAll = () => {
      setIsConnected(true);
      if (user?.id) {
        s.emit('join', `user:${user.id}`);
        s.emit('join', user.id);
        joinedRoomsRef.current.add(`user:${user.id}`);
        joinedRoomsRef.current.add(user.id);
      }
      joinedRoomsRef.current.forEach(room => s.emit('join', room));
    };

    if (s.connected) doJoinAll();
    s.on('connect', doJoinAll);
    s.on('reconnect', doJoinAll);
    s.on('disconnect', () => setIsConnected(false));

    return () => {
      s.off('connect', doJoinAll);
      s.off('reconnect', doJoinAll);
      s.off('disconnect');
    };
  }, [user?.id]);

  // ✅ Stable refs for callbacks — never change identity
  const onNewMessage = useCallback((handler: MessageHandler) => {
    const s = socketRef.current ?? getSocket('/chat');
    if (!s) return () => void 0;
    s.on('social:message:new', handler);
    return () => s.off('social:message:new', handler);
  }, []); // no deps — uses ref

  const onSeen = useCallback((handler: SeenHandler) => {
    const s = socketRef.current ?? getSocket('/chat');
    if (!s) return () => void 0;
    s.on('social:message:seen', handler);
    return () => s.off('social:message:seen', handler);
  }, []);

  const onDeleted = useCallback((handler: DeletedHandler) => {
    const s = socketRef.current ?? getSocket('/chat');
    if (!s) return () => void 0;
    s.on('social:message:deleted', handler);
    return () => s.off('social:message:deleted', handler);
  }, []);

  const onConversationUpsert = useCallback((handler: ConvUpsertHandler) => {
    const s = socketRef.current ?? getSocket('/chat');
    if (!s) return () => void 0;
    s.on('social:conversation:upsert', handler);
    return () => s.off('social:conversation:upsert', handler);
  }, []);

  const onConversationDeleted = useCallback((handler: ConvDeletedHandler) => {
    const s = socketRef.current ?? getSocket('/chat');
    if (!s) return () => void 0;
    s.on('social:conversation:deleted', handler);
    return () => s.off('social:conversation:deleted', handler);
  }, []);

  const joinConversation = useCallback((conversationId: string) => {
    const room = `social:conversation:${conversationId}`;
    joinedRoomsRef.current.add(room);
    socketRef.current?.emit('join', room);
  }, []);

  const leaveConversation = useCallback((conversationId: string) => {
    const room = `social:conversation:${conversationId}`;
    joinedRoomsRef.current.delete(room);
  }, []);
  const onPriorityMessage = useCallback((handler: PriorityMessageHandler) => {
    const s = socketRef.current ?? getSocket('/chat');
    if (!s) return () => void 0;
    s.on('priority:message:received', handler);
    return () => s.off('priority:message:received', handler);
  }, []);

  return {
    socket: socketRef.current,
    isConnected,
    joinConversation,
    leaveConversation,
    onNewMessage,
    onSeen,
    onDeleted,
    onConversationUpsert,
    onConversationDeleted,
    onPriorityMessage,
  };
};
