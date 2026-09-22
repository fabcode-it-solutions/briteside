'use client';

import React, { useEffect, useRef, useCallback } from 'react';

interface AdminInfiniteScrollProps {
  children: React.ReactNode;
  hasMore: boolean;
  loadMore: () => void;
  loading: boolean;
  threshold?: number;
  className?: string;
}

const AdminInfiniteScroll = React.memo<AdminInfiniteScrollProps>(
  ({ children, hasMore, loadMore, loading, threshold = 200, className = '' }) => {
    const sentinelRef = useRef<HTMLDivElement>(null);
    const loadMoreRef = useRef(loadMore);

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

        {hasMore ? (
          <div ref={sentinelRef} className="flex justify-center py-4">
            {loading ? (
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }
);

AdminInfiniteScroll.displayName = 'AdminInfiniteScroll';

export { AdminInfiniteScroll };
