'use client';
import CreatePostPage from '@/components/social/CreatePost';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

const Page = () => {
  // const router = useRouter();
  // const { user, loading } = useAuth();
  // useEffect(() => {
  //   if (!loading && !user) {
  //     router.push('/login');
  //   }
  // }, [loading, user, router]);
  return (
    <div>
      <CreatePostPage />
    </div>
  );
};

export default Page;
