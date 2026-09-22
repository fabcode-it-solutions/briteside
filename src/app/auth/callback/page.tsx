'use client';

import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/contexts/ToastContext';

function setCookie(name: string, value: string, days: number = 7) {
  const date = new Date();
  date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
  const expires = '; expires=' + date.toUTCString();
  document.cookie = name + '=' + value + expires + '; path=/; Secure; SameSite=Strict';
}

export function AuthCallbackClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  const { success, error: showError } = useToast();

  useEffect(() => {
    const token = searchParams.get('token');
    const refreshTokenParam = searchParams.get('refreshToken');
    const returnTo = searchParams.get('returnTo') || '/';
    const errorMsg = searchParams.get('error');

    if (errorMsg) {
      const message = typeof errorMsg === 'string' ? errorMsg : 'Authentication failed';
      showError('Authentication Failed', message);
      setError(message);
      setTimeout(() => router.push('/login'), 3000);
      return;
    }

    if (token) {
      // Store in both localStorage and cookies so middleware can read them
      localStorage.setItem('auth_token', token);
      setCookie('auth_token', token);

      if (refreshTokenParam) {
        localStorage.setItem('refresh_token', refreshTokenParam);
        setCookie('refresh_token', refreshTokenParam);
      }

      success('Signed in', 'Redirecting…');
      // short delay to allow toast to show before hard-redirect
      setTimeout(() => {
        window.location.href = returnTo;
      }, 500);
    } else {
      const message = 'No token received from authentication provider';
      showError('Authentication Failed', message);
      setError(message);
      setTimeout(() => router.push('/login'), 3000);
    }
  }, [searchParams, router, success, showError]);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <div className="text-red-600 text-xl font-semibold mb-2">Authentication Failed</div>
          <p className="text-gray-600 mb-4">{error}</p>
          <div className="text-sm text-gray-500">Redirecting to login…</div>
        </div>
      </div>
    );
  }

  return null; // UI handled by Suspense fallback
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900">Completing Sign In...</h2>
            <p className="text-gray-500 mt-2">Please wait…</p>
          </div>
        </div>
      }
    >
      <AuthCallbackClient />
    </Suspense>
  );
}
