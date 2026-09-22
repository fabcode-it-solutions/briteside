'use client';

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useUserStore } from '@/stores/userStore';
import { redirect } from 'next/navigation';
import OrganizerPortal from '@/components/organizer/OrganizerPortal';

const OrganizerPage: React.FC = () => {
  const { user, loading } = useAuth();
  const { getOrganizerId } = useUserStore();
  const Skeleton = ({ className }: { className?: string }) => {
    return <div className={`animate-pulse bg-muted rounded ${className}`} />;
  };
  // Check if user is authenticated and has organizer profile
  if (!loading && !user) {
    redirect('/login');
  }

  // Show loading while user data is being fetched
  if (loading) {
    return (
      <div className="min-h-screen">
        {/* Header */}
        <div className="bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
            <div className="py-6 space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-72" />
            </div>

            {/* Help button */}
            <Skeleton className="h-10 w-10 rounded-full" />
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-background border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-8 py-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-2">
                  <Skeleton className="h-5 w-5 rounded" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* Top Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-lg" />
            ))}
          </div>

          {/* Chart */}
          <Skeleton className="h-64 rounded-lg" />

          {/* Bottom Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-40 rounded-lg" />
            <Skeleton className="h-40 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  const organizerId = getOrganizerId();
  if (!organizerId) {
    redirect('/organizer/setup');
  }

  return <OrganizerPortal />;
};

export default OrganizerPage;
