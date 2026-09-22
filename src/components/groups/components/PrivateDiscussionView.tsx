'use client';

import { Loader2 } from 'lucide-react';
import { useParams } from 'next/navigation';
import ConfirmationModal from '@/components/common/ConfirmationModal';
import { useState } from 'react';
import { useUserStore } from '@/stores/userStore';
import { useGroupDiscussions } from '@/hooks/useGroups';
import { DiscussionItem } from './DiscussionItem';

export default function PrivateDiscussionView() {
  const params = useParams();
  const groupId = typeof params?.groupId === 'string' ? params.groupId : null;

  const userId = useUserStore(s => s.user?.id);

  const { discussions, loading, likingId, currentUserId, toggleLike, deleteDiscussion } =
    useGroupDiscussions(groupId);

  const [modalOpen, setModalOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<() => void>();

  return (
    <div className="space-y-4">
      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
        </div>
      ) : discussions.length === 0 ? (
        <p className="text-center text-gray-500">No discussions yet.</p>
      ) : (
        discussions.map(d => (
          <DiscussionItem
            key={d.id}
            discussion={d}
            liking={likingId === d.id}
            isOwner={userId === d.user.id}
            currentUserId={currentUserId ?? undefined}
            onLike={() => toggleLike(d.id)}
            onDelete={() => {
              setPendingDelete(() => () => deleteDiscussion(d.id));
              setModalOpen(true);
            }}
          />
        ))
      )}

      <ConfirmationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={() => {
          pendingDelete?.();
          setModalOpen(false);
        }}
        title="Confirm Delete"
        message="Are you sure you want to delete this discussion? This will also remove all replies."
        confirmButtonText="Delete Discussion"
        cancelButtonText="Cancel"
        blurBackground
      />
    </div>
  );
}
