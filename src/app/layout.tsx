import { Inter } from 'next/font/google';
import './globals.css';
import { GoogleAnalytics } from '@next/third-parties/google';
import { AuthProvider } from '@/contexts/AuthContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { NotificationProvider } from '@/contexts/NotificationContext';
import { ToastContainer } from '@/components/ui/Toast';
import { UserProvider } from '@/components/providers/UserProvider';
import StreamVideoProvider from '@/providers/StreamProvider';
import StreamClientProvider from './provider/StreamClientProvider';
import ClarityScript from '@/components/script/ClarityScript';
import { ClientProviders } from './providers';
import { FollowProvider } from '@/contexts/FollowContext';
import { MessagesProvider } from '@/contexts/MessagesContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AccentColorProvider } from '@/components/settings/AccentColorContext';
import { cookies } from 'next/headers';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
});

export const metadata = {
  icons: {
    icon: [
      { url: '/favicon-desktop.ico', media: '(min-width: 769px)' },
      { url: '/favicon-mobile.ico', media: '(max-width: 768px)' },
    ],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const theme = (cookieStore.get('theme')?.value ?? 'dark') as 'light' | 'dark' | 'system';
  const resolvedOnServer = theme === 'system' ? 'dark' : theme;
  return (
    <html lang="en" className={resolvedOnServer}>
      <body className={`${inter.variable} font-primary bg-[#F5F5F5] min-h-screen`}>
        <ThemeProvider defaultTheme={theme}>
          <AccentColorProvider>
            <AuthProvider>
              <UserProvider>
                <ToastProvider>
                  <NotificationProvider>
                    <MessagesProvider>
                      <FollowProvider>
                        <StreamVideoProvider>
                          <StreamClientProvider>
                            <ClientProviders>
                              <main className="flex-1">{children}</main>
                            </ClientProviders>
                          </StreamClientProvider>
                        </StreamVideoProvider>
                      </FollowProvider>
                      <ToastContainer />
                    </MessagesProvider>
                  </NotificationProvider>
                </ToastProvider>
              </UserProvider>
            </AuthProvider>
          </AccentColorProvider>
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' && (
          <>
            <GoogleAnalytics gaId="G-BJ870XKM3J" />
            <ClarityScript />
          </>
        )}
      </body>
    </html>
  );
}
