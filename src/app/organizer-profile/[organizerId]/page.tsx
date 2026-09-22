'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { useOrganizerProfile } from '@/hooks/useOrganizerProfile';
import { useUserStore } from '@/stores/userStore';
import OrganizerProfileHeader from '@/components/organizer/profile/OrganizerProfileHeader';
import OrganizerProfileTabs from '@/components/organizer/profile/OrganizerProfileTabs';
import OrganizerAbout from '@/components/organizer/profile/OrganizerAbout';
import OrganizerReviews from '@/components/organizer/profile/OrganizerReviews';
import OrganizerMembers from '@/components/organizer/profile/OrganizerMembers';

type TabType = 'about' | 'reviews' | 'members';

const OrganizerProfilePage: React.FC = () => {
  const params = useParams();
  const organizerId = params.organizerId as string;
  const [activeTab, setActiveTab] = useState<TabType>('about');

  const { data, loading, error } = useOrganizerProfile(organizerId);
  const { organizer: currentUserOrganizer } = useUserStore();
  const isOwner = currentUserOrganizer?.id === organizerId;

  if (loading) {
    return (
      <div className="min-h-screen py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="animate-pulse space-y-6">
            <div className="h-64 bg-gray-200 rounded-lg" />
            <div className="h-16 bg-gray-200 rounded-lg" />
            <div className="h-96 bg-gray-200 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="rounded-lg shadow-sm border border-input p-8 text-center">
            <h1 className="text-2xl font-bold mb-2">Organizer Not Found</h1>
            <p className="text-muted-foreground">
              {error || "The organizer profile you're looking for doesn't exist."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'about':
        return <OrganizerAbout organizer={data.organizer} />;
      case 'reviews':
        return <OrganizerReviews organizerId={organizerId} />;
      case 'members':
        return isOwner ? (
          <OrganizerMembers organizerId={organizerId} />
        ) : (
          <div className="rounded-lg shadow-sm border border-input p-8 text-center">
            <p className="text-muted-foreground">
              You don&apos;t have permission to view this section.
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        <OrganizerProfileHeader organizer={data.organizer} stats={data.stats} />
        <OrganizerProfileTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          showMembersTab={isOwner}
        />
        {renderTabContent()}
      </div>
    </div>
  );
};

export default OrganizerProfilePage;
