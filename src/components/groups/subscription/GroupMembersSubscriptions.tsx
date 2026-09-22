// src/components/groups/subscription/GroupMembersSubscriptions.tsx
'use client';

import React, { memo, useCallback, useState } from 'react';
import { format } from 'date-fns';
import { Users, XCircle, RotateCcw, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import ConfirmationModal from '@/components/common/ConfirmationModal';
import { useGroupAdminSubscriptions } from '@/hooks/useGroupAdminSubscriptions';
import type { AdminMemberSubscription, SubscriptionStatus } from '@/types/groupSubscription';
import Image from 'next/image';

// ─── Status badge colours ─────────────────────────────────────────────────────
const STATUS_CLASSES: Record<SubscriptionStatus, string> = {
  active: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  trialing: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  past_due: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  cancelled: 'bg-muted text-muted-foreground border-border',
};

// ─── Row ──────────────────────────────────────────────────────────────────────
interface RowProps {
  sub: AdminMemberSubscription;
  onCancel: (userId: string) => void;
  onRefund: (userId: string) => void;
}

const MemberRow = memo(function MemberRow({ sub, onCancel, onRefund }: RowProps) {
  const fullName = `${sub.user.firstName} ${sub.user.lastName}`;
  const periodEnd = format(new Date(sub.currentPeriodEnd), 'MMM d, yyyy');

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 border-b last:border-0 border-border px-4">
      {/* Avatar + info */}
      <div className="flex items-center gap-3 min-w-0">
        {sub.user.profileImage ? (
          <Image
            src={sub.user.profileImage}
            alt={fullName}
            width={36}
            height={36}
            className="rounded-full shrink-0 object-cover"
          />
        ) : (
          <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center shrink-0 text-sm font-medium">
            {sub.user.firstName.charAt(0)}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-medium leading-tight truncate">{fullName}</p>
          <p className="text-xs text-muted-foreground truncate">{sub.user.email}</p>
        </div>
      </div>

      {/* Tier + dates + status */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:w-56 shrink-0">
        <span className="font-medium text-foreground">{sub.tier.name}</span>
        <span>·</span>
        <span>
          ${sub.tier.price}/{sub.tier.billingInterval === 'monthly' ? 'mo' : 'yr'}
        </span>
        <span>·</span>
        <span>Renews {periodEnd}</span>
      </div>

      {/* Status + actions */}
      <div className="flex items-center gap-2 shrink-0">
        <Badge
          variant="outline"
          className={`capitalize text-xs ${STATUS_CLASSES[sub.status] ?? ''}`}
        >
          {sub.status.replace('_', ' ')}
        </Badge>

        {sub.status !== 'cancelled' && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => onCancel(sub.user.id)}
          >
            <XCircle className="h-3.5 w-3.5 mr-1" />
            Cancel
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2"
          onClick={() => onRefund(sub.user.id)}
        >
          <RotateCcw className="h-3.5 w-3.5 mr-1" />
          Refund
        </Button>
      </div>
    </div>
  );
});

// ─── Main component ───────────────────────────────────────────────────────────
export function GroupMembersSubscriptions({ groupId }: { groupId: string }) {
  const { members, pagination, loading, error, cancelMember, refundMember, setFilters, filters } =
    useGroupAdminSubscriptions(groupId);

  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [refundTarget, setRefundTarget] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');

  const handleCancelClick = useCallback((userId: string) => {
    setCancelTarget(userId);
  }, []);

  const handleRefundClick = useCallback((userId: string) => {
    setRefundTarget(userId);
  }, []);

  const confirmCancel = useCallback(async () => {
    if (!cancelTarget) return;
    setActionLoading(true);
    try {
      await cancelMember(cancelTarget);
    } finally {
      setActionLoading(false);
      setCancelTarget(null);
    }
  }, [cancelTarget, cancelMember]);

  const confirmRefund = useCallback(async () => {
    if (!refundTarget) return;
    setActionLoading(true);
    try {
      await refundMember(refundTarget);
    } finally {
      setActionLoading(false);
      setRefundTarget(null);
    }
  }, [refundTarget, refundMember]);

  const handleStatusChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const val = e.target.value;
      setStatusFilter(val);
      setFilters({
        status: val as import('@/types/groupSubscription').SubscriptionStatus | '',
        page: 1,
      });
    },
    [setFilters]
  );

  const goToPage = useCallback(
    (page: number) => {
      setFilters({ page });
    },
    [setFilters]
  );

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4" />
            Member Subscriptions
            {pagination && (
              <span className="text-muted-foreground font-normal text-sm">
                ({pagination.total})
              </span>
            )}
          </CardTitle>

          {/* Filter */}
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={handleStatusChange}
              aria-label="Filter by subscription status"
              className="text-sm bg-background border border-border rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="trialing">Trialing</option>
              <option value="past_due">Past due</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {loading && (
            <div className="divide-y divide-border">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center gap-3 py-3 px-4 animate-pulse">
                  <div className="h-9 w-9 rounded-full bg-muted shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3.5 w-32 bg-muted rounded" />
                    <div className="h-3 w-24 bg-muted rounded" />
                  </div>
                  <div className="h-6 w-16 bg-muted rounded-full" />
                </div>
              ))}
            </div>
          )}

          {!loading && error && <p className="text-sm text-destructive px-4 py-6">{error}</p>}

          {!loading && !error && members.length === 0 && (
            <p className="text-sm text-muted-foreground px-4 py-8 text-center">
              No subscriptions found.
            </p>
          )}

          {!loading && !error && members.length > 0 && (
            <div>
              {members.map(sub => (
                <MemberRow
                  key={sub.id}
                  sub={sub}
                  onCancel={handleCancelClick}
                  onRefund={handleRefundClick}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-border">
              <span className="text-xs text-muted-foreground">
                Page {filters.page ?? 1} of {pagination.totalPages}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0"
                  disabled={(filters.page ?? 1) <= 1}
                  onClick={() => goToPage((filters.page ?? 1) - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0"
                  disabled={(filters.page ?? 1) >= pagination.totalPages}
                  onClick={() => goToPage((filters.page ?? 1) + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cancel modal */}
      <ConfirmationModal
        isOpen={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={confirmCancel}
        title="Cancel Subscription"
        message="Are you sure you want to cancel this member's subscription? They will retain access until the end of the billing period."
        confirmButtonText={actionLoading ? 'Cancelling…' : 'Cancel Subscription'}
        cancelButtonText="Keep"
        variant="warning"
      />

      {/* Refund modal */}
      <ConfirmationModal
        isOpen={!!refundTarget}
        onClose={() => setRefundTarget(null)}
        onConfirm={confirmRefund}
        title="Issue Refund"
        message="Are you sure you want to refund this member's latest payment? This action cannot be undone."
        confirmButtonText={actionLoading ? 'Processing…' : 'Issue Refund'}
        cancelButtonText="Cancel"
        variant="danger"
      />
    </>
  );
}
