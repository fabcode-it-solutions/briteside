import Profile from '@/components/profile/Profile';
import { WallPostsProvider } from '@/contexts/WallPostsContext';
import React from 'react';

const page = () => {
  return (
    <div>
      <WallPostsProvider>
        <Profile />
      </WallPostsProvider>
    </div>
  );
};

export default page;
