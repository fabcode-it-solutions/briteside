'use client';

import { useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { AdminPageHeader, AdminStatCard } from '@/components/admin/AdminPageHeader';
import { AdminDataTable, type Column } from '@/components/admin/AdminDataTable';
import SearchInput from '@/components/ui/SearchInput';
import { useAdminEventAnalytics } from '@/hooks/admin/useAdminEventAnalytics';
import { useAdminSocialOverview } from '@/hooks/admin/useAdminSocialAnalytics';
import type { AdminEventWithAnalytics, AdminAnalyticsParams } from '@/types/admin';
import { BarChart3, DollarSign, Ticket, Eye, Users, Heart, MessageSquare } from 'lucide-react';

export default function AdminAnalyticsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const { events, pagination, loading, fetchEvents } = useAdminEventAnalytics();
  const { data: socialData } = useAdminSocialOverview();

  const handleSearch = useCallback(
    (value: string) => {
      setSearch(value);
      const params: AdminAnalyticsParams = { search: value, page: 1 };
      if (statusFilter) params.status = statusFilter;
      fetchEvents(params);
    },
    [fetchEvents, statusFilter]
  );

  const handleStatusFilter = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const value = e.target.value;
      setStatusFilter(value);
      const params: AdminAnalyticsParams = { page: 1 };
      if (search) params.search = search;
      if (value) params.status = value;
      fetchEvents(params);
    },
    [fetchEvents, search]
  );

  const handlePageChange = useCallback(
    (page: number) => {
      const params: AdminAnalyticsParams = { page };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      fetchEvents(params);
    },
    [fetchEvents, search, statusFilter]
  );

  const totalRevenue = useMemo(
    () => events.reduce((sum, e) => sum + (e.analytics?.totalRevenue ?? 0), 0),
    [events]
  );

  const totalTickets = useMemo(
    () => events.reduce((sum, e) => sum + (e.analytics?.ticketsSold ?? 0), 0),
    [events]
  );

  const columns: Column<AdminEventWithAnalytics>[] = useMemo(
    () => [
      {
        key: 'title',
        header: 'Event',
        render: event => (
          <div>
            <p className="font-medium">{event.title}</p>
            <p className="text-xs text-muted-foreground">
              {event.category?.name ?? 'Uncategorized'}
            </p>
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: event => (
          <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize bg-primary/10 text-primary dark:text-white dark:text-white dark:text-white">
            {event.eventStatus}
          </span>
        ),
      },
      {
        key: 'date',
        header: 'Date',
        render: event => (
          <span className="text-sm text-muted-foreground">
            {new Date(event.startDate).toLocaleDateString()}
          </span>
        ),
      },
      {
        key: 'revenue',
        header: 'Revenue',
        render: event => (
          <span className="text-sm font-medium">
            {event.isFree ? 'Free' : `$${(event.analytics?.totalRevenue ?? 0).toLocaleString()}`}
          </span>
        ),
      },
      {
        key: 'tickets',
        header: 'Tickets Sold',
        render: event => <span className="text-sm">{event.analytics?.ticketsSold ?? 0}</span>,
      },
      {
        key: 'actions',
        header: '',
        className: 'w-12',
        render: event => (
          <Link
            href={`/admin/analytics/events/${event.id}`}
            className="rounded-md px-2 py-1 text-sm hover:text-background bg-accent text-accent-foreground hover:bg-primary flex items-center gap-1"
          >
            <Eye className="h-4 w-4" />
            View
          </Link>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Analytics" description="Platform-wide event and social analytics">
        <Link
          href="/admin/analytics/ticket-sales"
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary dark:text-white dark:text-white dark:text-white-foreground hover:bg-primary/90"
        >
          <Ticket className="h-4 w-4" />
          Ticket Sales
        </Link>
      </AdminPageHeader>

      {/* Social overview stats */}
      {socialData ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AdminStatCard
            title="Total Revenue"
            value={`$${totalRevenue.toLocaleString()}`}
            icon={DollarSign}
          />
          <AdminStatCard title="Tickets Sold" value={totalTickets.toLocaleString()} icon={Ticket} />
          <AdminStatCard
            title="Social Users"
            value={socialData.totalUsers?.toLocaleString() ?? '0'}
            icon={Users}
          />
          <AdminStatCard
            title="Total Posts"
            value={socialData.totalPosts?.toLocaleString() ?? '0'}
            icon={MessageSquare}
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AdminStatCard
            title="Total Revenue"
            value={`$${totalRevenue.toLocaleString()}`}
            icon={DollarSign}
          />
          <AdminStatCard title="Tickets Sold" value={totalTickets.toLocaleString()} icon={Ticket} />
          <AdminStatCard title="Total Likes" value="—" icon={Heart} />
          <AdminStatCard title="Total Posts" value="—" icon={MessageSquare} />
        </div>
      )}

      {/* Event analytics table */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Event Analytics</h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <SearchInput
            value={search}
            onChange={handleSearch}
            placeholder="Search events..."
            className="sm:w-72"
          />
          <select
            value={statusFilter}
            onChange={handleStatusFilter}
            aria-label="Filter by status"
            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      <AdminDataTable
        columns={columns}
        data={events}
        pagination={pagination}
        loading={loading}
        onPageChange={handlePageChange}
        keyExtractor={event => event.id}
        emptyMessage="No events found"
      />
    </div>
  );
}
