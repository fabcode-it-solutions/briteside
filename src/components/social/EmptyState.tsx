'use client';

import React, { useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionText?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

const EmptyState = React.memo<EmptyStateProps>(
  ({ icon, title, description, actionText, actionHref, onAction, className = '' }) => {
    const router = useRouter();

    const handleAction = useCallback(() => {
      if (onAction) {
        onAction();
      } else if (actionHref) {
        router.push(actionHref);
      }
    }, [onAction, actionHref, router]);

    return (
      <div
        className={`bg-card rounded-xl shadow-sm border border-border p-12 text-center ${className}`}
      >
        <div className="flex justify-center mb-4">{icon}</div>

        <h3 className="text-xl font-semibold text-card-foreground mb-2">{title}</h3>

        <p className="text-muted-foreground mb-6 max-w-md mx-auto">{description}</p>

        {actionText && (
          <button
            onClick={handleAction}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
          >
            {actionText}
          </button>
        )}
      </div>
    );
  }
);

EmptyState.displayName = 'EmptyState';

export default EmptyState;
