'use client';

import React, { Suspense } from 'react';
import SocialFeed from './SocialFeed';
import LoadingSpinner from './LoadingSpinner';

const ExploreFeed = React.memo(() => {
  return (
    <Suspense fallback={<LoadingSpinner size="lg" className="py-12" />}>
      <SocialFeed feedType="explore" />
    </Suspense>
  );
});

ExploreFeed.displayName = 'ExploreFeed';

export default ExploreFeed;
