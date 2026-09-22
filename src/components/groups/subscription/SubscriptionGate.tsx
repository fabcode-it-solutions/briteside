// src/components/groups/subscription/SubscriptionGate.tsx
'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Loader2, Lock, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useGroupSubscription } from '@/hooks/useGroupSubscription';
import { ManageSubscriptionPanel } from './ManageSubscriptionPanel';
import { startDirectGroupCheckout } from '@/utils/groupCheckout';

const ACTIVE_STATUSES: string[] = ['active', 'trialing', 'past_due'];

export function SubscriptionGate({
  groupId,
  isJoined,
  children,
}: {
  groupId: string;
  isJoined?: boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const {
    subscription,
    loading: subLoading,
    refetch,
    cancelSubscription,
    requestRefund,
    openPortal,
  } = useGroupSubscription(groupId);

  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // Strip ?subscribed=true and refetch. Delay 1 s so the Stripe webhook has time to land.
  useEffect(() => {
    if (searchParams.get('subscribed') === 'true') {
      router.replace(pathname);
      const t = setTimeout(() => refetch(), 1000);
      return () => clearTimeout(t);
    }
  }, [searchParams, router, pathname, refetch]);

  const handlePortal = useCallback((returnUrl: string) => openPortal(returnUrl), [openPortal]);

  if (subLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Already a member (joined via approval/invite before paid gate) → show content directly
  if (isJoined) {
    return <>{children}</>;
  }

  const isSubscribed = subscription !== null && ACTIVE_STATUSES.includes(subscription.status);

  if (isSubscribed && subscription) {
    return (
      <>
        <ManageSubscriptionPanel
          groupId={groupId}
          subscription={subscription}
          onCancel={cancelSubscription}
          onRefund={requestRefund}
          onPortal={handlePortal}
        />
        {children}
      </>
    );
  }

  return (
    <>
      <Card className="flex flex-col items-center py-8 mb-6">
        <CardContent className="flex flex-col items-center gap-4 text-center pt-0">
          <Lock className="h-8 w-8 text-muted-foreground" />
          <h2 className="font-semibold text-lg">Members-Only Content</h2>
          <p className="text-sm text-muted-foreground">
            Subscribe to access exclusive discussions and content.
          </p>
          <Button
            onClick={() => {
              const slug = pathname.split('/').filter(Boolean).at(-1) ?? groupId;
              startDirectGroupCheckout(groupId, slug, setCheckoutLoading);
            }}
            disabled={checkoutLoading}
          >
            {checkoutLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4 mr-2" />
            )}
            {checkoutLoading ? 'Redirecting…' : 'Subscribe Now'}
          </Button>
        </CardContent>
      </Card>
    </>
  );
}
