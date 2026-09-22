'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { backendAuth } from '@/lib/auth/backend-auth';
import { useToast } from '@/contexts/ToastContext';
import type { IconProps } from '@/components/icons/Icon';
import { usePathname, useSearchParams } from 'next/navigation';

type Provider = 'google' | 'facebook' | 'apple';

interface Props {
  provider: Provider;
  label?: string;
  Icon: (props: IconProps) => React.ReactElement;
  className?: string;
}

export default function SocialAuthButton({ provider, label, Icon, className = '' }: Props) {
  const [loading, setLoading] = useState(false);
  const { info, error: showError } = useToast();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const human = provider[0].toUpperCase() + provider.slice(1);
  const displayLabel = label ?? `Sign in with ${human}`;

  const handle = () => {
    info(`Redirecting to ${human}...`);
    setLoading(true);
    try {
      const returnTo =
        searchParams.get('returnTo') || (pathname && pathname !== '/login' ? pathname : undefined);
      backendAuth.initiateOAuth(provider, returnTo);
    } catch (err) {
      setLoading(false);
      showError(`Failed to start ${displayLabel}`, err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <Button
      onClick={handle}
      disabled={loading}
      aria-label={displayLabel}
      className={`w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors ${className}`}
    >
      <Icon className="w-10 h-10 mr-3" />

      {loading ? (
        <div className="flex items-center">
          <div className="w-4 h-4 border-2 border-gray-700 border-t-transparent rounded-full animate-spin mr-2"></div>
          Redirecting...
        </div>
      ) : (
        displayLabel
      )}
    </Button>
  );
}
