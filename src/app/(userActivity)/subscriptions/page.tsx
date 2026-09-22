// src/app/(userActivity)/subscriptions/page.tsx
'use client';

import { format } from 'date-fns';
import { CreditCard, ExternalLink, Sparkles } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useMyGroupSubscriptions } from '@/hooks/useMyGroupSubscriptions';
import type { MyGroupSubscription, SubscriptionStatus } from '@/types/groupSubscription';

// ─── Status badge ─────────────────────────────────────────────────────────────
const STATUS_CLASSES: Record<SubscriptionStatus, string> = {
  active: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  trialing: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  past_due: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  cancelled: 'bg-muted text-muted-foreground border-border',
};

function SubscriptionCard({ sub }: { sub: MyGroupSubscription }) {
  const renewLabel = sub.cancelAtPeriodEnd ? 'Ends' : 'Renews';
  const periodEnd = format(new Date(sub.currentPeriodEnd), 'MMM d, yyyy');
  const billingLabel = sub.tier.billingInterval === 'monthly' ? 'mo' : 'yr';

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="flex items-start gap-4 p-4">
          {/* Group cover */}
          {sub.group.coverImage ? (
            <Image
              src={sub.group.coverImage}
              alt={sub.group.name}
              width={56}
              height={56}
              className="rounded-lg object-cover shrink-0"
            />
          ) : (
            <div className="h-14 w-14 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <Sparkles className="h-5 w-5 text-muted-foreground" />
            </div>
          )}

          {/* Details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold truncate">{sub.group.name}</p>
              <Badge
                variant="outline"
                className={`capitalize text-xs shrink-0 ${STATUS_CLASSES[sub.status] ?? ''}`}
              >
                {sub.status.replace('_', ' ')}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">
              {sub.tier.name} &middot; ${sub.tier.price}/{billingLabel}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {renewLabel} {periodEnd}
            </p>
          </div>

          {/* Go to group */}
          <Link href={`/groups/${sub.group.slug}`} className="shrink-0">
            <Button variant="ghost" size="sm" className="h-8 px-2">
              <ExternalLink className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function SubscriptionSkeleton() {
  return (
    <Card className="overflow-hidden animate-pulse">
      <CardContent className="p-4 flex items-start gap-4">
        <div className="h-14 w-14 rounded-lg bg-muted shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-40 bg-muted rounded" />
          <div className="h-3 w-28 bg-muted rounded" />
          <div className="h-3 w-24 bg-muted rounded" />
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function MySubscriptionsPage() {
  const { subscriptions, loading, error } = useMyGroupSubscriptions();

  const active = subscriptions.filter(s => ['active', 'trialing', 'past_due'].includes(s.status));
  const inactive = subscriptions.filter(s => s.status === 'cancelled');

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 mb-14 sm:mb-0">
      <div className="flex items-center gap-3">
        <CreditCard className="h-5 w-5 text-muted-foreground" />
        <h1 className="text-2xl font-bold">My Subscriptions</h1>
      </div>

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <SubscriptionSkeleton key={i} />
          ))}
        </div>
      )}

      {!loading && error && <p className="text-sm text-destructive">{error}</p>}

      {!loading && !error && subscriptions.length === 0 && (
        <div className="text-center py-16 space-y-3">
          <Sparkles className="h-10 w-10 text-muted-foreground mx-auto" />
          <p className="font-medium">No subscriptions yet</p>
          <p className="text-sm text-muted-foreground">
            Subscribe to a paid group to see your subscriptions here.
          </p>
          <Link href="/groups">
            <Button variant="outline" className="mt-2">
              Browse groups
            </Button>
          </Link>
        </div>
      )}

      {!loading && !error && active.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Active
          </h2>
          {active.map(sub => (
            <SubscriptionCard key={sub.id} sub={sub} />
          ))}
        </section>
      )}

      {!loading && !error && inactive.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Cancelled
          </h2>
          {inactive.map(sub => (
            <SubscriptionCard key={sub.id} sub={sub} />
          ))}
        </section>
      )}
    </div>
  );
}
