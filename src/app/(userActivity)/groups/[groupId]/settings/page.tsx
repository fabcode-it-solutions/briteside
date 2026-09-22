/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { GroupData } from '@/types/group';
import ConfirmationModal from '@/components/common/ConfirmationModal';
import { JoinRequestsSection } from '@/components/groups/groupDetailsComponents/JoinRequests';

import {
  Wallet,
  ExternalLink,
  Plus,
  Crown,
  Shield,
  ArrowLeft,
  BarChart3,
  HelpCircle,
  ChevronRight,
} from 'lucide-react';
import GroupInfoForm from '@/components/groups/settings/GroupInfoForm';
import { ReportedDiscussions } from '@/components/groups/settings/ReportedDiscussions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/contexts/ToastContext';
import GroupInfoCard from '@/components/groups/groupDetailsComponents/GroupInfoCard';
import GroupMembers from '@/components/groups/settings/GroupMembers';
import { useGroupBySlug } from '@/hooks/useGroups';
import dynamic from 'next/dynamic';

const GroupMembersSubscriptions = dynamic(
  () =>
    import('@/components/groups/subscription/GroupMembersSubscriptions').then(m => ({
      default: m.GroupMembersSubscriptions,
    })),
  { ssr: false }
);

type Role = 'admin' | 'moderator' | 'member';

const ROLE_PERMISSIONS = {
  admin: {
    canEditGroupInfo: true,
    canManageMembers: true,
    canHandleJoinRequests: true,
    canLeaveGroup: true,
    canDeleteGroup: true,
  },
  moderator: {
    canEditGroupInfo: false,
    canManageMembers: true,
    canHandleJoinRequests: true,
    canLeaveGroup: true,
    canDeleteGroup: false,
  },
  member: {
    canEditGroupInfo: false,
    canManageMembers: false,
    canHandleJoinRequests: false,
    canLeaveGroup: true,
    canDeleteGroup: false,
  },
} as const;

type ConfirmConfig = {
  title: string;
  message: string;
  confirmText: string;
};

export default function GroupSettingsPage() {
  // ✅ slug ONLY from URL
  const params = useParams();
  const groupSlug = params.groupId as string;
  const { group, groupId, loading } = useGroupBySlug(groupSlug);
  const [membershipReady, setMembershipReady] = useState(false);

  const router = useRouter();
  const toast = useToast();

  const [role, setRole] = useState<Role | null>(null);
  const [isPaid, setIsPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [confirmAction, setConfirmAction] = useState<(() => Promise<void>) | null>(null);
  const [confirmConfig, setConfirmConfig] = useState<ConfirmConfig>({
    title: 'Confirm Action',
    message: 'Are you sure?',
    confirmText: 'Confirm',
  });
  function GroupSettingsSkeleton() {
    return (
      <div className="max-w-4xl mx-auto sm:p-6 space-y-6">
        <div className="sm:flex space-y-3 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-20 bg-muted rounded animate-pulse" />
            <div className="h-8 w-40 md:w-56 bg-muted rounded animate-pulse" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-7 w-24 bg-muted rounded-full animate-pulse" />
            <div className="h-7 w-20 bg-muted rounded-full animate-pulse" />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card">
          <div className="p-4 border-b border-border">
            <div className="h-5 w-28 bg-muted rounded animate-pulse" />
          </div>
          <div className="p-4 space-y-3">
            <div className="h-40 w-full bg-muted rounded animate-pulse" />
            <div className="h-4 w-3/4 bg-muted rounded animate-pulse" />
            <div className="h-4 w-2/3 bg-muted rounded animate-pulse" />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card">
          <div className="p-4 border-b border-border">
            <div className="h-5 w-32 bg-muted rounded animate-pulse" />
          </div>
          <div className="p-2">
            {[1, 2, 3, 4].map(i => (
              <div
                key={i}
                className="flex items-center justify-between p-3 border-b last:border-0 border-border"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-4 w-32 bg-muted rounded animate-pulse" />
                    <div className="h-3 w-20 bg-muted rounded animate-pulse" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-6 w-16 bg-muted rounded-full animate-pulse" />
                  <div className="h-6 w-20 bg-muted rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card">
          <div className="p-4 border-b border-border">
            <div className="h-5 w-40 bg-muted rounded animate-pulse" />
          </div>
          <div className="p-2">
            {[1, 2].map(i => (
              <div
                key={i}
                className="flex items-center justify-between p-3 border-b last:border-0 border-border"
              >
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded bg-muted animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-4 w-40 bg-muted rounded animate-pulse" />
                    <div className="h-3 w-24 bg-muted rounded animate-pulse" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-7 w-24 bg-muted rounded animate-pulse" />
                  <div className="h-7 w-24 bg-muted rounded animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex flex-wrap gap-3">
            <div className="h-9 w-28 bg-muted rounded animate-pulse" />
            <div className="h-9 w-28 bg-muted rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }
  useEffect(() => {
    if (!group) return;
    const timer = setTimeout(() => {
      setMembershipReady(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [group]);

  useEffect(() => {
    if (!group || !membershipReady) return;

    const membership = group.currentUserMembership;

    if (!membership || !membership.isJoined) {
      setError('Access denied');
      return;
    }

    if (membership.role !== 'admin' && membership.role !== 'moderator') {
      router.replace(`/groups/${groupSlug}`);
      return;
    }

    setRole(membership.role);
    setIsPaid(group.isPaid ?? false);
  }, [group, membershipReady, groupSlug, router]);

  const triggerConfirm = (action: () => Promise<void>, config: ConfirmConfig) => {
    setConfirmConfig(config);
    setConfirmAction(() => action);
  };
  const [actionError, setActionError] = useState<string | null>(null);
  const handleLeaveGroup = async () => {
    try {
      await apiClient.delete(`/groups/leave/${groupId}`);
      toast.success('You have left the group.');
      router.push('/groups');
    } catch (error: any) {
      const message =
        error?.response?.data?.error?.message ||
        error?.response?.data?.message ||
        error?.message ||
        'Failed to leave the group.';
      setActionError(message);
    }
  };

  const handleDeleteGroup = async () => {
    await apiClient.delete(`/groups/${groupId}`);
    toast.success('Group deleted successfully.');
    router.push('/groups');
  };

  if (loading || !group || !membershipReady || (!error && !role)) {
    return <GroupSettingsSkeleton />;
  }

  if (error || !role) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <div className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-xl">
          {error || 'Access denied'}
        </div>
      </div>
    );
  }

  const permissions = ROLE_PERMISSIONS[role];

  return (
    <div className="max-w-4xl mx-auto sm:p-6 space-y-6 mb-14 sm:mb-0">
      {/* Header */}
      <div className="sm:flex space-y-3 items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => router.push(`/groups/${groupSlug}`)}>
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <h1 className="text-3xl font-bold">Settings</h1>
        </div>

        <div className="flex  items-center gap-2">
          {role === 'admin' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(`/groups/${groupSlug}/analytics`)}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Button>
          )}
          {isPaid && (
            <Badge className="bg-amber-500/10 text-amber-500">
              <Crown className="h-3 w-3 mr-1" />
              Paid Group
            </Badge>
          )}
          <Badge variant="outline" className="capitalize">
            <Shield className="h-3 w-3 mr-1" />
            {role}
          </Badge>
        </div>
      </div>

      {/* Group info */}
      <GroupInfoCard groupId={groupId!} />

      <GroupMembers groupId={groupId!} role={role} />

      {/* Subscription management — admin only, paid groups */}
      {isPaid && role === 'admin' && <GroupMembersSubscriptions groupId={groupId!} />}

      {/* Join requests */}
      {permissions.canHandleJoinRequests && <JoinRequestsSection groupId={groupId!} />}

      {/* Membership questions — admin only, private or paid groups */}
      {role === 'admin' && (
        <Card
          className="cursor-pointer hover:border-primary/50 transition-colors"
          onClick={() => router.push(`/groups/${groupSlug}/settings/questions`)}
        >
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <HelpCircle className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Membership Questions</p>
                <p className="text-xs text-muted-foreground">
                  Ask questions before users join or subscribe
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </CardContent>
        </Card>
      )}

      {/* Reported discussions — admin and moderator only */}
      {permissions.canHandleJoinRequests && <ReportedDiscussions groupId={groupId!} />}

      {/* Danger zone */}
      <Card className="border-destructive/30">
        <CardContent className="space-y-4">
          {actionError && (
            <div className="rounded-lg mt-6 border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {' '}
              {actionError}{' '}
            </div>
          )}
          <div className="flex gap-3 pt-6">
            {permissions.canLeaveGroup && (
              <Button
                variant="outline"
                className="border-destructive text-destructive"
                onClick={() =>
                  triggerConfirm(handleLeaveGroup, {
                    title: 'Leave Group',
                    message: 'Are you sure you want to leave this group?',
                    confirmText: 'Leave',
                  })
                }
              >
                Leave Group
              </Button>
            )}

            {permissions.canDeleteGroup && (
              <Button
                variant="destructive"
                onClick={() =>
                  triggerConfirm(handleDeleteGroup, {
                    title: 'Delete Group',
                    message: 'This action cannot be undone.',
                    confirmText: 'Delete',
                  })
                }
              >
                Delete Group
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={async () => {
          if (confirmAction) await confirmAction();
          setConfirmAction(null);
        }}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmButtonText={confirmConfig.confirmText}
        cancelButtonText="Cancel"
        variant={confirmConfig.title.includes('Delete') ? 'danger' : 'warning'}
      />
    </div>
  );
}
