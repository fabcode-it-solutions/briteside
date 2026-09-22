'use client';

import React, { Suspense } from 'react';
import SocialFeed from './SocialFeed';
import LoadingSpinner from './LoadingSpinner';

const FollowingFeed = React.memo(() => {
  return (
    <Suspense fallback={<LoadingSpinner size="lg" className="py-12" />}>
      <SocialFeed feedType="following" />
    </Suspense>
  );
});

FollowingFeed.displayName = 'FollowingFeed';

export default FollowingFeed;
