'use client';

import dynamic from 'next/dynamic';
import { AdminPageHeader, AdminStatCard } from '@/components/admin/AdminPageHeader';
import { AdminStatsSkeleton, AdminTableSkeleton } from '@/components/admin/AdminTableSkeleton';
import { useAdminDashboard } from '@/hooks/admin/useAdminDashboard';
import { Users, Calendar, Users2, FileText, Flag, DollarSign } from 'lucide-react';

import type { UserGrowthEntry } from '@/types/admin';

const DashboardChart = dynamic<{ data: UserGrowthEntry[] }>(
  () => import('@/app/admin/DashboardChart'),
  { ssr: false }
);

export default function AdminDashboardPage() {
  const { stats, loading, error } = useAdminDashboard();

  if (loading) {
    return (
      <div className="space-y-6">
        <AdminPageHeader title="Dashboard" description="Overview of your platform" />
        <AdminStatsSkeleton count={4} />
        <AdminStatsSkeleton count={4} />
        <div className="rounded-lg border bg-card p-6 animate-pulse">
          <div className="h-4 w-32 rounded bg-muted mb-4" />
          <div className="h-48 rounded bg-muted" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Dashboard" description="Overview of your platform" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <AdminStatCard
          title="Total Users"
          value={stats.users.total}
          icon={Users}
          description={`${stats.users.newLast30Days} new this month`}
        />
        <AdminStatCard
          title="Total Events"
          value={stats.events.total}
          icon={Calendar}
          description={`${stats.events.published} published`}
        />
        <AdminStatCard title="Total Groups" value={stats.groups.total} icon={Users2} />
        <AdminStatCard title="Total Posts" value={stats.posts.total} icon={FileText} />
        <AdminStatCard
          title="Pending Reports"
          value={stats.reports.pending}
          icon={Flag}
          description={`${stats.reports.total} total`}
        />
        <AdminStatCard
          title="Revenue"
          value={`$${stats.revenue.total.toLocaleString()}`}
          icon={DollarSign}
        />
      </div>

      {/* Event Status Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground">Published Events</p>
          <p className="mt-1 text-xl font-bold">{stats.events.published}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground">Draft Events</p>
          <p className="mt-1 text-xl font-bold">{stats.events.draft}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground">Cancelled Events</p>
          <p className="mt-1 text-xl font-bold">{stats.events.cancelled}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground">Suspended Users</p>
          <p className="mt-1 text-xl font-bold">{stats.users.suspended}</p>
        </div>
      </div>

      {/* User Growth Chart */}
      {stats.userGrowth.length > 0 ? (
        <div className="rounded-lg border bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold">User Growth</h2>
          <DashboardChart data={stats.userGrowth} />
        </div>
      ) : null}
    </div>
  );
}
