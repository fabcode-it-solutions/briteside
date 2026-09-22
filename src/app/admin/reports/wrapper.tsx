'use client';

import { useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { AdminPageHeader, AdminStatCard } from '@/components/admin/AdminPageHeader';
import { AdminDataTable, type Column } from '@/components/admin/AdminDataTable';
import { AdminInfiniteScroll } from '@/components/admin/AdminInfiniteScroll';
import { ReportStatusBadge } from '@/components/admin/StatusBadges';
import { Badge } from '@/components/ui/Badge';
import { useAdminReports } from '@/hooks/admin/useAdminReports';
import type { Report, AdminReportParams, ReportStatus, ReportType } from '@/types/admin';
import { Eye, Flag, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

export default function AdminReportsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const { reports, hasMore, statistics, loading, fetchReports, bulkUpdateStatus, loadMore } =
    useAdminReports();

  const handleStatusFilter = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const value = e.target.value;
      setStatusFilter(value);
      const params: AdminReportParams = { page: 1 };
      if (value) params.status = value as ReportStatus;
      if (typeFilter) params.type = typeFilter as ReportType;
      fetchReports(params);
    },
    [fetchReports, typeFilter]
  );

  const handleTypeFilter = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const value = e.target.value;
      setTypeFilter(value);
      const params: AdminReportParams = { page: 1 };
      if (statusFilter) params.status = statusFilter as ReportStatus;
      if (value) params.type = value as ReportType;
      fetchReports(params);
    },
    [fetchReports, statusFilter]
  );

  const columns: Column<Report>[] = useMemo(
    () => [
      {
        key: 'reporter',
        header: 'Reporter',
        render: report => (
          <div>
            <p className="text-sm font-medium">
              {report.reporter.firstName} {report.reporter.lastName}
            </p>
            <p className="text-xs text-muted-foreground">@{report.reporter.username}</p>
          </div>
        ),
      },
      {
        key: 'type',
        header: 'Type',
        render: report => (
          <Badge variant="outline" className="capitalize">
            {report.type}
          </Badge>
        ),
      },
      {
        key: 'reason',
        header: 'Reason',
        render: report => <p className="max-w-xs truncate text-sm">{report.reason}</p>,
      },
      {
        key: 'target',
        header: 'Target',
        render: report => (
          <span className="text-sm text-muted-foreground">
            {report.targetUser
              ? `${report.targetUser.firstName} ${report.targetUser.lastName}`
              : (report.postId ?? report.groupId ?? report.eventId ?? 'N/A')}
          </span>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: report => <ReportStatusBadge status={report.status} />,
      },
      {
        key: 'created',
        header: 'Created',
        render: report => (
          <span className="text-sm text-muted-foreground">
            {new Date(report.createdAt).toLocaleDateString()}
          </span>
        ),
      },
      {
        key: 'actions',
        header: '',
        className: 'w-12',
        render: report => (
          <Link
            href={`/admin/reports/${report.id}`}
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
      <AdminPageHeader title="Reports" description="Manage content reports" />

      {statistics ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AdminStatCard title="Total Reports" value={statistics.total} icon={Flag} />
          <AdminStatCard title="Pending" value={statistics.pending} icon={AlertTriangle} />
          <AdminStatCard title="Resolved" value={statistics.resolved} icon={CheckCircle} />
          <AdminStatCard title="Dismissed" value={statistics.dismissed} icon={XCircle} />
        </div>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={handleStatusFilter}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>
        <select
          aria-label="Filter by type"
          value={typeFilter}
          onChange={handleTypeFilter}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">All Types</option>
          <option value="user">User</option>
          <option value="post">Post</option>
          <option value="group">Group</option>
          <option value="event">Event</option>
          <option value="comment">Comment</option>
          <option value="social_chat">Social Chat</option>
        </select>
      </div>

      <AdminInfiniteScroll hasMore={hasMore} loadMore={loadMore} loading={loading}>
        <AdminDataTable
          columns={columns}
          data={reports}
          keyExtractor={report => report.id}
          loading={loading}
          emptyMessage="No reports found."
        />
      </AdminInfiniteScroll>
    </div>
  );
}
