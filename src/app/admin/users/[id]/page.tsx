'use client';

import React, { use, useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { AdminPageHeader, AdminStatCard } from '@/components/admin/AdminPageHeader';
import { AdminDataTable, type Column } from '@/components/admin/AdminDataTable';
import { Badge } from '@/components/ui/Badge';
import { ConfirmActionDialog, useConfirmDialog } from '@/components/admin/ConfirmActionDialog';
import { useAdminUserDetail } from '@/hooks/admin/useAdminUsers';
import {
  useAdminUserTickets,
  useAdminUserOrders,
  useAdminUserRefunds,
} from '@/hooks/admin/useAdminUserData';
import { useAdminSocialUser } from '@/hooks/admin/useAdminSocialAnalytics';
import {
  ArrowLeft,
  Ban,
  Trash2,
  ShieldCheck,
  Users,
  Heart,
  Ticket,
  ShoppingCart,
  RefreshCw,
  BarChart2,
  Mail,
  Phone,
  Calendar,
  AlertTriangle,
  MailCheck,
  Activity,
} from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/contexts/ToastContext';
import { cn } from '@/lib/utils';
import { AdminDetailSkeleton } from '@/components/admin/AdminTableSkeleton';
import type {
  AdminUserTicket,
  AdminUserOrder,
  AdminUserRefund,
  UpdateUserBody,
} from '@/types/admin';

type UserTab = 'info' | 'tickets' | 'orders' | 'refunds' | 'social';

export default function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const {
    user,
    loading,
    error,
    refetch,
    suspendUser,
    unsuspendUser,
    deleteUser,
    assignRole,
    removeRole,
    updateUser,
  } = useAdminUserDetail(id);

  const toast = useToast();
  const suspendDialog = useConfirmDialog();
  const deleteDialog = useConfirmDialog();
  const [roleInput, setRoleInput] = useState('');
  const [activeTab, setActiveTab] = useState<UserTab>('info');
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<UpdateUserBody>({});
  const [saving, setSaving] = useState(false);
  // Track which tabs have been fetched to prevent infinite loops
  const fetchedTabs = useRef(new Set<UserTab>());

  const {
    tickets,
    pagination: ticketsPagination,
    loading: ticketsLoading,
    fetchTickets,
  } = useAdminUserTickets();
  const {
    orders,
    pagination: ordersPagination,
    loading: ordersLoading,
    fetchOrders,
  } = useAdminUserOrders();
  const {
    refunds,
    pagination: refundsPagination,
    loading: refundsLoading,
    fetchRefunds,
  } = useAdminUserRefunds();
  const {
    data: socialData,
    loading: socialLoading,
    fetchUser: fetchSocialUser,
  } = useAdminSocialUser();

  useEffect(() => {
    if (activeTab === 'tickets' && !fetchedTabs.current.has('tickets')) {
      fetchedTabs.current.add('tickets');
      fetchTickets(id);
    } else if (activeTab === 'orders' && !fetchedTabs.current.has('orders')) {
      fetchedTabs.current.add('orders');
      fetchOrders(id);
    } else if (activeTab === 'refunds' && !fetchedTabs.current.has('refunds')) {
      fetchedTabs.current.add('refunds');
      fetchRefunds(id);
    } else if (activeTab === 'social' && !fetchedTabs.current.has('social')) {
      fetchedTabs.current.add('social');
      fetchSocialUser(id);
    }
  }, [activeTab, id, fetchTickets, fetchOrders, fetchRefunds, fetchSocialUser]);

  const handleEditStart = useCallback(() => {
    if (!user) return;
    setEditForm({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber ?? '',
      bio: user.bio ?? '',
    });
    setEditMode(true);
  }, [user]);

  const handleEditSave = useCallback(async () => {
    setSaving(true);
    const ok = await updateUser(editForm);
    setSaving(false);
    if (ok) {
      setEditMode(false);
      toast.success('User Updated', 'User details have been saved successfully.');
    } else {
      toast.error('Update Failed', 'Could not update user details.');
    }
  }, [updateUser, editForm, toast]);

  const handleSuspend = useCallback(async () => {
    const result = await suspendUser({ isSuspended: true, reason: 'Admin action' });
    if (result) {
      toast.success('User Suspended', 'The user has been suspended.');
    } else {
      toast.error('Suspend Failed', 'Could not suspend the user.');
    }
    return result;
  }, [suspendUser, toast]);

  const handleUnsuspend = useCallback(async () => {
    const result = await unsuspendUser();
    if (result) {
      refetch();
      toast.success('User Unsuspended', 'The user has been unsuspended.');
    } else {
      toast.error('Unsuspend Failed', 'Could not unsuspend the user.');
    }
    return result;
  }, [unsuspendUser, refetch, toast]);

  const handleDelete = useCallback(async () => {
    const result = await deleteUser();
    if (result) {
      toast.success('User Deleted', 'The user has been permanently deleted.');
      router.push('/admin/users');
    } else {
      toast.error('Delete Failed', 'Could not delete the user.');
    }
    return result;
  }, [deleteUser, router, toast]);

  const handleAssignRole = useCallback(async () => {
    if (!roleInput.trim()) return;
    const result = await assignRole({ roleName: roleInput.trim() });
    if (result) {
      setRoleInput('');
      refetch();
      toast.success('Role Assigned', `Role "${roleInput.trim()}" has been assigned.`);
    } else {
      toast.error('Assign Role Failed', 'Could not assign the role.');
    }
  }, [assignRole, roleInput, refetch, toast]);

  const handleRemoveRole = useCallback(
    async (roleName: string) => {
      const result = await removeRole(roleName);
      if (result) {
        refetch();
        toast.success('Role Removed', `Role "${roleName}" has been removed.`);
      } else {
        toast.error('Remove Role Failed', 'Could not remove the role.');
      }
    },
    [removeRole, refetch, toast]
  );

  if (loading) return <AdminDetailSkeleton />;

  if (error || !user) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Users
        </Link>
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
          <p className="text-sm text-destructive">{error ?? 'User not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/users"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Users
      </Link>

      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary">
          {user.firstName[0]}
          {user.lastName[0]}
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {user.firstName} {user.lastName}
          </h1>
          <p className="text-sm text-muted-foreground">@{user.username}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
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
        {user.isSuspended ? (
          <button
            onClick={handleUnsuspend}
            className="inline-flex items-center gap-2 rounded-md bg-green-600 px-3 py-2 text-sm font-medium  text-primary dark:text-white hover:bg-green-700"
          >
            <ShieldCheck className="h-4 w-4" /> Unsuspend
          </button>
        ) : (
          <button
            onClick={suspendDialog.trigger}
            className="inline-flex items-center gap-2 rounded-md bg-yellow-600 px-3 py-2 text-sm font-medium  text-primary dark:text-white hover:bg-yellow-700"
          >
            <Ban className="h-4 w-4" /> Suspend
          </button>
        )}
        <button
          onClick={deleteDialog.trigger}
          className="inline-flex items-center gap-2 rounded-md bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90"
        >
          <Trash2 className="h-4 w-4" /> Delete
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b">
        {(
          [
            { key: 'info', label: 'Info', icon: Users },
            { key: 'tickets', label: 'Tickets', icon: Ticket },
            { key: 'orders', label: 'Orders', icon: ShoppingCart },
            { key: 'refunds', label: 'Refunds', icon: RefreshCw },
            { key: 'social', label: 'Social', icon: BarChart2 },
          ] as { key: UserTab; label: string; icon: React.ElementType }[]
        ).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={cn(
              'inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors',
              activeTab === key
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'info' ? (
        <div className="space-y-6">
          {/* Quick stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatCard
              title="Followers"
              value={user.socialProfile?.followersCount.toLocaleString() ?? '0'}
              icon={Users}
            />
            <AdminStatCard
              title="Following"
              value={user.socialProfile?.followingCount.toLocaleString() ?? '0'}
              icon={Users}
            />
            <AdminStatCard
              title="Posts"
              value={user.socialProfile?.postsCount.toLocaleString() ?? '0'}
              icon={Heart}
            />
            <AdminStatCard title="Reports" value={user.reportCount} icon={AlertTriangle} />
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {/* Profile Info */}
            <div className="rounded-lg border bg-card p-6 space-y-4">
              <h3 className="text-lg font-semibold">Profile Information</h3>
              {editMode ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm text-muted-foreground">First Name</label>
                      <input
                        type="text"
                        title="First name"
                        value={editForm.firstName ?? ''}
                        onChange={e =>
                          setEditForm(prev => ({ ...prev, firstName: e.target.value }))
                        }
                        className="mt-1 w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">Last Name</label>
                      <input
                        type="text"
                        title="Last name"
                        value={editForm.lastName ?? ''}
                        onChange={e => setEditForm(prev => ({ ...prev, lastName: e.target.value }))}
                        className="mt-1 w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Email</label>
                    <input
                      type="email"
                      title="Email address"
                      value={editForm.email ?? ''}
                      onChange={e => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                      className="mt-1 w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Phone</label>
                    <input
                      type="text"
                      title="Phone number"
                      value={editForm.phoneNumber ?? ''}
                      onChange={e =>
                        setEditForm(prev => ({ ...prev, phoneNumber: e.target.value }))
                      }
                      className="mt-1 w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Bio</label>
                    <textarea
                      title="User bio"
                      value={editForm.bio ?? ''}
                      onChange={e => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                      rows={3}
                      className="mt-1 w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm resize-none"
                    />
                  </div>
                </div>
              ) : (
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="flex items-center gap-1.5 text-muted-foreground">
                      <Mail className="h-3.5 w-3.5" />
                      Email
                    </dt>
                    <dd>{user.email}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="flex items-center gap-1.5 text-muted-foreground">
                      <Phone className="h-3.5 w-3.5" />
                      Phone
                    </dt>
                    <dd>{user.phoneNumber ?? 'N/A'}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="flex items-center gap-1.5 text-muted-foreground">
                      <MailCheck className="h-3.5 w-3.5" />
                      Email Verified
                    </dt>
                    <dd>
                      {user.isEmailVerified ? (
                        <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
                          Yes
                        </Badge>
                      ) : (
                        <Badge variant="destructive">No</Badge>
                      )}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="flex items-center gap-1.5 text-muted-foreground">
                      <Activity className="h-3.5 w-3.5" />
                      Status
                    </dt>
                    <dd>
                      {user.deletedAt ? (
                        <Badge variant="destructive">Deleted</Badge>
                      ) : user.isSuspended ? (
                        <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">
                          Suspended
                        </Badge>
                      ) : (
                        <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
                          Active
                        </Badge>
                      )}
                    </dd>
                  </div>
                  {user.suspendedUntil ? (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Suspended Until</dt>
                      <dd>{new Date(user.suspendedUntil).toLocaleDateString()}</dd>
                    </div>
                  ) : null}
                  <div className="flex justify-between">
                    <dt className="flex items-center gap-1.5 text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      Last Login
                    </dt>
                    <dd>{user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="flex items-center gap-1.5 text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      Joined
                    </dt>
                    <dd>{new Date(user.createdAt).toLocaleDateString()}</dd>
                  </div>
                  {user.bio ? (
                    <div>
                      <dt className="text-muted-foreground mb-1">Bio</dt>
                      <dd className="text-sm">{user.bio}</dd>
                    </div>
                  ) : null}
                </dl>
              )}
            </div>

            {/* Right column */}
            <div className="space-y-6">
              {user.socialProfile ? (
                <div className="rounded-lg border bg-card p-6 space-y-4">
                  <h3 className="text-lg font-semibold">Social Profile</h3>
                  <dl className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Verified</dt>
                      <dd>
                        {user.socialProfile.isVerified ? (
                          <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
                            Verified
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Unverified</Badge>
                        )}
                      </dd>
                    </div>
                  </dl>
                </div>
              ) : null}

              {user.organizer ? (
                <div className="rounded-lg border bg-card p-6 space-y-2">
                  <h3 className="text-lg font-semibold">Organizer</h3>
                  <p className="text-sm text-muted-foreground">{user.organizer.organizerName}</p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {activeTab === 'tickets' ? (
        <TicketsTab
          tickets={tickets}
          pagination={ticketsPagination}
          loading={ticketsLoading}
          onPageChange={page => fetchTickets(id, { page })}
        />
      ) : null}

      {activeTab === 'orders' ? (
        <OrdersTab
          orders={orders}
          pagination={ordersPagination}
          loading={ordersLoading}
          onPageChange={page => fetchOrders(id, { page })}
        />
      ) : null}

      {activeTab === 'refunds' ? (
        <RefundsTab
          refunds={refunds}
          pagination={refundsPagination}
          loading={refundsLoading}
          onPageChange={page => fetchRefunds(id, { page })}
        />
      ) : null}
      {activeTab === 'social' ? (
        <div className="space-y-6">
          {socialLoading ? (
            <div className="rounded-lg border bg-card p-6 space-y-4 animate-pulse">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="rounded-lg border bg-card p-6 space-y-3">
                    <div className="h-3 w-24 rounded bg-muted" />
                    <div className="h-7 w-16 rounded bg-muted" />
                  </div>
                ))}
              </div>
            </div>
          ) : socialData ? (
            <>
              {/* Summary stats */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <AdminStatCard
                  title="Followers"
                  value={socialData.totals?.followers?.toLocaleString() ?? '0'}
                  icon={Users}
                />
                <AdminStatCard
                  title="Following"
                  value={socialData.totals?.following?.toLocaleString() ?? '0'}
                  icon={Users}
                />
                <AdminStatCard
                  title="Total Views"
                  value={
                    socialData.totalViews?.toLocaleString() ??
                    socialData.totals?.views?.toLocaleString() ??
                    '0'
                  }
                  icon={Heart}
                />
                <AdminStatCard
                  title="New Followers (30d)"
                  value={socialData.newFollowersLastMonth?.toLocaleString() ?? '0'}
                  icon={Users}
                />
              </div>

              {/* Gender & Age breakdown */}
              {(socialData.genderBreakdown?.length ?? 0) > 0 ||
              (socialData.ageBreakdown?.length ?? 0) > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {(socialData.genderBreakdown?.length ?? 0) > 0 ? (
                    <div className="rounded-lg border bg-card p-6 space-y-3">
                      <p className="text-sm font-semibold">Gender Breakdown</p>
                      {socialData.genderBreakdown!.map(item => (
                        <div key={item.label} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="capitalize">{item.label}</span>
                            <span className="text-muted-foreground">
                              {item.percentage.toFixed(1)}% ({item.count})
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-2 rounded-full bg-primary"
                              style={{ width: `${item.percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                  {(socialData.ageBreakdown?.length ?? 0) > 0 ? (
                    <div className="rounded-lg border bg-card p-6 space-y-3">
                      <p className="text-sm font-semibold">Age Breakdown</p>
                      {socialData.ageBreakdown!.map(item => (
                        <div key={item.label} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span>{item.label}</span>
                            <span className="text-muted-foreground">
                              {item.percentage.toFixed(1)}% ({item.count})
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-2 rounded-full bg-primary"
                              style={{ width: `${item.percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* Location breakdown */}
              {(socialData.location?.length ?? 0) > 0 ? (
                <div className="rounded-lg border bg-card p-6 space-y-3">
                  <p className="text-sm font-semibold">Top Locations</p>
                  <div className="divide-y">
                    {socialData.location!.slice(0, 10).map((loc, i) => (
                      <div key={i} className="flex justify-between py-2 text-sm">
                        <span>
                          {[loc.state, loc.country].filter(Boolean).join(', ') || 'Unknown'}
                        </span>
                        <span className="text-muted-foreground">
                          {loc.cnt} viewer{loc.cnt !== 1 ? 's' : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Recent viewers */}
              {(socialData.viewers?.length ?? 0) > 0 ? (
                <div className="rounded-lg border bg-card p-6 space-y-3">
                  <p className="text-sm font-semibold">Recent Viewers</p>
                  <div className="divide-y">
                    {socialData.viewers!.slice(0, 20).map(viewer => (
                      <div
                        key={viewer.userId}
                        className="flex items-center justify-between py-2 text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{viewer.username}</span>
                          {viewer.isFollower ? (
                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                              Follower
                            </span>
                          ) : null}
                        </div>
                        <div className="text-right text-muted-foreground">
                          <p>{[viewer.state, viewer.country].filter(Boolean).join(', ')}</p>
                          <p className="text-xs">
                            {new Date(viewer.viewedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </>
          ) : (
            <div className="rounded-lg border bg-card p-6 text-center text-muted-foreground">
              No social analytics available
            </div>
          )}
        </div>
      ) : null}
      {/* Dialogs */}
      <ConfirmActionDialog
        open={suspendDialog.open}
        onOpenChange={suspendDialog.onOpenChange}
        title="Suspend User"
        description={`Are you sure you want to suspend ${user.firstName} ${user.lastName}?`}
        actionLabel="Suspend"
        variant="destructive"
        onConfirm={handleSuspend}
        requireReason
        reasonLabel="Reason for suspension"
      />
      <ConfirmActionDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title="Delete User"
        description={`This action cannot be undone. Are you sure you want to delete ${user.firstName} ${user.lastName}?`}
        actionLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}

// --- Tab sub-components ---

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import type { Pagination } from '@/types/admin';

function TicketsTab({
  tickets,
  pagination,
  loading,
  onPageChange,
}: {
  tickets: AdminUserTicket[];
  pagination: Pagination | null;
  loading: boolean;
  onPageChange: (page: number) => void;
}) {
  const [selectedTicket, setSelectedTicket] = useState<AdminUserTicket | null>(null);

  const columns: Column<AdminUserTicket>[] = useMemo(
    () => [
      {
        key: 'event',
        header: 'Event',
        render: t => (
          <div>
            <p className="font-medium">{t.event?.title ?? t.eventId}</p>
            <p className="text-xs text-muted-foreground">{t.ticketTier?.name ?? t.ticketCode}</p>
          </div>
        ),
      },
      {
        key: 'holder',
        header: 'Holder',
        render: t => (
          <div>
            <p className="text-sm font-medium">{t.holderName}</p>
            <p className="text-xs text-muted-foreground">{t.holderEmail}</p>
          </div>
        ),
      },
      {
        key: 'price',
        header: 'Price',
        render: t => <span className="text-sm font-medium">${t.price}</span>,
      },
      {
        key: 'status',
        header: 'Status',
        render: t => (
          <div className="flex flex-col gap-0.5">
            <Badge className="capitalize bg-primary/10  text-primary dark:text-white border-primary/20">
              {t.status}
            </Badge>
            {t.isUsed ? <span className="text-xs text-muted-foreground">Used</span> : null}
          </div>
        ),
      },
      {
        key: 'date',
        header: 'Purchased',
        render: t => (
          <span className="text-sm text-muted-foreground">
            {new Date(t.purchasedAt).toLocaleDateString()}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <>
      <AdminDataTable
        columns={columns}
        data={tickets}
        pagination={pagination}
        loading={loading}
        onPageChange={onPageChange}
        onRowClick={setSelectedTicket}
        keyExtractor={t => t.id}
        emptyMessage="No tickets found"
      />

      <Dialog open={!!selectedTicket} onOpenChange={open => !open && setSelectedTicket(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Ticket Details</DialogTitle>
          </DialogHeader>
          {selectedTicket ? (
            <dl className="space-y-3 text-sm divide-y">
              <div className="flex justify-between py-2">
                <dt className="text-muted-foreground">Event</dt>
                <dd className="font-medium text-right">
                  {selectedTicket.event?.title ?? selectedTicket.eventId}
                </dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted-foreground">Ticket Tier</dt>
                <dd>{selectedTicket.ticketTier?.name ?? '—'}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted-foreground">Ticket Code</dt>
                <dd className="font-mono text-xs bg-muted px-2 py-0.5 rounded">
                  {selectedTicket.ticketCode}
                </dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted-foreground">Holder</dt>
                <dd>{selectedTicket.holderName}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted-foreground">Email</dt>
                <dd>{selectedTicket.holderEmail}</dd>
              </div>
              {selectedTicket.holderPhone ? (
                <div className="flex justify-between py-2">
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd>{selectedTicket.holderPhone}</dd>
                </div>
              ) : null}
              <div className="flex justify-between py-2">
                <dt className="text-muted-foreground">Price</dt>
                <dd className="font-medium">${selectedTicket.price}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <Badge className="capitalize bg-primary/10  text-primary dark:text-white border-primary/20">
                    {selectedTicket.status}
                  </Badge>
                </dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-muted-foreground">Used</dt>
                <dd>
                  {selectedTicket.isUsed
                    ? `Yes${selectedTicket.usedAt ? ` — ${new Date(selectedTicket.usedAt).toLocaleString()}` : ''}`
                    : 'No'}
                </dd>
              </div>
              {selectedTicket.scanCount > 0 ? (
                <div className="flex justify-between py-2">
                  <dt className="text-muted-foreground">Scan Count</dt>
                  <dd>{selectedTicket.scanCount}</dd>
                </div>
              ) : null}
              <div className="flex justify-between py-2">
                <dt className="text-muted-foreground">Purchased</dt>
                <dd>{new Date(selectedTicket.purchasedAt).toLocaleString()}</dd>
              </div>
              {selectedTicket.event?.startDate ? (
                <div className="flex justify-between py-2">
                  <dt className="text-muted-foreground">Event Date</dt>
                  <dd>{new Date(selectedTicket.event.startDate).toLocaleDateString()}</dd>
                </div>
              ) : null}
              {selectedTicket.refundedAt ? (
                <div className="flex justify-between py-2">
                  <dt className="text-muted-foreground">Refunded</dt>
                  <dd>{new Date(selectedTicket.refundedAt).toLocaleString()}</dd>
                </div>
              ) : null}
            </dl>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

function OrdersTab({
  orders,
  pagination,
  loading,
  onPageChange,
}: {
  orders: AdminUserOrder[];
  pagination: Pagination | null;
  loading: boolean;
  onPageChange: (page: number) => void;
}) {
  const columns: Column<AdminUserOrder>[] = useMemo(
    () => [
      {
        key: 'orderNumber',
        header: 'Order #',
        render: o => (
          <div>
            <p className="font-medium">{o.orderNumber ?? o.id.slice(0, 8)}</p>
            {o.event ? <p className="text-xs text-muted-foreground">{o.event.title}</p> : null}
          </div>
        ),
      },
      {
        key: 'items',
        header: 'Items',
        render: o => <span className="text-sm">{o.orderItems.length} item(s)</span>,
      },
      {
        key: 'amount',
        header: 'Total',
        render: o => <span className="text-sm font-medium">${o.totalAmount}</span>,
      },
      {
        key: 'status',
        header: 'Status',
        render: o => (
          <Badge className="capitalize bg-primary/10  text-primary dark:text-white border-primary/20">
            {o.status}
          </Badge>
        ),
      },
      {
        key: 'date',
        header: 'Date',
        render: o => (
          <span className="text-sm text-muted-foreground">
            {new Date(o.createdAt).toLocaleDateString()}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <AdminDataTable
      columns={columns}
      data={orders}
      pagination={pagination}
      loading={loading}
      onPageChange={onPageChange}
      keyExtractor={o => o.id}
      emptyMessage="No orders found"
    />
  );
}

function RefundsTab({
  refunds,
  pagination,
  loading,
  onPageChange,
}: {
  refunds: AdminUserRefund[];
  pagination: Pagination | null;
  loading: boolean;
  onPageChange: (page: number) => void;
}) {
  const columns: Column<AdminUserRefund>[] = useMemo(
    () => [
      {
        key: 'order',
        header: 'Order',
        render: r => (
          <div>
            <p className="font-medium">{r.order?.id.slice(0, 8) ?? r.orderId.slice(0, 8)}</p>
            {r.event ? <p className="text-xs text-muted-foreground">{r.event.title}</p> : null}
          </div>
        ),
      },
      {
        key: 'amount',
        header: 'Amount',
        render: r => <span className="text-sm font-medium">${r.amount.toLocaleString()}</span>,
      },
      {
        key: 'type',
        header: 'Type',
        render: r => <span className="text-sm capitalize">{r.refundType}</span>,
      },
      {
        key: 'reason',
        header: 'Reason',
        render: r => <span className="text-sm truncate max-w-50 block">{r.reason ?? '—'}</span>,
      },
      {
        key: 'status',
        header: 'Status',
        render: r => (
          <Badge className="capitalize bg-primary/10  text-primary dark:text-white border-primary/20">
            {r.status}
          </Badge>
        ),
      },
      {
        key: 'requested',
        header: 'Requested',
        render: r => (
          <span className="text-sm text-muted-foreground">
            {new Date(r.createdAt).toLocaleDateString()}
          </span>
        ),
      },
      {
        key: 'processed',
        header: 'Processed',
        render: r => (
          <span className="text-sm text-muted-foreground">
            {r.processedAt ? new Date(r.processedAt).toLocaleDateString() : '—'}
          </span>
        ),
      },
    ],
    []
  );

  return (
    <AdminDataTable
      columns={columns}
      data={refunds}
      pagination={pagination}
      loading={loading}
      onPageChange={onPageChange}
      keyExtractor={r => r.id}
      emptyMessage="No refunds found"
    />
  );
}
