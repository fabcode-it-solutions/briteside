/* eslint-disable react-hooks/exhaustive-deps */
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { GroupData } from '@/types/group';
import { useUserStore } from '@/stores/userStore';

export type GroupRole = 'admin' | 'moderator' | 'member';

export const useGroupJoinLogic = (group: GroupData, onSuccess?: () => void) => {
  const [modalOpen, setModalOpen] = useState(false);
  const router = useRouter();
  const user = useUserStore(state => state.user);

  const membership = group.currentUserMembership ?? group.userMembership ?? null;

  const isActuallyJoined = membership?.status === 'joined';
  const isPending = membership?.status === 'pending';

  // Support both GroupData (isPaid) and the lighter Group type cast (subscriptionPrice)
  const isPaid = !!group.isPaid || !!group.subscriptionPrice;

  const handleJoinClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      router.push('/login');
      return;
    }

    if (isActuallyJoined || isPending) {
      return;
    }

    // Always open modal — for paid groups the modal collects questions before checkout
    setModalOpen(true);
  };

  const handleJoinSuccess = () => {
    setModalOpen(false);
    onSuccess?.();
  };

  const getJoinButtonState = () => {
    if (!user) {
      return { label: isPaid ? 'Subscribe' : 'Join Group', disabled: false };
    }

    if (isPending) {
      return { label: 'Pending', disabled: true };
    }

    if (isActuallyJoined) {
      return { label: 'Joined', disabled: true };
    }

    return { label: isPaid ? 'Subscribe' : 'Join Group', disabled: false };
  };

  return {
    modalOpen,
    closeModal: () => setModalOpen(false),
    handleJoinClick,
    handleJoinSuccess,
    joinButtonState: getJoinButtonState(),
    isPaid,
  };
};

export const useGroupPermissions = (group: GroupData | null) => {
  return useMemo(() => {
    // ✅ Normalize both field names inside memo
    const membership = group?.currentUserMembership ?? group?.userMembership ?? null;

    const role: GroupRole | null = membership?.role ?? null;
    const isJoined = membership?.status === 'joined';

    return {
      isJoined,
      role,
      membership,
      isAdmin: role === 'admin',
      isModerator: role === 'moderator',
      canManageGroup: role === 'admin' || role === 'moderator',
    };
  }, [
    group?.currentUserMembership?.role,
    group?.currentUserMembership?.status,
    group?.userMembership?.role,
    group?.userMembership?.status,
  ]);
};
