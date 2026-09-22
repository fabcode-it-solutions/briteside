'use client';

import React, { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import UserProfile from '@/components/social/UserProfile';
import LoadingSpinner from '@/components/social/LoadingSpinner';
import Profile from '@/components/profile/Profile';

export default function ProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const { user } = useAuth();
  const userId = params.userId as string;
  const isOwnProfile = user?.id === userId;

  return (
    <div className="min-h-screen ">
      <Suspense fallback={<LoadingSpinner size="lg" className="py-12" />}>
        <UserProfile userId={user?.id ?? ''} username={username} isOwnProfile={isOwnProfile} />
      </Suspense>
    </div>
  );
}
