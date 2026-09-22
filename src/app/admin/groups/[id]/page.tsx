'use client';

import { use, useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { Badge } from '@/components/ui/Badge';
import { ConfirmActionDialog, useConfirmDialog } from '@/components/admin/ConfirmActionDialog';
import { useAdminGroupDetail } from '@/hooks/admin/useAdminGroups';
import { AdminDetailSkeleton } from '@/components/admin/AdminTableSkeleton';
import type { UpdateGroupBody } from '@/types/admin';
import { ArrowLeft, BarChart3, Trash2, UserMinus } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';

export default function AdminGroupDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { group, loading, error, deleteGroup, removeMember, updateGroup } = useAdminGroupDetail(id);

  const deleteDialog = useConfirmDialog();
  const [pendingRemoveId, setPendingRemoveId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<UpdateGroupBody>({});
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const handleDelete = useCallback(async () => {
    const result = await deleteGroup('Admin action');
    if (result) {
      toast.success('Group Deleted', 'The group has been permanently deleted.');
      router.push('/admin/groups');
    } else {
      toast.error('Delete Failed', 'Could not delete the group.');
    }
    return result;
  }, [deleteGroup, router, toast]);

  const handleRemoveMember = useCallback(async () => {
    if (!pendingRemoveId) return false;
    const result = await removeMember(pendingRemoveId, 'Removed by admin');
    if (result) {
      toast.success('Member Removed', 'The member has been removed from the group.');
    } else {
      toast.error('Remove Failed', 'Could not remove the member.');
    }
    setPendingRemoveId(null);
    return result ?? true;
  }, [removeMember, pendingRemoveId, toast]);

  const handleEditStart = useCallback(() => {
    if (!group) return;
    setEditForm({
      name: group.name,
      description: group.description ?? '',
      isPublic: group.isPublic,
    });
    setEditMode(true);
  }, [group]);

  const handleEditSave = useCallback(async () => {
    setSaving(true);
    const ok = await updateGroup(editForm);
    setSaving(false);
    if (ok) {
      setEditMode(false);
      toast.success('Group Updated', 'Group details have been saved successfully.');
    } else {
      toast.error('Update Failed', 'Could not update group details.');
    }
  }, [updateGroup, editForm, toast]);

  if (loading) return <AdminDetailSkeleton />;

  if (error || !group) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/groups"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Groups
        </Link>
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
          <p className="text-sm text-destructive">{error ?? 'Group not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/groups"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Groups
      </Link>

      <AdminPageHeader title={group.name}>
        <Link
          href={`/admin/analytics/groups/${id}`}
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
        <button
          onClick={deleteDialog.trigger}
          className="inline-flex items-center gap-2 rounded-md bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90"
        >
          <Trash2 className="h-4 w-4" /> Delete Group
        </button>
      </AdminPageHeader>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-lg border bg-card p-6 space-y-4">
          <h3 className="text-lg font-semibold">Group Details</h3>
          {editMode ? (
            <div className="space-y-3">
              <div>
                <label className="text-sm text-muted-foreground">Name</label>
                <input
                  type="text"
                  title="Group name"
                  value={editForm.name ?? ''}
                  onChange={e => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Description</label>
                <textarea
                  title="Group description"
                  value={editForm.description ?? ''}
                  onChange={e => setEditForm(prev => ({ ...prev, description: e.target.value }))}
                  rows={4}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm resize-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="isPublic"
                  type="checkbox"
                  checked={editForm.isPublic ?? false}
                  onChange={e => setEditForm(prev => ({ ...prev, isPublic: e.target.checked }))}
                  className="rounded border-input"
                />
                <label htmlFor="isPublic" className="text-sm">
                  Public group
                </label>
              </div>
            </div>
          ) : (
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Visibility</dt>
                <dd>
                  <Badge variant={group.isPublic ? 'default' : 'secondary'}>
                    {group.isPublic ? 'Public' : 'Private'}
                  </Badge>
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Members</dt>
                <dd>{group.memberCount}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Type</dt>
                <dd>{group.isPaid ? 'Paid' : 'Free'}</dd>
              </div>
              {group.category ? (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Category</dt>
                  <dd>{group.category.name}</dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Location</dt>
                <dd>{[group.city, group.country].filter(Boolean).join(', ') || 'N/A'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Created</dt>
                <dd>{new Date(group.createdAt).toLocaleDateString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Creator</dt>
                <dd>
                  {group.createdBy.firstName} {group.createdBy.lastName} (@
                  {group.createdBy.username})
                </dd>
              </div>
            </dl>
          )}
          {!editMode && group.description ? (
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-1">Description</h4>
              <p className="text-sm whitespace-pre-wrap">{group.description}</p>
            </div>
          ) : null}
        </div>

        <div className="rounded-lg border bg-card p-6 space-y-4">
          <h3 className="text-lg font-semibold">Members ({group.members.length})</h3>
          <div className="space-y-2 max-h-96 overflow-y-auto [content-visibility:auto]">
            {group.members.length === 0 ? (
              <p className="text-sm text-muted-foreground">No members</p>
            ) : (
              group.members.map(member => (
                <div
                  key={member.user.id}
                  className="flex items-center justify-between rounded-md border p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                      {member.user.firstName?.[0]}
                      {member.user.lastName?.[0]}
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {member.user.firstName} {member.user.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">@{member.user.username}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setPendingRemoveId(member.user.id)}
                    className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    title="Remove member"
                  >
                    <UserMinus className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <ConfirmActionDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title="Delete Group"
        description={`This action cannot be undone. Are you sure you want to delete "${group.name}"?`}
        actionLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
      />
      <ConfirmActionDialog
        open={pendingRemoveId !== null}
        onOpenChange={open => {
          if (!open) setPendingRemoveId(null);
        }}
        title="Remove Member"
        description="Are you sure you want to remove this member from the group?"
        actionLabel="Remove"
        variant="destructive"
        onConfirm={handleRemoveMember}
      />
    </div>
  );
}
