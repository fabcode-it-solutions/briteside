'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useOrganizerProfile } from '@/hooks/useOrganizerProfile';
import { useUserStore } from '@/stores/userStore';
import OrganizerProfileHeader from '@/components/organizer/profile/OrganizerProfileHeader';
import OrganizerProfileTabs from '@/components/organizer/profile/OrganizerProfileTabs';
import OrganizerAbout from '@/components/organizer/profile/OrganizerAbout';
import OrganizerReviews from '@/components/organizer/profile/OrganizerReviews';
import OrganizerMembers from '@/components/organizer/profile/OrganizerMembers';
import OrganizerEvents from '@/components/organizer/profile/OrganizerEvents';
import { Button } from '@/components/ui/Button';
import { UserCheck } from 'lucide-react';

type TabType = 'about' | 'reviews' | 'members';

const OrganizerProfilePage: React.FC = () => {
  const params = useParams();
  const organizerId = params.organizerId as string;
  const [activeTab, setActiveTab] = useState<TabType>('about');
  const { user } = useUserStore();
  const { data, loading, error } = useOrganizerProfile(organizerId);
  const { organizer: currentUserOrganizer } = useUserStore();
  const isOwner = currentUserOrganizer?.id === organizerId;

  const router = useRouter();

  if (loading) {
    return (
      <div className="min-h-screen py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="animate-pulse space-y-6">
            <div className="h-64 bg-muted rounded-lg" />
            <div className="h-16 bg-muted rounded-lg" />
            <div className="h-96 bg-muted rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center py-8 px-4">
        <div className="max-w-md w-full text-center">
          {/* Title */}
          <h1 className="text-2xl font-semibold mb-2">No Organizer Profile Yet</h1>

          {/* Description */}
          <p className="text-muted-foreground mb-6">
            Looks like you haven’t created your organizer profile yet. Set it up to start hosting
            events and managing your audience.
          </p>

          {/* CTA */}
          <Button
            onClick={() => router.push('/create-organizer-profile')}
            className="flex items-center gap-2 mx-auto"
          >
            <UserCheck className="h-4 w-4" />
            Create Organizer Profile
          </Button>

          {/* Secondary Help */}
          <p className="text-xs text-muted-foreground mt-4">Takes less than a minute 🚀</p>
        </div>
      </div>
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'about':
        return (
          <div className="space-y-6">
            <OrganizerAbout organizer={data.organizer} />
            <OrganizerEvents organizerId={organizerId} />
          </div>
        );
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
        <OrganizerProfileHeader
          organizer={data.organizer}
          stats={data.stats}
          currentUserId={user?.id}
        />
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
