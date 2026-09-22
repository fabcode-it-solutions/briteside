'use client';

import { useState, useCallback, useMemo } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminDataTable, type Column } from '@/components/admin/AdminDataTable';
import { AdminInfiniteScroll } from '@/components/admin/AdminInfiniteScroll';
import { ReservationStatusBadge } from '@/components/admin/StatusBadges';
import { useAdminReservations } from '@/hooks/admin/useAdminReservations';
import type { Reservation, ReservationStatus } from '@/types/admin';
import { CheckCircle, XCircle, ExternalLink, Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { useToast } from '@/contexts/ToastContext';

export default function AdminReservationsPage() {
  const { reservations, hasMore, loading, fetchReservations, updateStatus, loadMore } =
    useAdminReservations();
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const toast = useToast();

  const handleUpdateStatus = useCallback(
    async (reservationId: string, status: ReservationStatus) => {
      setSubmitting(reservationId);
      const result = await updateStatus(reservationId, { status });
      setSubmitting(null);
      setSelectedReservation(null);
      if (result) {
        toast.success('Status Updated', `Reservation has been ${status}.`);
      } else {
        toast.error('Update Failed', 'Could not update reservation status.');
      }
    },
    [updateStatus, toast]
  );

  const columns: Column<Reservation>[] = useMemo(
    () => [
      {
        key: 'user',
        header: 'Applicant',
        render: r => (
          <div>
            <p className="text-sm font-medium">{r.fullName}</p>
            <p className="text-xs text-muted-foreground">@{r.username}</p>
          </div>
        ),
      },
      {
        key: 'email',
        header: 'Email',
        render: r => <span className="text-sm text-muted-foreground">{r.email}</span>,
      },
      {
        key: 'platform',
        header: 'Platform',
        render: r => (
          <div>
            <p className="text-sm">{r.primaryPlatform}</p>
            <p className="text-xs text-muted-foreground">{r.followerCount} followers</p>
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: r => <ReservationStatusBadge status={r.status} />,
      },
      {
        key: 'date',
        header: 'Applied',
        render: r => (
          <span className="text-sm text-muted-foreground">
            {new Date(r.createdAt).toLocaleDateString()}
          </span>
        ),
      },
      {
        key: 'actions',
        header: '',
        className: 'w-40',
        render: r => (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setSelectedReservation(r)}
              className="rounded-md px-2 py-1 text-sm hover:text-background bg-accent text-accent-foreground hover:bg-primary flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              Take Action
            </button>
            {/* {r.status === 'pending' ? (
              <>
                <button
                  aria-label="Approve reservation"
                  onClick={() => handleUpdateStatus(r.id, 'approved')}
                  disabled={submitting === r.id}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-green-500 hover:bg-green-500/10 disabled:opacity-50"
                >
                  <CheckCircle className="h-3.5 w-3.5" />
                </button>
                <button
                  aria-label="Reject reservation"
                  onClick={() => handleUpdateStatus(r.id, 'rejected')}
                  disabled={submitting === r.id}
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-destructive hover:bg-destructive/10 disabled:opacity-50"
                >
                  <XCircle className="h-3.5 w-3.5" />
                </button>
              </>
            ) : null} */}
          </div>
        ),
      },
    ],
    [submitting, handleUpdateStatus]
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Reservations" description="Manage username reservations" />

      <AdminInfiniteScroll hasMore={hasMore} loadMore={loadMore} loading={loading}>
        <AdminDataTable
          columns={columns}
          data={reservations}
          keyExtractor={r => r.id}
          loading={loading}
          emptyMessage="No reservations found."
        />
      </AdminInfiniteScroll>

      {/* Reservation Detail Modal */}
      <Dialog
        open={!!selectedReservation}
        onOpenChange={open => !open && setSelectedReservation(null)}
      >
        <DialogContent className="max-w-md">
          <div className="flex max-h-[80vh] flex-col">
            <DialogHeader>
              <DialogTitle>Reservation Details</DialogTitle>
            </DialogHeader>

            {selectedReservation ? (
              <div className="space-y-3 mt-3 overflow-y-auto pr-1">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Full Name</p>
                    <p className="text-sm font-medium">{selectedReservation.fullName}</p>
                  </div>
                  <div className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Username</p>
                    <p className="text-sm font-medium">@{selectedReservation.username}</p>
                  </div>
                </div>

                <div className="rounded-md border p-3">
                  <p className="text-xs text-muted-foreground mb-1">Email</p>
                  <p className="text-sm">{selectedReservation.email}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Platform</p>
                    <p className="text-sm font-medium">{selectedReservation.primaryPlatform}</p>
                  </div>
                  <div className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Followers</p>
                    <p className="text-sm font-medium">{selectedReservation.followerCount}</p>
                  </div>
                </div>

                {selectedReservation.profileUrl ? (
                  <div className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Profile URL</p>
                    <a
                      href={selectedReservation.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm  text-primary dark:text-white hover:underline"
                    >
                      {selectedReservation.profileUrl}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                ) : null}

                {selectedReservation.additionalInfo ? (
                  <div className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Additional Info</p>
                    <p className="text-sm">{selectedReservation.additionalInfo}</p>
                  </div>
                ) : null}

                <div className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Status</p>
                    <ReservationStatusBadge status={selectedReservation.status} />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Applied {new Date(selectedReservation.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {selectedReservation.reviewNotes ? (
                  <div className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Review Notes</p>
                    <p className="text-sm">{selectedReservation.reviewNotes}</p>
                  </div>
                ) : null}

                {selectedReservation.rejectionReason ? (
                  <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3">
                    <p className="text-xs text-destructive mb-1">Rejection Reason</p>
                    <p className="text-sm">{selectedReservation.rejectionReason}</p>
                  </div>
                ) : null}

                {selectedReservation.status === 'pending' ? (
                  <div className="flex items-center gap-2 pt-2">
                    <button
                      onClick={() => handleUpdateStatus(selectedReservation.id, 'approved')}
                      disabled={submitting === selectedReservation.id}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-green-500/10 px-4 py-2 text-sm font-medium text-green-500 hover:bg-green-500/20 disabled:opacity-50"
                    >
                      <CheckCircle className="h-4 w-4" /> Approve
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedReservation.id, 'rejected')}
                      disabled={submitting === selectedReservation.id}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/20 disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" /> Reject
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
