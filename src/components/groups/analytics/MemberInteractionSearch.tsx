'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { MemberSelector } from './MemberSelector';
import { MemberInteractionCard } from './MemberInteractionCard';
import { useGroupMembers } from '@/hooks/useGroups';
import { useGroupUserInteraction } from '@/hooks/useGroupAnalytics';
import { Member } from '@/types/group';

interface MemberInteractionSearchProps {
  groupId: string;
}

export function MemberInteractionSearch({ groupId }: MemberInteractionSearchProps) {
  const { members, loading: membersLoading } = useGroupMembers(groupId);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Fetch user interaction when a member is selected
  const {
    data: interactionData,
    loading: interactionLoading,
    error: interactionError,
    refetch,
  } = useGroupUserInteraction(groupId, selectedUserId);

  // Fetch interaction data when selected user changes
  useEffect(() => {
    if (selectedUserId) {
      refetch();
    }
  }, [selectedUserId, refetch]);

  // Get selected member's name for display
  const selectedMember: Member | undefined = members?.find(m => m.userId === selectedUserId);

  const memberName = selectedMember
    ? `${selectedMember.firstName} ${selectedMember.lastName}`
    : undefined;

  const handleSelectMember = useCallback((userId: string | null) => {
    setSelectedUserId(userId);
  }, []);

  // Convert error string to Error object for MemberInteractionCard
  const errorObject = interactionError ? new Error(interactionError) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <MemberSelector
        members={members || []}
        loading={membersLoading}
        selectedMemberId={selectedUserId}
        onSelectMember={handleSelectMember}
      />
      <MemberInteractionCard
        data={selectedUserId ? interactionData : null}
        loading={interactionLoading && !!selectedUserId}
        error={errorObject}
        memberName={memberName}
      />
    </div>
  );
}
