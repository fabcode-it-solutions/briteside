'use client';

import React, { Suspense } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import UserProfile from '@/components/social/UserProfile';
import LoadingSpinner from '@/components/social/LoadingSpinner';

export default function ProfilePage() {
  const params = useParams();
  const { user } = useAuth();
  console.log(user, 'user');
  const username = params.username as string;
  console.log(username, 'usrnam>>>>>>>');
  const isOwnProfile = user?.username === username;

  return (
    <div className="min-h-screen">
      <Suspense fallback={<LoadingSpinner size="lg" className="py-12" />}>
        <UserProfile userId={user?.id ?? ''} username={username} isOwnProfile={isOwnProfile} />
      </Suspense>
    </div>
  );
}
