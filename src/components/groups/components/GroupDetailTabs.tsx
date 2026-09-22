/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { Button } from '@/components/ui/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useGroupBySlug, useGroupDiscussions, useGroupMembers } from '@/hooks/useGroups';
import { useImageUpload } from '@/hooks/useImageUpload';
import { ArrowLeft, Calendar, MessageSquare, Users } from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import React, { useState } from 'react';

import { GroupHeader } from './GroupHeader';
import { EventsTab } from './EventsTab';
import { MembersTab } from './MembersTab';
import { DiscussionComposer } from './DiscussionComposer';
import { DiscussionList } from './DiscussionList';
import { useGroupPermissions } from '@/hooks/useGroupJoinLogic';
import { DeleteConfirmationDialog } from '@/components/social/chat/ConfirmationPopup';

const SubscriptionGate = dynamic(
  () => import('../subscription/SubscriptionGate').then(m => ({ default: m.SubscriptionGate })),
  { ssr: false }
);

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function GroupDetailsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse  max-w-4xl mx-auto space-y-6">
      <div className="rounded-xl overflow-hidden">
        <div className="aspect-[3/1] bg-muted" />
        <div className="p-6 space-y-4 bg-card border border-border rounded-b-xl">
          <div className="h-5 w-1/3 bg-muted rounded" />
          <div className="h-4 w-full bg-muted rounded" />
          <div className="h-4 w-2/3 bg-muted rounded" />
          <div className="flex items-center gap-3 mt-4">
            <div className="h-10 w-10 rounded-full bg-muted shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-4 w-32 bg-muted rounded" />
              <div className="h-3 w-20 bg-muted rounded" />
            </div>
            <div className="h-9 w-28 bg-muted rounded-lg" />
          </div>
        </div>
      </div>
      <div className="rounded-lg bg-muted h-10 w-full" />
      {[1, 2, 3].map(i => (
        <div key={i} className="rounded-xl border border-border bg-card p-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-muted" />
            <div className="space-y-2 flex-1">
              <div className="h-4 w-1/4 bg-muted rounded" />
              <div className="h-3 w-1/6 bg-muted rounded" />
            </div>
          </div>
          <div className="h-4 w-full bg-muted rounded" />
          <div className="h-4 w-3/4 bg-muted rounded" />
          <div className="aspect-video w-full bg-muted rounded-lg" />
        </div>
      ))}
    </div>
  );
}

// ─── Error state ──────────────────────────────────────────────────────────────
function GroupError({ message, groupId }: { message: string; groupId: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center   max-w-4xl mx-auto space-y-6">
      <div className="p-5 rounded-full bg-destructive/10">
        <Users className="h-10 w-10 text-destructive" />
      </div>
      <div>
        <h2 className="text-xl font-semibold mb-1">Something went wrong</h2>
        <p className="text-muted-foreground text-sm max-w-sm">{message}</p>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
        <Link href="/groups">
          <Button variant="ghost">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Groups
          </Button>
        </Link>
      </div>
    </div>
  );
}

// ─── Not found state ──────────────────────────────────────────────────────────
function GroupNotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center   max-w-4xl mx-auto space-y-6">
      <div className="p-5 rounded-full bg-muted">
        <Users className="h-10 w-10 text-muted-foreground" />
      </div>
      <div>
        <h2 className="text-xl font-semibold mb-1">Group not found</h2>
        <p className="text-muted-foreground text-sm max-w-sm">
          This group may have been deleted or you don&rsquo;t have permission to view it.
        </p>
      </div>
      <Link href="/groups">
        <Button variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Groups
        </Button>
      </Link>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
const GroupDetails = ({ groupId: groupSlug }: { groupId: string }) => {
  const { group, groupId, loading, error, refetch } = useGroupBySlug(groupSlug);

  const { members } = useGroupMembers(groupId ?? '');
  const { isJoined } = useGroupPermissions(group);
  console.log(isJoined, 'isjoined');
  const {
    discussions,
    likingId,
    currentUserId,
    toggleLike,
    deleteDiscussion,
    createDiscussion,
    pagination,
    goToPage,
    refetch: refetchDiscussions,
    updateReplyCount,
    updateDiscussion,
  } = useGroupDiscussions(groupId ?? null);

  const { uploadFile, uploading: imageUploading } = useImageUpload();

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    discussionId?: string;
  }>({ isOpen: false });

  const handleDeleteConfirm = async () => {
    if (deleteModal.discussionId) {
      try {
        await deleteDiscussion(deleteModal.discussionId);
        setDeleteModal({ isOpen: false });
      } catch (err) {
        console.error('Delete error', err);
      }
    }
  };
  const currentUserRole = group?.currentUserMembership?.role ?? null;
  console.log(currentUserRole, 'currentUserRole');
  // ── 1. Loading ──────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <Link href="/groups">
          <Button variant="outline" size="sm" className="mb-2">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Groups
          </Button>
        </Link>
        <GroupDetailsSkeleton />
      </div>
    );
  }

  // ── 2. Error ────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="space-y-6">
        <Link href="/groups">
          <Button variant="outline" size="sm" className="mb-2">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Groups
          </Button>
        </Link>
        <GroupError
          message={
            typeof error === 'string'
              ? error
              : ((error as any)?.message ?? 'Failed to load group. Please try again.')
          }
          groupId={groupSlug}
        />
      </div>
    );
  }

  // ── 3. Not found ────────────────────────────────────────────────────────────
  if (!group) {
    return (
      <div className="space-y-6">
        <Link href="/groups">
          <Button variant="outline" size="sm" className="mb-2">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Groups
          </Button>
        </Link>
        <GroupNotFound />
      </div>
    );
  }
  return (
    <div className=" max-w-4xl mx-auto space-y-6">
      <Link href="/groups">
        <Button variant="outline" size="sm" className="mb-2">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Groups
        </Button>
      </Link>

      <GroupHeader group={group} refetch={refetch} />

      <Tabs defaultValue="discussions" className="w-full" id="group-tabs">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="discussions">
            <MessageSquare className="h-4 w-4 mr-2" /> Discussions
          </TabsTrigger>
          <TabsTrigger value="events">
            <Calendar className="h-4 w-4 mr-2" /> Events
          </TabsTrigger>
          <TabsTrigger value="members">
            <Users className="h-4 w-4 mr-2" /> Members
          </TabsTrigger>
        </TabsList>
        <TabsContent value="discussions" className="space-y-4">
          {group.isPaid && !group.isPublic ? (
            <SubscriptionGate groupId={groupId!} isJoined={isJoined}>
              <DiscussionComposer
                groupId={groupId!}
                createDiscussion={createDiscussion}
                uploadFile={uploadFile}
                imageUploading={imageUploading}
              />
              <DiscussionList
                discussions={discussions}
                currentUserId={currentUserId}
                toggleLike={toggleLike}
                likingId={likingId}
                onDeleteRequest={(id: string) => setDeleteModal({ isOpen: true, discussionId: id })}
                pagination={pagination}
                onPageChange={goToPage}
                onReplyCountChange={(discussionId, delta) => updateReplyCount(discussionId, delta)}
                currentUserRole={currentUserRole}
                onUpdateRequest={updateDiscussion}
              />
            </SubscriptionGate>
          ) : isJoined ? (
            <>
              <DiscussionComposer
                groupId={groupId!}
                createDiscussion={createDiscussion}
                uploadFile={uploadFile}
                imageUploading={imageUploading}
              />
              <DiscussionList
                discussions={discussions}
                currentUserId={currentUserId}
                toggleLike={toggleLike}
                likingId={likingId}
                onDeleteRequest={(id: string) => setDeleteModal({ isOpen: true, discussionId: id })}
                pagination={pagination}
                onPageChange={goToPage}
                onReplyCountChange={(discussionId, delta) => updateReplyCount(discussionId, delta)}
                currentUserRole={currentUserRole}
                onUpdateRequest={updateDiscussion}
              />
            </>
          ) : (
            <div
              className="flex flex-col items-center justify-center py-16 rounded-2xl gap-4"
              style={{
                background: 'rgba(34,197,94,0.04)',
                border: '1px solid rgba(34,197,94,0.15)',
              }}
            >
              <span className="text-4xl">🔒</span>
              <div className="text-center space-y-1">
                <p className="text-sm font-medium text-[#FCD34D]">
                  Join this group to view discussions
                </p>
                <p className="text-xs" style={{ color: '#64748b' }}>
                  Members can view and participate in group discussions.
                </p>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="events">
          <EventsTab events={group.upcomingEvents} />
        </TabsContent>

        <TabsContent value="members">
          <MembersTab
            members={members}
            count={members?.length}
            groupId={groupId!}
            groupName={group.name}
            currentUserMembership={group.currentUserMembership}
          />
        </TabsContent>
      </Tabs>

      <DeleteConfirmationDialog
        open={deleteModal.isOpen}
        onOpenChange={open => !open && setDeleteModal({ isOpen: false })}
        onConfirm={handleDeleteConfirm}
        title="Delete Discussion?"
        description="This action cannot be undone. The discussion and all its replies will be permanently removed."
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
};

export default GroupDetails;
