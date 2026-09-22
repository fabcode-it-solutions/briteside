import { useEffect, useMemo, useRef, useState } from 'react';
import { Socket } from 'socket.io-client';
import { connectSocket, getSocket } from '@/lib/socket';
import { useAuth } from '@/contexts/AuthContext';
import { Notification } from '@/types/notification';

export const useNotificationSocket = (onNewNotification: (notification: Notification) => void) => {
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;

    // Always reuse same namespace socket
    const socket = connectSocket('/notification');
    socketRef.current = socket;

    // Join both conventions to be safe with server-side room naming
    // Some servers emit to the raw userId, others to a prefixed key
    const rooms = [`user:${user.id}`, `${user.id}`];

    const handleConnect = () => {
      setIsConnected(true);

      rooms.forEach(r => {
        socket.emit('join', r);
      });
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleNewNotification = (payload: Notification) => {
      onNewNotification(payload);
    };

    // Attach listeners
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('notification:new', handleNewNotification);
    socket.on('connect_error', err => {
      console.warn('[Socket][notification] connect_error', err);
    });

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('notification:new', handleNewNotification);
    };
  }, [user?.id]);

  return useMemo(
    () => ({
      socket: socketRef.current,
      isConnected,
    }),
    [isConnected]
  );
};
