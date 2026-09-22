import { motion } from 'framer-motion';
import { memo, useState } from 'react';
import GroupJoinModal from '../groupDetailsComponents/GroupModal';
import Link from 'next/link';
import { Group } from '@/types/group';
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/stores/userStore';
import { ReportMenu } from '@/components/ui/ReportMenu';

interface GroupCardProps {
  group: Group;
}

export const GroupCardMemo = memo(function GroupCard({ group }: GroupCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const router = useRouter();
  const user = useUserStore(state => state.user);
  const handleButtonClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // If user is not authenticated - redirect to login
    if (!user) {
      router.push('/login');
      return;
    }

    // If user is already joined, don't open modal
    if (group.userMembership?.isJoined && group.userMembership?.status === 'joined') {
      return;
    }

    // If pending, don't open modal
    if (group.userMembership?.status === 'pending') {
      return;
    }

    // User is authenticated but not joined - open the join modal
    setModalOpen(true);
  };

  const getButtonContent = () => {
    // User not authenticated
    if (!user) {
      return {
        text: 'Join',
        className:
          'px-3 py-1 bg-gray-600  text-primary dark:text-white text-sm rounded-full hover:scale-105 transition-all',
      };
    }

    // User has pending request
    if (group.userMembership?.status === 'pending') {
      return {
        text: 'Pending',
        className:
          'px-3 py-1 bg-yellow-500  text-primary dark:text-white text-sm rounded-full cursor-not-allowed',
      };
    }

    // User is already joined
    if (group.userMembership?.isJoined && group.userMembership?.status === 'joined') {
      return {
        text: 'Joined',
        className:
          'px-3 py-1 bg-green-600  text-primary dark:text-white text-sm rounded-full cursor-default',
      };
    }

    // User can join
    return {
      text: 'Join',
      className:
        'px-3 py-1 bg-emerald-500  text-primary dark:text-white text-sm rounded-full hover:scale-105 transition-all',
    };
  };

  const buttonConfig = getButtonContent();

  return (
    <>
      <Link href={`/groups/${group.id}`} passHref>
        <motion.div
          whileHover={{ y: -3 }}
          transition={{ duration: 0.2 }}
          className="p-2 shadow-sm hover:shadow-md transition-all duration-300 rounded-2xl border border-gray-100 bg-gray-50 cursor-pointer"
        >
          <motion.img
            src={group.coverImageUrl || '/placeholder.png'}
            alt={group.name}
            className="w-full h-40 object-cover rounded-xl mb-4"
            whileHover={{ scale: 1.02 }}
          />
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{group.name}</h3>
          <p className="text-sm text-gray-500 mb-3 line-clamp-2">
            {group.description || 'No description provided.'}
          </p>
          <div className="flex justify-between items-center">
            <span className="text-xs text-indigo-600 font-medium uppercase">
              {group.category?.name || 'General'}
            </span>
            <button onClick={handleButtonClick} className={buttonConfig.className}>
              {buttonConfig.text}
            </button>
            <ReportMenu type="group" groupId={group.id} />
          </div>
        </motion.div>
      </Link>

      {/* Controlled Modal */}
      <GroupJoinModal
        groupId={group.id}
        groupSlug={group.slug}
        groupName={group.name}
        isPaid={Boolean(group.isPaid || group.subscriptionPrice)}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
});
