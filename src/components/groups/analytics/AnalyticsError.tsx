'use client';

import React from 'react';
import { AlertCircle, ArrowLeft, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

interface AnalyticsErrorProps {
  message: string;
  groupId: string;
  onRetry?: () => void;
}

export function AnalyticsError({ message, groupId, onRetry }: AnalyticsErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
      <div className="p-5 rounded-full bg-destructive/10">
        <AlertCircle className="h-10 w-10 text-destructive" />
      </div>
      <div>
        <h2 className="text-xl font-semibold mb-1">Unable to load analytics</h2>
        <p className="text-muted-foreground text-sm max-w-sm">{message}</p>
      </div>
      <div className="flex gap-3">
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        )}
        <Link href={`/groups/${groupId}`}>
          <Button variant="ghost">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Group
          </Button>
        </Link>
      </div>
    </div>
  );
}

export function AnalyticsAccessDenied({ groupId }: { groupId: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
      <div className="p-5 rounded-full bg-muted">
        <AlertCircle className="h-10 w-10 text-muted-foreground" />
      </div>
      <div>
        <h2 className="text-xl font-semibold mb-1">Access Denied</h2>
        <p className="text-muted-foreground text-sm max-w-sm">
          Only group admins and moderators can view analytics.
        </p>
      </div>
      <Link href={`/groups/${groupId}`}>
        <Button variant="outline">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Group
        </Button>
      </Link>
    </div>
  );
}
