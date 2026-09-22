'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import LoadingSpinner from './LoadingSpinner';

interface InfiniteScrollProps {
  children: React.ReactNode;
  hasMore: boolean;
  loadMore: () => void;
  loading: boolean;
  threshold?: number;
  className?: string;
}

const InfiniteScroll = React.memo<InfiniteScrollProps>(
  ({ children, hasMore, loadMore, loading, threshold = 200, className = '' }) => {
    const sentinelRef = useRef<HTMLDivElement>(null);
    const loadMoreRef = useRef(loadMore);

    // Update ref to avoid stale closure
    useEffect(() => {
      loadMoreRef.current = loadMore;
    }, [loadMore]);

    const handleIntersection = useCallback(
      (entries: IntersectionObserverEntry[]) => {
        const [entry] = entries;
        if (entry.isIntersecting && hasMore && !loading) {
          loadMoreRef.current();
        }
      },
      [hasMore, loading]
    );

    useEffect(() => {
      const sentinel = sentinelRef.current;
      if (!sentinel) return;

      const observer = new IntersectionObserver(handleIntersection, {
        rootMargin: `${threshold}px`,
        threshold: 0.1,
      });

      observer.observe(sentinel);

      return () => {
        observer.unobserve(sentinel);
        observer.disconnect();
      };
    }, [handleIntersection, threshold]);

    return (
      <div className={className}>
        {children}

        {hasMore && (
          <div ref={sentinelRef} className="flex justify-center py-8">
            {loading && (
              <>
                {' '}
                <LoadingSpinner size="sm" />
              </>
            )}
          </div>
        )}

        {!hasMore && React.Children.count(children) > 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>You&apos;ve reached the end</p>
          </div>
        )}
      </div>
    );
  }
);

InfiniteScroll.displayName = 'InfiniteScroll';

export default InfiniteScroll;
