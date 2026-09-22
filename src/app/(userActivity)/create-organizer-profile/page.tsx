// app/organizer/onboarding/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { useUserStore } from '@/stores/userStore';
// import OrganizerOnboardingSection from '@/components/events/OrganizerOnboardingSection';
import OrganizerOnboardingSection from '@/components/events/tabs/OrganizerOnboardingSectionUpdated';

export default function OrganizerOnboardingPage() {
  const router = useRouter();
  const isOrganizer = useUserStore(s => s.isOrganizer());
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  if (isOrganizer) {
    router.push('/events/create');
    return null;
  }

  const handleOnboardingComplete = () => {
    setOnboardingComplete(true);
    router.push('/events/create');
  };

  return (
    // <div className="container mx-auto py-8">
    //   <div className="max-w-4xl mx-auto">
    //     <h1 className="text-3xl font-bold mb-2">Become an Organizer</h1>
    //     <p className="text-muted-foreground mb-8">
    //       Complete your organizer profile to start creating events
    //     </p>

    //     <OrganizerOnboardingSection onSuccess={handleOnboardingComplete} />

    //   </div>
    // </div>
    <div>
      <OrganizerOnboardingSection onSuccess={handleOnboardingComplete} />
    </div>
  );
}
