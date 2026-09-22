/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { X } from 'lucide-react';
import { useSocialSocket } from '@/hooks/useSocialSocket';
import { useUserStore } from '@/stores/userStore';
import { cn } from '@/lib/utils';
import type { SocialMessage } from '@/types/socialChat';

interface ToastData {
  id: string;
  senderName: string;
  senderImage?: string;
  preview: string;
  conversationId: string;
  timestamp: number;
}

const buildPreview = (message: SocialMessage): string => {
  if (message.messageType === 'text' && message.content) {
    return message.content.length > 45 ? message.content.slice(0, 45) + '…' : message.content;
  }
  if (message.messageType === 'image') return '📷 Sent a photo';
  if (message.messageType === 'video') return '🎥 Sent a video';
  if (message.messageType === 'file') {
    return (message as any).metadata?.isVoiceNote
      ? '🎤 Sent a voice message'
      : '📎 Sent an attachment';
  }
  return 'Sent you a message';
};

const timeAgo = (ts: number): string => {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 5) return 'Just now';
  if (s < 60) return `${s}s ago`;
  return `${Math.floor(s / 60)}m ago`;
};

export const NewMessageToast = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useUserStore();
  const { onNewMessage } = useSocialSocket();
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const [, forceUpdate] = useState(0);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const isOnMessages = pathname?.startsWith('/messages');

  const dismiss = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
    clearTimeout(timers.current[id]);
    delete timers.current[id];
  };

  // Inject CSS keyframe once on mount
  useEffect(() => {
    const styleId = 'msg-toast-style';
    if (document.getElementById(styleId)) return;
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      @keyframes toast-shrink {
        from { width: 100%; }
        to   { width: 0%; }
      }
    `;
    document.head.appendChild(style);
  }, []);

  // Tick every 5s to update "Just now" → "5s ago" timestamps
  useEffect(() => {
    const tick = setInterval(() => forceUpdate(n => n + 1), 5000);
    return () => clearInterval(tick);
  }, []);

  // Listen for incoming socket messages
  useEffect(() => {
    const unsub = onNewMessage(({ conversationId, message }) => {
      if (message.senderId === user?.id) return;
      if (pathname?.startsWith('/messages')) return;

      const sender = (message as any).sender;
      const senderName = sender
        ? `${sender.firstName ?? ''} ${sender.lastName ?? ''}`.trim() ||
          sender.username ||
          'Someone'
        : 'New message';
      const senderImage = sender?.image ?? undefined;
      const toastId = `${conversationId}-${message.id}`;

      setToasts(prev => {
        if (prev.some(t => t.id === toastId)) return prev;
        return [
          ...prev.slice(-2),
          {
            id: toastId,
            senderName,
            senderImage,
            preview: buildPreview(message),
            conversationId,
            timestamp: Date.now(),
          },
        ];
      });

      timers.current[toastId] = setTimeout(() => dismiss(toastId), 5000);
    });

    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [onNewMessage, user?.id, pathname]);

  // Cleanup all timers on unmount
  useEffect(() => {
    return () => Object.values(timers.current).forEach(clearTimeout);
  }, []);

  if (isOnMessages || toasts.length === 0) return null;

  return (
    <div
      className="fixed z-[9999] flex flex-col gap-2 pointer-events-none"
      style={{ top: '70px', right: '16px', width: '320px' }}
    >
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={cn(
            'pointer-events-auto relative flex items-center gap-3 overflow-hidden',
            'bg-card border border-border',
            'animate-in slide-in-from-right-4 fade-in duration-1000'
          )}
          style={{ borderRadius: '16px', padding: '10px 12px' }}
        >
          {/* Avatar + green dot */}
          <div className="relative shrink-0">
            <Avatar style={{ width: '44px', height: '44px' }}>
              {toast.senderImage ? (
                <AvatarImage src={toast.senderImage} alt={toast.senderName} />
              ) : (
                <AvatarFallback style={{ fontSize: '15px' }}>
                  {toast.senderName
                    .split(' ')
                    .map(n => n[0])
                    .join('')
                    .toUpperCase()
                    .slice(0, 2)}
                </AvatarFallback>
              )}
            </Avatar>
            <span
              style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: '13px',
                height: '13px',
                borderRadius: '50%',
                background: '#22c55e',
                border: '2px solid var(--card)',
              }}
            />
          </div>

          {/* Text — click navigates */}
          <button
            className="flex-1 text-left min-w-0"
            onClick={() => {
              router.push(`/messages?conversationId=${toast.conversationId}&tab=general`);
              dismiss(toast.id);
            }}
          >
            <p
              className="text-foreground font-medium truncate"
              style={{ margin: 0, fontSize: '13px' }}
            >
              {toast.senderName}
            </p>
            <p
              className="text-muted-foreground truncate"
              style={{ margin: '2px 0 0', fontSize: '12px' }}
            >
              {toast.preview}
            </p>
            <p className="text-muted-foreground" style={{ margin: '2px 0 0', fontSize: '11px' }}>
              {timeAgo(toast.timestamp)}
            </p>
          </button>

          {/* Dismiss */}
          <button
            onClick={() => dismiss(toast.id)}
            className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px',
              lineHeight: 1,
            }}
          >
            <X style={{ width: '14px', height: '14px' }} />
          </button>

          {/* Progress bar — CSS animation, not React-driven */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '2px',
              background: 'var(--muted)',
              borderRadius: '0 0 16px 16px',
            }}
          >
            <div
              style={{
                height: '100%',
                background: '#22c55e',
                borderRadius: 'inherit',
                animation: 'toast-shrink 5s linear forwards',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};
