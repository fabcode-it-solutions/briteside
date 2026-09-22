'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { Member, CurrentUserMembership } from '@/types/group';
import { UserPlus, Users, Lock, AlertCircle } from 'lucide-react';
import InviteFriendsModal from './InviteFriendModal';

interface MembersTabProps {
  members: Member[];
  count: number;
  groupId: string;
  groupName?: string;
  currentUserMembership?: CurrentUserMembership | null;
}

function NonMemberTooltip() {
  return (
    <div className="group relative inline-flex">
      <div
        aria-disabled="true"
        role="button"
        tabIndex={-1}
        className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium
          rounded-md border border-border bg-muted/40 text-muted-foreground
          cursor-not-allowed select-none opacity-60"
      >
        <Lock className="w-3.5 h-3.5 shrink-0" />
        Invite Friends
      </div>

      {/* Tooltip bubble */}
      <div
        role="tooltip"
        className="pointer-events-none absolute bottom-full right-0 mb-2.5 z-50
          w-56 rounded-lg border border-border bg-popover px-3 py-2.5 shadow-lg
          text-xs text-popover-foreground leading-snug
          opacity-0 translate-y-1 transition-all duration-150
          group-hover:opacity-100 group-hover:translate-y-0"
      >
        {/* Arrow pointing down-right */}
        <div
          className="absolute -bottom-1.25 right-4 w-2.5 h-2.5 rotate-45
          border-b border-r border-border bg-popover"
        />

        <p className="font-semibold text-foreground mb-0.5">Members only</p>
        <p className="text-muted-foreground">Join this group first to invite your friends.</p>
      </div>
    </div>
  );
}

// ─── MembersTab ───────────────────────────────────────────────────────────────
export function MembersTab({
  members,
  count,
  groupId,
  groupName,
  currentUserMembership,
}: MembersTabProps) {
  const [inviteOpen, setInviteOpen] = useState(false);

  const isMember = currentUserMembership?.isJoined === true;
  const existingMemberIds = members.map(m => m.userName || m.userId);
  console.log(existingMemberIds, 'existingMemberIds>>>');
  return (
    <>
      {!isMember && (
        <div
          className="flex items-center justify-between gap-4 p-4 rounded-xl text-sm my-3"
          style={{
            background: 'rgba(251,191,36,0.08)',
            border: '1px solid rgba(251,191,36,0.2)',
          }}
        >
          <div className="flex items-center gap-3 ">
            <AlertCircle className="h-5 w-5 shrink-0" style={{ color: '#fbbf24' }} />
            <span className="font-medium" style={{ color: '#fcd34d' }}>
              Join this group first to invite your friends.
            </span>
          </div>
        </div>
      )}
      <div className="space-y-4">
        <div className=" flex justify-between  ">
          <h3 className="text-lg font-semibold">Members ({count})</h3>

          {/* ── Header row ── */}
          <div className="flex items-center justify-between">
            {isMember ? (
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => setInviteOpen(true)}
              >
                <UserPlus className="w-4 h-4" />
                Invite Friends
              </Button>
            ) : (
              <NonMemberTooltip />
            )}
          </div>
        </div>
        {/* ── Member grid ── */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {members.map((member, index) => (
            <Card key={index} className="text-center p-4">
              <Avatar className="mx-auto mb-3">
                <AvatarImage src={member.image ?? undefined} />
                <AvatarFallback>{member.firstName?.charAt(0).toUpperCase() ?? '?'}</AvatarFallback>
              </Avatar>
              <h4 className="font-medium">
                {member.firstName} {member.lastName}
              </h4>
              <p className="text-sm text-muted-foreground capitalize">{member.role}</p>
              <Link href={`/profile/${member.userName}`}>
                <Button variant="outline" size="sm" className="mt-2">
                  View Profile
                </Button>
              </Link>
            </Card>
          ))}

          {/* ── Empty state ── */}
          {members.length === 0 && (
            <Card className="col-span-full border-dashed">
              <div className="flex flex-col items-center justify-center py-14 text-center space-y-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                  <Users className="h-7 w-7 text-muted-foreground" />
                </div>

                <div className="space-y-1">
                  <p className="text-base font-medium">No members yet</p>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    {isMember
                      ? 'Invite friends to join and start building your community!'
                      : 'Join this group to invite friends and build the community.'}
                  </p>
                </div>

                {/* Only show CTA in empty state if user is a member */}
                {isMember && (
                  <Button
                    variant="default"
                    size="sm"
                    className="gap-2"
                    onClick={() => setInviteOpen(true)}
                  >
                    <UserPlus className="w-4 h-4" />
                    Invite First Members
                  </Button>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
      {isMember && (
        <InviteFriendsModal
          isOpen={inviteOpen}
          onClose={() => setInviteOpen(false)}
          groupId={groupId}
          groupName={groupName}
          existingMemberIds={existingMemberIds}
        />
      )}
    </>
  );
}
