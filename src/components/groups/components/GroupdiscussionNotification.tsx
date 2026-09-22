/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect } from 'react';
import { Bell, BellOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';

interface CurrentUserMembership {
  role: string;
  status: string;
  isJoined: boolean;
  joinedAt?: string | null;
}

interface DiscussionNotificationButtonProps {
  groupId: string;
  currentUserMembership?: CurrentUserMembership | null;
  className?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  showLabel?: boolean;
}

export function DiscussionNotificationButton({
  groupId,
  currentUserMembership,
  className,
  variant = 'outline',
  size = 'sm',
  showLabel = true,
}: DiscussionNotificationButtonProps) {
  const [isSubscribed, setIsSubscribed] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  const toast = useToast();
  const isMember = currentUserMembership?.isJoined === true;

  useEffect(() => {
    if (!isMember) {
      setLoading(false);
      return;
    }
    const fetchStatus = async () => {
      try {
        const res = await apiClient.get(`/groups/${groupId}/discussion-notifications/status`);
        const data = typeof res.json === 'function' ? await res.json() : res;
        if (data.success) {
          setIsSubscribed(data.data.isSubscribed);
        }
      } catch {
        setIsSubscribed(false);
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, [groupId, isMember]);

  if (!isMember) return null;

  const handleToggle = async () => {
    if (toggling || isSubscribed === null) return;
    setToggling(true);

    try {
      const res = isSubscribed
        ? await apiClient.delete(`/groups/${groupId}/discussion-notifications/subscribe`)
        : await apiClient.post(`/groups/${groupId}/discussion-notifications/subscribe`);

      const data = typeof res.json === 'function' ? await res.json() : res;

      if (!data.success) {
        throw new Error(data.message || 'Something went wrong');
      }

      setIsSubscribed(prev => !prev);
      toast.success(
        isSubscribed
          ? 'You will no longer receive discussion notifications'
          : 'You will be notified of new discussions'
      );
    } catch (err: any) {
      toast.error(err.message || 'Failed to update notification preference');
    } finally {
      setToggling(false);
    }
  };

  if (loading) {
    return (
      <Button variant={variant} size={size} disabled className={className}>
        <Loader2 className="h-4 w-4 animate-spin" />
        {showLabel && <span className="ml-2">Notifications</span>}
      </Button>
    );
  }

  return (
    <Button
      variant={isSubscribed ? 'default' : variant}
      size={size}
      onClick={handleToggle}
      disabled={toggling}
      title={
        isSubscribed
          ? 'Click to unsubscribe from discussion notifications'
          : 'Click to get notified of new discussions'
      }
      className={cn('transition-all duration-200', className)}
    >
      {toggling ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isSubscribed ? (
        <Bell className="h-4 w-4 fill-current" />
      ) : (
        <BellOff className="h-4 w-4" />
      )}
      {showLabel && (
        <span className="ml-2">{isSubscribed ? 'Unsubscribe ' : 'Get Notifications'}</span>
      )}
    </Button>
  );
}
