'use client';

import { useState, useMemo, useCallback } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminDataTable, type Column } from '@/components/admin/AdminDataTable';
import { useAdminUserSubscriptions } from '@/hooks/admin/useAdminSubscriptions';
import { useToast } from '@/contexts/ToastContext';
import type {
  SubscriptionStatus,
  GrantSubscriptionBody,
  RevokeSubscriptionBody,
  AdminUserSubscription,
} from '@/types/admin';

export default function AdminSubscriptionUsersPage() {
  const {
    subscriptions,
    loading,
    error,
    fetchSubscriptions,
    grantSubscription,
    revokeSubscription,
  } = useAdminUserSubscriptions();

  const toast = useToast();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<SubscriptionStatus | ''>('');
  const [grantUserId, setGrantUserId] = useState('');
  const [grantPlanId, setGrantPlanId] = useState('');
  const [grantReason, setGrantReason] = useState('');

  const handleSearch = useCallback(
    (value: string) => {
      setSearch(value);
      fetchSubscriptions({ search: value, status: status || undefined, page: 1 });
    },
    [fetchSubscriptions, status]
  );

  const handleStatus = useCallback(
    (value: SubscriptionStatus | '') => {
      setStatus(value);
      fetchSubscriptions({ status: value || undefined, search: search || undefined, page: 1 });
    },
    [fetchSubscriptions, search]
  );

  const handleGrant = useCallback(async () => {
    if (!grantUserId || !grantPlanId || !grantReason.trim()) {
      toast.error('Validation failed', 'Please fill all grant fields.');
      return;
    }
    const payload: GrantSubscriptionBody = {
      userId: grantUserId.trim(),
      planId: grantPlanId.trim(),
      reason: grantReason.trim(),
    };
    const ok = await grantSubscription(payload);
    if (ok) {
      toast.success('Granted', 'Subscription granted to user.');
      setGrantUserId('');
      setGrantPlanId('');
      setGrantReason('');
    } else {
      toast.error('Failed', 'Could not grant subscription.');
    }
  }, [grantUserId, grantPlanId, grantReason, grantSubscription, toast]);

  const handleRevoke = useCallback(
    async (subscriptionId: string) => {
      const reason = window.prompt('Reason for revoke', 'Admin revoke');
      if (!reason) return;
      const payload: RevokeSubscriptionBody = { reason };
      const ok = await revokeSubscription(subscriptionId, payload);
      if (ok) {
        toast.success('Revoked', 'Subscription revoked.');
      } else {
        toast.error('Failed', 'Could not revoke subscription.');
      }
    },
    [revokeSubscription, toast]
  );

  const columns: Column<AdminUserSubscription>[] = useMemo(
    () => [
      {
        key: 'user',
        header: 'User',
        render: sub => (
          <div>
            {sub.userName} ({sub.userEmail})
          </div>
        ),
      },
      { key: 'plan', header: 'Plan', render: sub => <div>{sub.planName}</div> },
      { key: 'status', header: 'Status', render: sub => <div>{sub.status}</div> },
      {
        key: 'period',
        header: 'Current period end',
        render: sub => <div>{new Date(sub.currentPeriodEnd).toLocaleDateString()}</div>,
      },
      {
        key: 'actions',
        header: 'Actions',
        render: sub => (
          <button
            onClick={() => handleRevoke(sub.id)}
            className="rounded-md border px-2 py-1 text-xs text-destructive"
          >
            Revoke
          </button>
        ),
      },
    ],
    [handleRevoke]
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="User Subscriptions"
        description="View and manage user subscriptions"
      />

      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label htmlFor="subscription-search" className="sr-only">
            Search subscriptions
          </label>
          <input
            id="subscription-search"
            type="search"
            value={search}
            onChange={e => handleSearch(e.target.value)}
            placeholder="Search by user or plan"
            className="rounded-md border border-input px-3 py-2"
          />
        </div>
        <div>
          <label htmlFor="subscription-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="subscription-status"
            aria-label="Filter subscription status"
            value={status}
            onChange={e => handleStatus(e.target.value as SubscriptionStatus | '')}
            className="rounded-md border border-input px-3 py-2"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="canceled">Canceled</option>
            <option value="expired">Expired</option>
            <option value="revoked">Revoked</option>
          </select>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-4">
        <h4 className="text-sm font-semibold mb-2">Grant Subscription</h4>
        <div className="grid gap-2 md:grid-cols-4">
          <input
            placeholder="User ID"
            value={grantUserId}
            onChange={e => setGrantUserId(e.target.value)}
            className="rounded-md border border-input px-3 py-2"
          />
          <input
            placeholder="Plan ID"
            value={grantPlanId}
            onChange={e => setGrantPlanId(e.target.value)}
            className="rounded-md border border-input px-3 py-2"
          />
          <input
            placeholder="Reason"
            value={grantReason}
            onChange={e => setGrantReason(e.target.value)}
            className="rounded-md border border-input px-3 py-2"
          />
          <button
            onClick={handleGrant}
            className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Grant
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <AdminDataTable
        columns={columns}
        data={subscriptions}
        keyExtractor={sub => sub.id}
        loading={loading}
        emptyMessage="No user subscriptions found."
      />
    </div>
  );
}
