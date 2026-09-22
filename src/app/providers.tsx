'use client';

import { MessagesProvider } from '@/contexts/MessagesContext';
import { NewMessageToast } from './(userActivity)/NewMessageToast';

export function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <MessagesProvider>
      <NewMessageToast />
      {children}
    </MessagesProvider>
  );
}
