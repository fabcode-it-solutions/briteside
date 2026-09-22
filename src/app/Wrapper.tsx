'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

import { AuthProvider } from '@/contexts/AuthContext';
import { ToastProvider, useToast } from '@/contexts/ToastContext';
import { NotificationProvider } from '@/contexts/NotificationContext';
import { UserProvider } from '@/components/providers/UserProvider';

import StreamVideoProvider from '@/providers/StreamProvider';
import { StreamTheme } from '@stream-io/video-react-sdk';
import '@stream-io/video-react-sdk/dist/css/styles.css';

import { ToastContainer } from '@/components/ui/Toast';
import { setApiClientToastCallback } from '@/lib/api-client';
import { MessagesProvider } from '@/contexts/MessagesContext';

// ✅ API client toast initializer
function ApiClientToastInitializer() {
  const { error: showErrorToast } = useToast();

  useEffect(() => {
    setApiClientToastCallback((message: string, type: string) => {
      if (type === 'error') {
        showErrorToast('Error', message);
      }
    });
  }, [showErrorToast]);

  return null;
}

export default function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password'];

  const isAuthRoute = authRoutes.includes(pathname);

  return (
    <AuthProvider>
      <UserProvider>
        <NotificationProvider>
          <MessagesProvider>
            <ToastProvider>
              <ApiClientToastInitializer />
              <StreamVideoProvider>
                <StreamTheme>
                  <main className="flex-1">{children}</main>
                </StreamTheme>
              </StreamVideoProvider>
              <ToastContainer />
            </ToastProvider>
          </MessagesProvider>
        </NotificationProvider>
      </UserProvider>
    </AuthProvider>
  );
}
