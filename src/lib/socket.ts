import { io, Socket } from 'socket.io-client';
import { backendAuth } from './auth/backend-auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3330/api';

function getBaseOrigin() {
  try {
    const url = new URL(API_BASE_URL);
    return `${url.protocol}//${url.host}`;
  } catch {
    return API_BASE_URL.replace(/\/$/, '').replace(/\/api$/, '');
  }
}

// Maintain a map of sockets keyed by namespace ('' or '/notification', '/chat', etc.)
const sockets: Record<string, Socket | null> = {};

/**
 * Connects to the socket server for an optional namespace.
 * Pass namespace like '/notification' or '/chat'.
 */
export function connectSocket(namespace = ''): Socket {
  const key = namespace || '/';
  const existing = sockets[key];
  if (existing) {
    // If a socket object already exists for this namespace, reuse it.
    // If it's not currently connected, ask it to connect.
    try {
      if (!existing.connected) existing.connect();
    } catch (e) {
      console.error('Socket reconnect error:', e);
    }
    return existing;
  }

  const token = backendAuth.getToken();
  const url = getBaseOrigin() + (namespace || '');
  const s = io(url, {
    transports: ['websocket'],
    withCredentials: true,
    auth: token ? { token } : undefined,
    autoConnect: true,
  });

  sockets[key] = s;
  return s;
}

export function getSocket(namespace = ''): Socket | null {
  const key = namespace || '/';
  return sockets[key] ?? null;
}

/**
 * Disconnect a specific namespace socket, or all sockets if no namespace provided.
 */
export function disconnectSocket(namespace?: string) {
  if (namespace) {
    const key = namespace || '/';
    try {
      sockets[key]?.disconnect();
    } finally {
      delete sockets[key];
    }
    return;
  }

  try {
    Object.keys(sockets).forEach(k => sockets[k]?.disconnect());
  } finally {
    Object.keys(sockets).forEach(k => delete sockets[k]);
  }
}
