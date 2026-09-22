// src/components/groups/subscription/ManageSubscriptionPanel.tsx
'use client';

import React, { useCallback, useState } from 'react';
import { format } from 'date-fns';
import { AlertTriangle, Info, CreditCard, XCircle, RotateCcw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import ConfirmationModal from '@/components/common/ConfirmationModal';
import type { UserSubscription } from '@/types/groupSubscription';

interface ManageSubscriptionPanelProps {
  groupId: string;
  subscription: UserSubscription;
  onCancel: () => Promise<{ cancelled: true; accessUntil: string }>;
  onRefund: () => Promise<void>;
  onPortal: (returnUrl: string) => Promise<{ url: string }>;
}

export function ManageSubscriptionPanel({
  groupId,
  subscription,
  onCancel,
  onRefund,
  onPortal,
}: ManageSubscriptionPanelProps) {
  const [cancelModal, setCancelModal] = useState(false);
  const [refundModal, setRefundModal] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const periodEnd = format(new Date(subscription.currentPeriodEnd), 'MMM d, yyyy');

  const handleCancel = useCallback(async () => {
    setCancelModal(false);
    setActionLoading(true);
    try {
      const result = await onCancel();
      const until = format(new Date(result.accessUntil), 'MMM d, yyyy');
      setMessage(`Subscription cancelled. You have access until ${until}.`);
    } finally {
      setActionLoading(false);
    }
  }, [onCancel]);

  const handleRefund = useCallback(async () => {
    setRefundModal(false);
    setActionLoading(true);
    try {
      await onRefund();
      setMessage('Refund processed. You have been removed from the group.');
    } finally {
      setActionLoading(false);
    }
  }, [onRefund]);

  const handlePortal = useCallback(async () => {
    setPortalLoading(true);
    try {
      const returnUrl = window.location.href;
      const { url } = await onPortal(returnUrl);
      window.location.href = url;
    } finally {
      setPortalLoading(false);
    }
  }, [onPortal]);

  return (
    <>
      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold">Your Membership</CardTitle>
            <Badge
              variant={
                subscription.status === 'active' || subscription.status === 'trialing'
                  ? 'default'
                  : 'destructive'
              }
              className="capitalize text-xs"
            >
              {subscription.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-muted-foreground">{subscription.tier.name}</span>
            <span className="font-medium">
              ${subscription.tier.price}/
              {subscription.tier.billingInterval === 'monthly' ? 'mo' : 'yr'}
            </span>
          </div>

          {/* Status banners */}
          {subscription.cancelAtPeriodEnd && (
            <div className="flex items-start gap-2 text-sm text-blue-500 bg-blue-500/10 px-3 py-2 rounded-md">
              <Info className="h-4 w-4 shrink-0 mt-0.5" />
              <span>Subscription cancelled — access until {periodEnd}.</span>
            </div>
          )}
          {subscription.status === 'past_due' && (
            <div className="flex items-start gap-2 text-sm text-amber-500 bg-amber-500/10 px-3 py-2 rounded-md">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>Payment failed. Update your payment method to keep access.</span>
            </div>
          )}
          {subscription.status === 'trialing' && (
            <div className="flex items-start gap-2 text-sm text-green-500 bg-green-500/10 px-3 py-2 rounded-md">
              <Info className="h-4 w-4 shrink-0 mt-0.5" />
              <span>Trial active — ends {periodEnd}.</span>
            </div>
          )}
          {message && (
            <p className="text-sm text-muted-foreground bg-muted px-3 py-2 rounded-md">{message}</p>
          )}

          {!subscription.cancelAtPeriodEnd && (
            <p className="text-xs text-muted-foreground">Next billing date: {periodEnd}</p>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handlePortal}
              disabled={portalLoading || actionLoading}
            >
              {portalLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
              ) : (
                <CreditCard className="h-3.5 w-3.5 mr-1" />
              )}
              Update Payment
            </Button>
            {!subscription.cancelAtPeriodEnd && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => setCancelModal(true)}
                disabled={actionLoading}
              >
                <XCircle className="h-3.5 w-3.5 mr-1" />
                Cancel
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="text-destructive hover:text-destructive"
              onClick={() => setRefundModal(true)}
              disabled={actionLoading}
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1" />
              Request Refund
            </Button>
          </div>
        </CardContent>
      </Card>

      <ConfirmationModal
        isOpen={cancelModal}
        onClose={() => setCancelModal(false)}
        onConfirm={handleCancel}
        title="Cancel Subscription?"
        message={`Your access continues until ${periodEnd}. You can re-subscribe any time.`}
        confirmButtonText="Yes, Cancel"
        cancelButtonText="Keep Subscription"
        blurBackground
      />
      <ConfirmationModal
        isOpen={refundModal}
        onClose={() => setRefundModal(false)}
        onConfirm={handleRefund}
        title="Request a Refund?"
        message="Your latest invoice will be refunded and you will be removed from the group immediately. This cannot be undone."
        confirmButtonText="Refund & Leave"
        cancelButtonText="Keep Subscription"
        blurBackground
      />
    </>
  );
}
