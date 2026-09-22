import React from 'react';
import { Button } from '../ui/Button';
import { Loader2, UserCheck, UserPlus, Lock } from 'lucide-react';
interface PrivateLockBannerProps {
  isRequested: boolean;
  followLoading: boolean;
  onFollowToggle: () => void;
}
const PrivateLockBanner = React.memo<PrivateLockBannerProps>(
  ({ isRequested, followLoading, onFollowToggle }) => (
    <div className="flex flex-col items-center gap-3 py-8 px-6 mt-4 rounded-xl border border-dashed border-muted-foreground/30 bg-muted/10 text-center">
      <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
        <Lock className="h-6 w-6 text-muted-foreground" />
      </div>
      <div>
        <p className="text-sm font-semibold">This account is private</p>
        <p className="text-xs text-muted-foreground mt-1 max-w-[240px] leading-relaxed">
          Follow this account to see their photos, videos, followers and following.
        </p>
      </div>
      <Button
        onClick={onFollowToggle}
        disabled={followLoading}
        variant={isRequested ? 'outline' : 'default'}
        size="sm"
        className="mt-1"
      >
        {followLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isRequested ? (
          <>
            <UserCheck className="h-4 w-4 mr-1.5" />
            Requested
          </>
        ) : (
          <>
            <UserPlus className="h-4 w-4 mr-1.5" />
            Follow Request
          </>
        )}
      </Button>
    </div>
  )
);
PrivateLockBanner.displayName = 'PrivateLockBanner';
