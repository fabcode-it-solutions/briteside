'use client';

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useUserStore } from '@/stores/userStore';
import { redirect } from 'next/navigation';
import OrganizerPortal from '@/components/organizer/OrganizerPortal';

const OrganizerPage: React.FC = () => {
  const { user, loading } = useAuth();
  const { getOrganizerId } = useUserStore();

  // Check if user is authenticated and has organizer profile
  if (!loading && !user) {
    redirect('/login');
  }

  // Show loading while user data is being fetched
  if (loading) {
    return <div>Loading...</div>;
  }

  const organizerId = getOrganizerId();
  if (!organizerId) {
    redirect('/organizer/setup');
  }

  return <OrganizerPortal />;
};

export default OrganizerPage;
