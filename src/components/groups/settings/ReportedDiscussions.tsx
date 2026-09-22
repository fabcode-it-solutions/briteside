/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { AlertTriangle, ChevronDown, Flag, CheckCircle } from 'lucide-react';
import { useReportedDiscussions, DiscussionReport } from '@/hooks/useReportedDiscussions';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/contexts/ToastContext';

interface ReportedDiscussionsProps {
  groupId: string;
}

export function ReportedDiscussions({ groupId }: ReportedDiscussionsProps) {
  const toast = useToast();
  const { reports, loading, error, hasMore, resolveReport, loadMore } =
    useReportedDiscussions(groupId);

  // Resolve state
  const [resolveTarget, setResolveTarget] = useState<DiscussionReport | null>(null);
  const [resolveReason, setResolveReason] = useState('');
  const [resolving, setResolving] = useState(false);

  const openResolveModal = (report: DiscussionReport) => {
    setResolveReason('');
    setResolveTarget(report);
  };

  const handleResolve = async () => {
    if (!resolveTarget || !resolveReason.trim() || resolving) return;
    try {
      setResolving(true);
      await resolveReport(resolveTarget.id, resolveReason.trim());
      toast.success('Report resolved successfully.');
      setResolveTarget(null);
    } catch (err: any) {
      const message =
        err?.response?.data?.error?.message ||
        err?.response?.data?.message ||
        err?.message ||
        'Failed to resolve report.';
      toast.error(message);
    } finally {
      setResolving(false);
    }
  };

  if (loading && reports.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card">
        <div className="p-4 border-b border-border">
          <div className="h-5 w-48 bg-muted rounded animate-pulse" />
        </div>
        <div className="divide-y divide-border">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-start gap-3 p-4">
              <div className="h-8 w-8 rounded-full bg-muted animate-pulse shrink-0 mt-0.5" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-1/2 bg-muted rounded animate-pulse" />
                <div className="h-3 w-3/4 bg-muted rounded animate-pulse" />
                <div className="h-3 w-1/3 bg-muted rounded animate-pulse" />
              </div>
              <div className="h-7 w-7 bg-muted rounded animate-pulse shrink-0" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-xl border border-border bg-card">
        {/* Header */}
        <div className="flex items-center gap-2 p-4 border-b border-border">
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
          <h3 className="font-semibold text-sm">Reported Discussions</h3>
          {reports.length > 0 && (
            <Badge variant="outline" className="text-xs ml-1">
              {reports.length}
            </Badge>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="p-4 text-sm text-destructive bg-destructive/10 border-b border-border">
            {error}
          </div>
        )}

        {/* Empty */}
        {!error && reports.length === 0 && !loading && (
          <div className="p-6 text-center text-sm text-muted-foreground">
            No reported discussions at this time.
          </div>
        )}

        {/* List */}
        {reports.length > 0 && (
          <div className="divide-y divide-border">
            {reports.map(report => {
              const reporterName =
                `${report.reporter.firstName} ${report.reporter.lastName}`.trim();
              const initials = reporterName?.[0]?.toUpperCase() ?? '?';
              return (
                <div key={report.id} className="flex items-start gap-3 p-4">
                  {/* Reporter avatar */}
                  {report.reporter.image ? (
                    <Image
                      src={report.reporter.image}
                      alt={reporterName}
                      width={32}
                      height={32}
                      className="rounded-full shrink-0 object-cover mt-0.5"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-muted shrink-0 mt-0.5 flex items-center justify-center text-xs font-medium text-muted-foreground">
                      {initials}
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    {/* Discussion title */}
                    <p className="text-sm font-medium truncate">{report.discussion.title}</p>

                    {/* Reason badge + reporter */}
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <Flag className="h-3 w-3 text-amber-500 shrink-0" />
                      <span className="text-xs text-amber-600 font-medium">{report.reason}</span>
                    </div>

                    {/* Reporter info + date */}
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span className="text-xs text-muted-foreground">
                        Reported by{' '}
                        <span className="font-medium text-foreground">{reporterName}</span>
                        {report.reporter.username && (
                          <span className="text-muted-foreground">
                            {' '}
                            @{report.reporter.username}
                          </span>
                        )}
                      </span>
                      <span className="text-xs text-muted-foreground">·</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(report.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    {/* Optional description */}
                    {report.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {report.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-emerald-500 hover:text-emerald-600 hover:bg-emerald-500/10 shrink-0"
                      title="Resolve report"
                      onClick={() => openResolveModal(report)}
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Load more */}
        {hasMore && (
          <div className="p-3 border-t border-border">
            <Button
              variant="ghost"
              size="sm"
              onClick={loadMore}
              disabled={loading}
              className="w-full h-8 text-xs"
            >
              <ChevronDown className="h-3 w-3 mr-2" />
              Load more
            </Button>
          </div>
        )}
      </div>

      {/* Resolve report modal */}
      <Dialog open={!!resolveTarget} onOpenChange={open => !open && setResolveTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Resolve Report</DialogTitle>
          </DialogHeader>

          <div className="space-y-3 py-1">
            <p className="text-sm text-muted-foreground">
              Provide a reason for resolving the report on{' '}
              <span className="font-medium text-foreground">
                &ldquo;{resolveTarget?.discussion.title}&rdquo;
              </span>
              .
            </p>
            <textarea
              className="w-full rounded-lg px-3 py-2 text-sm bg-muted border border-input outline-none focus:border-emerald-500 transition-colors resize-none text-foreground placeholder:text-muted-foreground"
              rows={3}
              maxLength={500}
              placeholder="e.g. Violates community guidelines"
              value={resolveReason}
              onChange={e => setResolveReason(e.target.value)}
              disabled={resolving}
            />
            <p className="text-xs text-muted-foreground text-right">{resolveReason.length}/500</p>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setResolveTarget(null)}
              disabled={resolving}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleResolve}
              disabled={resolving || !resolveReason.trim()}
              className="bg-emerald-600 hover:bg-emerald-700 text-primary"
            >
              {resolving ? 'Resolving...' : 'Resolve'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
