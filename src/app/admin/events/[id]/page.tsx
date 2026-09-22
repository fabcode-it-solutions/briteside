'use client';

import { use, useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { EventStatusBadge } from '@/components/admin/StatusBadges';
import { ConfirmActionDialog, useConfirmDialog } from '@/components/admin/ConfirmActionDialog';
import { useAdminEventDetail } from '@/hooks/admin/useAdminEvents';
import { AdminDetailSkeleton } from '@/components/admin/AdminTableSkeleton';
import type { UpdateEventBody } from '@/types/admin';
import { ArrowLeft, Ban, BarChart3, Trash2 } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';

export default function AdminEventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { event, loading, error, cancelEvent, deleteEvent, updateEvent } = useAdminEventDetail(id);

  const cancelDialog = useConfirmDialog();
  const deleteDialog = useConfirmDialog();
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<UpdateEventBody>({});
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const handleCancel = useCallback(async () => {
    const result = await cancelEvent({ reason: 'Admin action' });
    if (result) {
      toast.success('Event Cancelled', 'The event has been cancelled.');
    } else {
      toast.error('Cancel Failed', 'Could not cancel the event.');
    }
    return result;
  }, [cancelEvent, toast]);

  const handleDelete = useCallback(async () => {
    const result = await deleteEvent('Admin action');
    if (result) {
      toast.success('Event Deleted', 'The event has been permanently deleted.');
      router.push('/admin/events');
    } else {
      toast.error('Delete Failed', 'Could not delete the event.');
    }
    return result;
  }, [deleteEvent, router, toast]);

  const handleEditStart = useCallback(() => {
    if (!event) return;
    setEditForm({ title: event.title, description: event.description, capacity: event.capacity });
    setEditMode(true);
  }, [event]);

  const handleEditSave = useCallback(async () => {
    setSaving(true);
    const ok = await updateEvent(editForm);
    setSaving(false);
    if (ok) {
      setEditMode(false);
      toast.success('Event Updated', 'Event details have been saved successfully.');
    } else {
      toast.error('Update Failed', 'Could not update event details.');
    }
  }, [updateEvent, editForm, toast]);

  if (loading) return <AdminDetailSkeleton />;

  if (error || !event) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/events"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Events
        </Link>
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
          <p className="text-sm text-destructive">{error ?? 'Event not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/events"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Events
      </Link>

      <AdminPageHeader title={event.title}>
        <Link
          href={`/admin/analytics/events/${id}`}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <BarChart3 className="h-4 w-4" /> View Analytics
        </Link>
        {editMode ? (
          <>
            <button
              onClick={handleEditSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-md bg-green-600 px-3 py-2 text-sm font-medium  text-primary dark:text-white hover:bg-green-700 disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              onClick={() => setEditMode(false)}
              className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent"
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            onClick={handleEditStart}
            className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            Edit
          </button>
        )}
        {event.eventStatus !== 'cancelled' ? (
          <button
            onClick={cancelDialog.trigger}
            className="inline-flex items-center gap-2 rounded-md bg-yellow-600 px-3 py-2 text-sm font-medium  text-primary dark:text-white hover:bg-yellow-700"
          >
            <Ban className="h-4 w-4" /> Cancel Event
          </button>
        ) : null}
        <button
          onClick={deleteDialog.trigger}
          className="inline-flex items-center gap-2 rounded-md bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90"
        >
          <Trash2 className="h-4 w-4" /> Delete
        </button>
      </AdminPageHeader>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border bg-card p-6 space-y-4">
          <h3 className="text-lg font-semibold">Event Details</h3>
          {editMode ? (
            <div className="space-y-3">
              <div>
                <label className="text-sm text-muted-foreground">Title</label>
                <input
                  type="text"
                  title="Event title"
                  value={editForm.title ?? ''}
                  onChange={e => setEditForm(prev => ({ ...prev, title: e.target.value }))}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Capacity</label>
                <input
                  type="number"
                  title="Event capacity"
                  value={editForm.capacity ?? ''}
                  onChange={e =>
                    setEditForm(prev => ({ ...prev, capacity: Number(e.target.value) }))
                  }
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          ) : (
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <EventStatusBadge status={event.eventStatus} />
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Type</dt>
                <dd className="capitalize">{event.eventType}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Mode</dt>
                <dd className="capitalize">{event.eventMode}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Start Date</dt>
                <dd>{new Date(event.startDate).toLocaleString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">End Date</dt>
                <dd>{new Date(event.endDate).toLocaleString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Capacity</dt>
                <dd>{event.capacity}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Revenue</dt>
                <dd>
                  {event.isFree
                    ? 'Free'
                    : `$${parseFloat(event.totalRevenue ?? '0').toLocaleString()}`}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Likes</dt>
                <dd>{event.likeCount}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Organizer</dt>
                <dd>{event.organizer?.businessName ?? event.organizer?.user?.firstName}</dd>
              </div>
              {event.venue ? (
                <>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Venue</dt>
                    <dd>{event.venue.name}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Address</dt>
                    <dd>{event.venue.address}</dd>
                  </div>
                </>
              ) : null}
            </dl>
          )}
        </div>

        <div className="rounded-lg border bg-card p-6 space-y-4">
          <h3 className="text-lg font-semibold">Description</h3>
          {editMode ? (
            <textarea
              title="Event description"
              value={editForm.description ?? ''}
              onChange={e => setEditForm(prev => ({ ...prev, description: e.target.value }))}
              rows={8}
              className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm resize-none"
            />
          ) : (
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{event.description}</p>
          )}
        </div>
      </div>

      <ConfirmActionDialog
        open={cancelDialog.open}
        onOpenChange={cancelDialog.onOpenChange}
        title="Cancel Event"
        description={`Are you sure you want to cancel "${event.title}"?`}
        actionLabel="Cancel Event"
        variant="destructive"
        onConfirm={handleCancel}
        requireReason
        reasonLabel="Reason for cancellation"
      />
      <ConfirmActionDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title="Delete Event"
        description={`This action cannot be undone. Are you sure you want to delete "${event.title}"?`}
        actionLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}
