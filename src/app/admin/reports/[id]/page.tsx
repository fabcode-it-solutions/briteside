'use client';

import { use, useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { ReportStatusBadge } from '@/components/admin/StatusBadges';
import { Badge } from '@/components/ui/Badge';
import { useAdminReportDetail } from '@/hooks/admin/useAdminReports';
import { AdminDetailSkeleton } from '@/components/admin/AdminTableSkeleton';
import type { ReportStatus, ResolveAction } from '@/types/admin';
import { ArrowLeft } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';

export default function AdminReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { report, loading, error, updateStatus, resolve } = useAdminReportDetail(id);

  const [statusSelect, setStatusSelect] = useState<ReportStatus | ''>('');
  const [actionTaken, setActionTaken] = useState('');
  const [resolveAction, setResolveAction] = useState<ResolveAction | ''>('');
  const [resolveReason, setResolveReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const handleUpdateStatus = useCallback(async () => {
    if (!statusSelect) return;
    setSubmitting(true);
    const result = await updateStatus({
      status: statusSelect,
      actionTaken: actionTaken || undefined,
    });
    setSubmitting(false);
    if (result) {
      setStatusSelect('');
      setActionTaken('');
      toast.success('Status Updated', 'Report status has been updated.');
    } else {
      toast.error('Update Failed', 'Could not update report status.');
    }
  }, [statusSelect, actionTaken, updateStatus, toast]);

  const handleResolve = useCallback(async () => {
    if (!resolveReason.trim()) return;
    setSubmitting(true);
    const result = await resolve({
      reason: resolveReason,
      action: resolveAction || undefined,
    });
    setSubmitting(false);
    if (result) {
      setResolveAction('');
      setResolveReason('');
      toast.success('Report Resolved', 'The report has been resolved.');
    } else {
      toast.error('Resolve Failed', 'Could not resolve the report.');
    }
  }, [resolveReason, resolveAction, resolve, toast]);

  if (loading) return <AdminDetailSkeleton />;

  if (error || !report) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/reports"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Reports
        </Link>
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
          <p className="text-sm text-destructive">{error ?? 'Report not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/reports"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Reports
      </Link>

      <AdminPageHeader title={`Report #${report.id.slice(0, 8)}`} />

      <div className="grid gap-6 md:grid-cols-2">
        {/* Report Info */}
        <div className="rounded-lg border bg-card p-6 space-y-4">
          <h3 className="text-lg font-semibold">Report Details</h3>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Status</dt>
              <dd>
                <ReportStatusBadge status={report.status} />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Type</dt>
              <dd>
                <Badge variant="outline" className="capitalize">
                  {report.type}
                </Badge>
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Reporter</dt>
              <dd>
                {report.reporter.firstName} {report.reporter.lastName} (@{report.reporter.username})
              </dd>
            </div>
            {report.targetUser ? (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Target User</dt>
                <dd>
                  {report.targetUser.firstName} {report.targetUser.lastName} (@
                  {report.targetUser.username})
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-muted-foreground mb-1">Reason</dt>
              <dd>{report.reason}</dd>
            </div>
            {report.description ? (
              <div>
                <dt className="text-muted-foreground mb-1">Description</dt>
                <dd className="whitespace-pre-wrap">{report.description}</dd>
              </div>
            ) : null}
            {report.actionTaken ? (
              <div>
                <dt className="text-muted-foreground mb-1">Action Taken</dt>
                <dd>{report.actionTaken}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Created</dt>
              <dd>{new Date(report.createdAt).toLocaleString()}</dd>
            </div>
            {report.reviewedByUser ? (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Reviewed By</dt>
                <dd>
                  {report.reviewedByUser.firstName} {report.reviewedByUser.lastName}
                </dd>
              </div>
            ) : null}
          </dl>

          {report.evidenceImages.length > 0 ? (
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-2">Evidence Images</h4>
              <div className="flex flex-wrap gap-2">
                {report.evidenceImages.map((url, i) => (
                  <a
                    key={i}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block h-20 w-20 rounded border overflow-hidden"
                  >
                    <img
                      src={url}
                      alt={`Evidence ${i + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Actions */}
        <div className="space-y-6">
          {/* Update Status */}
          <div className="rounded-lg border bg-card p-6 space-y-4">
            <h3 className="text-lg font-semibold">Update Status</h3>
            <select
              aria-label="Select status"
              value={statusSelect}
              onChange={e => setStatusSelect(e.target.value as ReportStatus)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Select status...</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="resolved">Resolved</option>
              <option value="dismissed">Dismissed</option>
            </select>
            <textarea
              value={actionTaken}
              onChange={e => setActionTaken(e.target.value)}
              placeholder="Action taken (optional)..."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              rows={2}
            />
            <button
              onClick={handleUpdateStatus}
              disabled={!statusSelect || submitting}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {submitting ? 'Updating...' : 'Update Status'}
            </button>
          </div>

          {/* Resolve Report */}
          {report.status !== 'resolved' ? (
            <div className="rounded-lg border bg-card p-6 space-y-4">
              <h3 className="text-lg font-semibold">Resolve Report</h3>
              <select
                aria-label="Select resolve action"
                value={resolveAction}
                onChange={e => setResolveAction(e.target.value as ResolveAction)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">No action</option>
                <option value="delete">Delete content</option>
                <option value="cancel">Cancel content</option>
                <option value="suspend">Suspend user</option>
              </select>
              <textarea
                value={resolveReason}
                onChange={e => setResolveReason(e.target.value)}
                placeholder="Resolution reason..."
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                rows={3}
              />
              <button
                onClick={handleResolve}
                disabled={!resolveReason.trim() || submitting}
                className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium  text-primary dark:text-white hover:bg-green-700 disabled:opacity-50"
              >
                {submitting ? 'Resolving...' : 'Resolve'}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
