'use client';
import GroupDetailTabs from '../components/GroupDetailTabs';
import {
  Bell,
  Calendar,
  ChevronRight,
  Lock,
  Settings,
  Trophy,
  Unlock,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
// Assuming the types are defined in a separate file (no change needed)
import { GroupData } from '../../../types/group';
import { apiClient } from '../../../lib/api-client';
import GroupJoinModal from './GroupModal';
import Image from 'next/image';
import { ReportMenu } from '@/components/ui/ReportMenu';

const StatusBadge: React.FC<{ icon: React.ReactNode; text: string }> = ({ icon, text }) => (
  <div className="flex items-center space-x-2 text-sm font-medium  text-primary dark:text-white bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-lg border border-white/30 transition duration-300">
    {icon}
    <span>{text}</span>
  </div>
);

// Component for Key Stats (Yellow/White Theme)
const StatCard: React.FC<{
  icon: React.ReactNode;
  value: number | string;
  label: string;
}> = ({ icon, value, label }) => (
  // Corrected to use Amber for consistency
  <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 flex flex-col items-start text-left transition duration-300 hover:shadow-2xl hover:border-amber-400">
    <div className="text-amber-600 mb-2 p-2 bg-amber-50 rounded-lg">{icon}</div>
    <div className="text-3xl font-extrabold text-gray-900 mt-1">{value}</div>
    <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">{label}</p>
  </div>
);

// Helper to format multiline description for better rendering
const formatDescription = (text: string) => {
  // Split by new line, map to paragraphs or line breaks
  const lines = text.split('\n');
  return lines.map((line, index) => {
    if (line.trim() === 'About club') {
      // Corrected to use Amber for consistency
      return (
        <h3
          key={index}
          className="text-xl font-bold text-gray-800 mt-4 mb-2 border-b-2 border-amber-400/50 pb-1"
        >
          {line.trim()}
        </h3>
      );
    }
    if (line.trim().length === 0) {
      return <br key={index} />;
    }
    return (
      <p key={index} className="text-gray-600 mb-2 leading-relaxed">
        {line.trim()}
      </p>
    );
  });
};

type Props = {
  groupId?: string;
};

const GroupDetailsPage: React.FC<Props> = ({ groupId }) => {
  const [group, setGroup] = useState<GroupData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    const fetchGroup = async () => {
      if (!groupId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await apiClient.get(`/groups/${groupId}`);
        // apiClient returns parsed JSON; the API shape is { success: true, data: { group } }
        const remoteGroup: GroupData | undefined = res?.data?.group ?? res?.group;
        if (!remoteGroup) {
          throw new Error('Invalid group response');
        }
        if (mounted) setGroup(remoteGroup as GroupData);
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : 'Failed to load group');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchGroup();
    return () => {
      mounted = false;
    };
  }, [groupId]);

  if (!groupId) {
    return <div className="p-10 text-center">No group id provided.</div>;
  }

  if (loading) {
    return <div className="p-10 text-center">Loading group...</div>;
  }

  if (error) {
    return <div className="p-10 text-center text-red-600">{error}</div>;
  }

  if (!group) return <div className="p-10 text-center">Group not found.</div>;

  const isPublic = group.isPublic;
  const approvalRequired = group.requiresApproval;
  const currentUserMembership = group.currentUserMembership;
  const canManageGroup =
    currentUserMembership &&
    (currentUserMembership.role === 'admin' || currentUserMembership.role === 'moderator');
  const formattedDate = new Date(group.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* --- 1. COVER IMAGE AND HEADER --- */}
      <div className="relative h-96 w-full shadow-md">
        {group.coverImageUrl && (
          <Image
            width={250}
            height={250}
            src={group.coverImageUrl ?? undefined}
            alt={`${group.name} Cover`}
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
          />
        )}
        {/* Gradient Overlay for Readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>

        {/* Header Content */}
        <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12">
          <h1 className="text-5xl md:text-6xl font-black  text-primary dark:text-white drop-shadow-lg leading-tight">
            {group.name}
          </h1>

          <div className="flex space-x-3 mt-4">
            <StatusBadge
              icon={isPublic ? <Unlock size={18} /> : <Lock size={18} />}
              text={isPublic ? 'Public Club' : 'Private Club'}
            />
            <StatusBadge
              icon={approvalRequired ? <UserCheck size={18} /> : <Zap size={18} />}
              text={approvalRequired ? 'Approval Required' : 'Instant Join'}
            />
          </div>
        </div>
      </div>
      <div className="container relative mx-auto px-4 py-10 md:px-8  mb-12">
        {/* Main Grid: Description & Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT COLUMN: DESCRIPTION & CREATOR */}
          <div className="lg:col-span-2 space-y-8">
            {/* Action Buttons */}
            <div className="flex items-center gap-4">
              <button
                className="px-6 py-2 bg-purple-500  text-primary dark:text-white rounded-full font-medium hover:bg-purple-600 transition flex items-center gap-2"
                onClick={() => setIsGroupModalOpen(true)}
              >
                <span>{isPublic ? 'Join Group' : 'Request to Join'}</span>
                <ChevronRight size={16} />
              </button>
              <button className="px-6 py-2 text-gray-700 rounded-full font-medium border border-gray-300 hover:bg-gray-50 transition flex items-center gap-2">
                <Bell size={16} />
                <span>Get Notifications</span>
              </button>
              {canManageGroup && (
                <button
                  onClick={() => router.push(`/groups/${groupId}/settings`)}
                  className="px-6 py-2 text-gray-700 rounded-full font-medium border border-gray-300 hover:bg-gray-50 transition flex items-center gap-2"
                >
                  <Settings size={16} />
                  <span>Settings</span>
                </button>
              )}
              <div className=" ml-auto">
                <ReportMenu type="group" postId={group.id} />
              </div>
            </div>

            {/* DESCRIPTION CARD */}
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-gray-100">
              <h2 className="text-3xl font-bold text-gray-800 mb-4 border-b pb-2">Club Overview</h2>
              <div className="text-base text-gray-600">{formatDescription(group.description)}</div>
            </div>

            {/* CREATOR CARD */}
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Club Founder</h2>
              <div className="flex items-center space-x-4">
                <img
                  src={
                    group.createdBy.image || 'https://via.placeholder.com/100/9CA3AF/FFFFFF?text=F'
                  }
                  alt={group.createdBy.name}
                  className="w-16 h-16 rounded-full object-cover ring-2 ring-amber-500 shadow-md"
                />
                <div>
                  <p className="text-lg font-semibold text-gray-900">{group.createdBy.name}</p>
                  <p className="text-sm text-amber-600">@{group.createdBy.username}</p>
                </div>
                <a
                  href={`/user/${group.createdBy.id}`}
                  className="ml-auto px-4 py-2 text-sm bg-gray-200 text-gray-700 font-medium rounded-full hover:bg-gray-300 transition duration-200 transform hover:scale-[1.03]"
                >
                  View Profile
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: STATS */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800 lg:mt-6">Key Statistics</h2>
            <StatCard icon={<Users size={24} />} value={group.memberCount} label="Total Members" />
            <StatCard icon={<Trophy size={24} />} value={group.maxMembers} label="Member Cap" />
            <StatCard icon={<Calendar size={24} />} value={formattedDate} label="Founded On" />
          </div>
        </div>
      </div>
      {/* Group Detail Tabs */}
      <div className="container mx-auto px-4 py-6 md:px-8">
        <GroupDetailTabs groupId={groupId} />
      </div>
      {isGroupModalOpen && (
        <GroupJoinModal
          isOpen={isGroupModalOpen}
          onClose={() => setIsGroupModalOpen(false)}
          groupId={groupId}
          groupSlug={group.slug}
          groupName={group.name}
          isPaid={Boolean(group.isPaid || group.subscriptionPrice)}
        />
      )}
    </div>
  );
};

// Add import at the top of the file

export default GroupDetailsPage;
