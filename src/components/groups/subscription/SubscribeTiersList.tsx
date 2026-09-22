// src/components/groups/subscription/SubscribeTiersList.tsx
'use client';

import React, { memo, useCallback, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import type { SubscriptionTier } from '@/types/groupSubscription';

interface SubscribeTiersListProps {
  tiers: SubscriptionTier[];
  tiersLoading: boolean;
  onCheckout: (tierId: string) => Promise<void>;
}

// Memoised card — re-renders only when its own tier or loading state changes
const TierCard = memo(function TierCard({
  tier,
  checking,
  onSelect,
}: {
  tier: SubscriptionTier;
  checking: boolean;
  onSelect: () => void;
}) {
  const featureList = tier.features
    ? tier.features
        .split(',')
        .map(f => f.trim())
        .filter(Boolean)
    : [];

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-base">{tier.name}</CardTitle>
          {tier.maxMembers && (
            <Badge variant="secondary" className="text-xs shrink-0 ml-2">
              {tier.maxMembers} spots
            </Badge>
          )}
        </div>
        <div className="flex items-baseline gap-1 mt-1">
          <span className="text-2xl font-bold">${tier.price}</span>
          <span className="text-sm text-muted-foreground">
            /{tier.billingInterval === 'monthly' ? 'mo' : 'yr'}
          </span>
        </div>
        {tier.description && (
          <p className="text-sm text-muted-foreground mt-1">{tier.description}</p>
        )}
      </CardHeader>
      {featureList.length > 0 && (
        <CardContent className="pt-0 flex-1">
          <ul className="space-y-1.5">
            {featureList.map(f => (
              <li key={f} className="flex items-center gap-2 text-sm">
                <Check className="h-3.5 w-3.5 text-green-500 shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </CardContent>
      )}
      <CardContent className="pt-3">
        <Button className="w-full" onClick={onSelect} disabled={checking}>
          {checking ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
          Subscribe
        </Button>
      </CardContent>
    </Card>
  );
});

const TierCardSkeleton = () => (
  <Card className="h-48 animate-pulse">
    <CardContent className="p-5 space-y-3">
      <div className="h-4 w-1/2 bg-muted rounded" />
      <div className="h-7 w-1/3 bg-muted rounded" />
      <div className="h-3 w-full bg-muted rounded" />
      <div className="h-9 w-full bg-muted rounded mt-4" />
    </CardContent>
  </Card>
);

export function SubscribeTiersList({ tiers, tiersLoading, onCheckout }: SubscribeTiersListProps) {
  const [checkingId, setCheckingId] = useState<string | null>(null);

  const handleSelect = useCallback(
    async (tierId: string) => {
      setCheckingId(tierId);
      try {
        await onCheckout(tierId);
      } finally {
        setCheckingId(null);
      }
    },
    [onCheckout]
  );

  if (tiersLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TierCardSkeleton />
        <TierCardSkeleton />
      </div>
    );
  }

  if (tiers.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-6">
        No subscription plans available yet.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {tiers.map(tier => (
        <TierCard
          key={tier.id}
          tier={tier}
          checking={checkingId === tier.id}
          onSelect={() => handleSelect(tier.id)}
        />
      ))}
    </div>
  );
}
