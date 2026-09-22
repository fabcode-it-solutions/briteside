'use client';

import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { useAdminSubscriptionAnalytics } from '@/hooks/admin/useAdminSubscriptions';

export default function AdminSubscriptionAnalyticsPage() {
  const { analytics, loading, error, refetch } = useAdminSubscriptionAnalytics();

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
        <p className="text-sm text-destructive">{error}</p>
        <button onClick={refetch} className="mt-3 rounded-md border px-3 py-1 text-sm">
          Retry
        </button>
      </div>
    );
  }

  if (!analytics) {
    return <p>No analytics data available.</p>;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Subscription Analytics"
        description="Overview of subscription performance"
      />

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-lg border bg-card p-4">
          <h3 className="text-xl font-semibold">{analytics.totalActive}</h3>
          <p className="text-sm text-muted-foreground">Active</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <h3 className="text-xl font-semibold">{analytics.totalCanceled}</h3>
          <p className="text-sm text-muted-foreground">Canceled</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <h3 className="text-xl font-semibold">{analytics.totalExpired}</h3>
          <p className="text-sm text-muted-foreground">Expired</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <h3 className="text-xl font-semibold">${analytics.mrr.toFixed(2)}</h3>
          <p className="text-sm text-muted-foreground">MRR</p>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-4">
        <h3 className="text-base font-semibold">Plan Breakdown</h3>
        <div className="mt-3 space-y-2">
          {analytics.planBreakdown.length === 0 ? (
            <p className="text-sm text-muted-foreground">No plan breakdown data.</p>
          ) : (
            analytics.planBreakdown.map(item => (
              <div
                key={item.planId}
                className="flex justify-between rounded-md border border-input p-2"
              >
                <span>{item.planName}</span>
                <span>{item.count}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
