import { useEffect, useMemo, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { connectSocket, getSocket } from '@/lib/socket';
import type { ChatMessage } from '@/types/chat';

type NewMessagePayload = { chatRoomId: string; message: ChatMessage };
type ReadPayload = { chatRoomId: string; userId: string; messageId?: string };
type ReactionPayload = {
  chatRoomId?: string;
  messageId: string;
  emoji: string;
  userId: string;
};
type CallStatusPayload = {
  chatRoomId: string;
  messageId: string;
  callId: string;
  callStatus: 'active' | 'ended';
};

export interface UseEventChatSocketApi {
  socket: Socket | null;
  isConnected: boolean;
  joinEventChatRoom: (chatRoomId: string) => void;
  leaveEventChatRoom: (chatRoomId: string) => void;
  onNewMessage: (handler: (payload: NewMessagePayload) => void) => () => void;
  onReadReceipt: (handler: (payload: ReadPayload) => void) => () => void;
  onReactionAdded: (handler: (payload: ReactionPayload) => void) => () => void;
  onReactionRemoved: (handler: (payload: ReactionPayload) => void) => () => void;
  onCallStatusUpdate: (handler: (payload: CallStatusPayload) => void) => () => void;
}

/**
 * Event Chat Socket hook
 * - Joins a room: `event:chat:<chatRoomId>` using the generic `join` event (same convention as social socket)
 * - Listens to server broadcasts:
 *   - `chat:new_message`
 *   - `chat:read`
 *   - `chat:reaction_added`
 *   - `chat:reaction_removed`
 */
export const useEventChatSocket = (chatRoomId?: string): UseEventChatSocketApi => {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const joinedRoomsRef = useRef<Set<string>>(new Set());

  // Ensure a single socket connection and track connectivity
  useEffect(() => {
    // connect to event namespace
    const s = connectSocket('/event');
    socketRef.current = s;

    const onConnect = () => {
      setIsConnected(true);
      // Re-join all rooms on (re)connect
      for (const room of joinedRoomsRef.current) {
        s.emit('join', room);
      }
    };
    const onDisconnect = () => setIsConnected(false);
    const onReconnect = () => {
      for (const room of joinedRoomsRef.current) {
        s.emit('join', room);
      }
    };

    s.on('connect', onConnect);
    s.on('disconnect', onDisconnect);
    s.on('reconnect', onReconnect);

    return () => {
      s.off('connect', onConnect);
      s.off('disconnect', onDisconnect);
      s.off('reconnect', onReconnect);
      // Do not disconnect globally; other features may rely on the same socket
    };
  }, []);

  // Auto-join the event chat room when chatRoomId changes
  useEffect(() => {
    const s = socketRef.current;
    if (!s) return;

    if (chatRoomId) {
      // Join both naming conventions to match backend emissions
      // Backend emits: io.to(chatRoomId) ...
      const rawRoom = `${chatRoomId}`;
      const prefixedRoom = `event:chat:${chatRoomId}`;
      [rawRoom, prefixedRoom].forEach(room => {
        joinedRoomsRef.current.add(room);
        s.emit('join', room);
      });
    }

    return () => {
      if (chatRoomId) {
        const rawRoom = `${chatRoomId}`;
        const prefixedRoom = `event:chat:${chatRoomId}`;
        joinedRoomsRef.current.delete(rawRoom);
        joinedRoomsRef.current.delete(prefixedRoom);
        // Optionally: socketRef.current?.emit('leave', room)
      }
    };
  }, [chatRoomId]);

  const api = useMemo<UseEventChatSocketApi>(() => {
    return {
      socket: socketRef.current,
      isConnected,
      joinEventChatRoom: (id: string) => {
        const s = socketRef.current;
        if (!s || !id) return;
        const rawRoom = `${id}`;
        const prefixedRoom = `event:chat:${id}`;
        [rawRoom, prefixedRoom].forEach(room => {
          joinedRoomsRef.current.add(room);
          s.emit('join', room);
        });
      },
      leaveEventChatRoom: (id: string) => {
        if (!id) return;
        const rawRoom = `${id}`;
        const prefixedRoom = `event:chat:${id}`;
        joinedRoomsRef.current.delete(rawRoom);
        joinedRoomsRef.current.delete(prefixedRoom);
        // If server supports: socketRef.current?.emit('leave', room)
      },
      onNewMessage: handler => {
        const s = getSocket('/event');
        if (!s) return () => void 0;
        const listener = (payload: NewMessagePayload) => handler(payload);
        s.on('chat:new_message', listener);
        return () => s.off('chat:new_message', listener);
      },
      onReadReceipt: handler => {
        const s = getSocket('/event');
        if (!s) return () => void 0;
        const listener = (payload: ReadPayload) => handler(payload);
        s.on('chat:read', listener);
        return () => s.off('chat:read', listener);
      },
      onReactionAdded: handler => {
        const s = getSocket('/event');
        if (!s) return () => void 0;
        const listener = (payload: ReactionPayload) => handler(payload);
        s.on('chat:reaction_added', listener);
        return () => s.off('chat:reaction_added', listener);
      },
      onReactionRemoved: handler => {
        const s = getSocket('/event');
        if (!s) return () => void 0;
        const listener = (payload: ReactionPayload) => handler(payload);
        s.on('chat:reaction_removed', listener);
        return () => s.off('chat:reaction_removed', listener);
      },
      onCallStatusUpdate: handler => {
        const s = getSocket('/event');
        if (!s) return () => void 0;
        const listener = (payload: CallStatusPayload) => handler(payload);
        s.on('chat:call_status_update', listener);
        return () => s.off('chat:call_status_update', listener);
      },
    };
  }, [isConnected]);

  return api;
};
