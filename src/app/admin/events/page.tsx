'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminDataTable, type Column } from '@/components/admin/AdminDataTable';
import { AdminInfiniteScroll } from '@/components/admin/AdminInfiniteScroll';
import { EventStatusBadge } from '@/components/admin/StatusBadges';
import SearchInput from '@/components/ui/SearchInput';
import { useAdminEvents } from '@/hooks/admin/useAdminEvents';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminEvent, AdminEventParams } from '@/types/admin';
import { Eye } from 'lucide-react';

export default function AdminEventsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const { events, hasMore, loading, fetchEvents, loadMore } = useAdminEvents();
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    const params: AdminEventParams = { search: debouncedSearch, page: 1 };
    if (statusFilter) params.status = statusFilter as AdminEventParams['status'];
    fetchEvents(params);
  }, [debouncedSearch, statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleStatusFilter = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
  }, []);

  const columns: Column<AdminEvent>[] = useMemo(
    () => [
      {
        key: 'title',
        header: 'Event',
        render: event => (
          <div>
            <p className="font-medium">{event.title}</p>
            <p className="text-xs text-muted-foreground">by {event.organizer?.businessName}</p>
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: event => <EventStatusBadge status={event.eventStatus} />,
      },
      {
        key: 'type',
        header: 'Type',
        render: event => (
          <span className="text-sm capitalize">
            {event.eventType} · {event.eventMode}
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
        key: 'capacity',
        header: 'Capacity',
        render: event => <span className="text-sm">{event.capacity}</span>,
      },
      {
        key: 'revenue',
        header: 'Revenue',
        render: event => (
          <span className="text-sm">
            {event.isFree ? 'Free' : `$${parseFloat(event.totalRevenue ?? '0').toLocaleString()}`}
          </span>
        ),
      },
      {
        key: 'actions',
        header: '',
        className: 'w-12',
        render: event => (
          <Link
            href={`/admin/events/${event.id}`}
            className="rounded-md px-2 py-1 text-sm hover:text-background bg-accent text-accent-foreground hover:bg-primary flex items-center gap-1"
          >
            <Eye className="h-3.5 w-3.5" /> View
          </Link>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Events" description="Manage platform events" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search events..."
          className="sm:w-80"
        />
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={handleStatusFilter}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <AdminInfiniteScroll hasMore={hasMore} loadMore={loadMore} loading={loading}>
        <AdminDataTable
          columns={columns}
          data={events}
          keyExtractor={event => event.id}
          loading={loading}
          emptyMessage="No events found."
        />
      </AdminInfiniteScroll>
    </div>
  );
}
