import React from 'react';

const FeedSkeleton = () => {
  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6 animate-pulse">
      {[1, 2, 3].map(i => (
        <div key={i} className="bg-card rounded-lg border border-border p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-muted rounded-full" />
            <div className="flex-1">
              <div className="h-4 bg-muted rounded w-1/4 mb-2" />
              <div className="h-3 bg-muted rounded w-1/6" />
            </div>
          </div>
          <div className="space-y-2 mb-4">
            <div className="h-4 bg-muted rounded w-full" />
            <div className="h-4 bg-muted rounded w-5/6" />
          </div>
          <div className="h-48 bg-muted rounded mb-4" />
          <div className="flex items-center gap-4">
            <div className="h-8 bg-muted rounded w-16" />
            <div className="h-8 bg-muted rounded w-16" />
            <div className="h-8 bg-muted rounded w-16" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default FeedSkeleton;
