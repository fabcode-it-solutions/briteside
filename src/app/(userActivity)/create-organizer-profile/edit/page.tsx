'use client';

import React from 'react';

import { useOrganizer } from '@/hooks/useOrganizer';
import { Loader2 } from 'lucide-react';
import EditOrganizerProfile from '@/components/events/tabs/EditOrganizerProfile';

const Page = () => {
  const { organizer, loading } = useOrganizer();

  if (loading) {
    return (
      <div className="flex h-[80vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // If there's no organizer profile yet, you might want to redirect
  // or show a message, but EditOrganizerProfile usually handles the
  // "Create vs Update" logic via form defaults.
  return (
    <div className="min-h-screen bg-background">
      <EditOrganizerProfile />
    </div>
  );
};

export default Page;
