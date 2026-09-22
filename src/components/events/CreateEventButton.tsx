'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useUserStore } from '@/stores/userStore';
import { Plus, Building2 } from 'lucide-react';
import OrganizerOnboardingModal from './OrganizerOnboardingModal';

const CreateEventButton = React.memo(() => {
  const router = useRouter();
  const { user } = useAuth();
  const { organizer, loading } = useUserStore();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const isOrganizer = !!organizer;

  const handleCreateEvent = useCallback(() => {
    if (!user) {
      router.push('/login?callbackUrl=/events/create');
      return;
    }

    if (isOrganizer) {
      router.push('/events/create');
    } else {
      setShowOnboarding(true);
    }
  }, [user, isOrganizer, router]);

  const handleOrganizerCreated = useCallback(() => {
    setShowOnboarding(false);
    router.push('/events/create');
  }, [router]);

  if (loading) {
    return (
      <div className="inline-flex items-center px-4 py-2 bg-gray-200 rounded-[50px] animate-pulse">
        <div className="w-4 h-4 bg-gray-300 rounded mr-2" />
        <div className="w-16 sm:w-24 h-4 bg-gray-300 rounded" />
      </div>
    );
  }

  return (
    <>
      <button
        onClick={handleCreateEvent}
        className="inline-flex items-center px-4 py-2 bg-primary hover:bg-primary/90 text- text-primary dark:text-white font-semibold rounded-[50px] transition-colors duration-200 text-[16px] leading-normal"
      >
        {isOrganizer ? (
          <>
            <Plus className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Create Event</span>
            <span className="sm:hidden">Create</span>
          </>
        ) : (
          <>
            <Building2 className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Become Organizer</span>
            <span className="sm:hidden">Organizer</span>
          </>
        )}
      </button>

      <OrganizerOnboardingModal
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        onSuccess={handleOrganizerCreated}
      />
    </>
  );
});

CreateEventButton.displayName = 'CreateEventButton';

export default CreateEventButton;
