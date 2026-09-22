'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/Avatar';
import { Loader2, Check, X } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';

interface FollowRequest {
  id: string;
  requesterId: string;
  firstName: string;
  lastName: string;
  username: string;
  image?: string;
  status: string;
  createdAt?: string;
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notificationId?: string;
  onRequestActioned?: () => void;
}

export default function FollowRequestsModal({
  open,
  onOpenChange,
  notificationId,
  onRequestActioned,
}: Props) {
  const [requests, setRequests] = useState<FollowRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<{
    id: string;
    type: 'accept' | 'reject';
  } | null>(null);
  const toast = useToast();

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/social/follow-requests');
      const requestsData = res?.data?.requests ?? res?.data?.data?.requests ?? [];
      setRequests(Array.isArray(requestsData) ? requestsData : []);
    } catch (err) {
      console.error('Failed to fetch follow requests', err);
      setRequests([]);
      toast.error('Failed to load follow requests');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (open) {
      fetchRequests();
    }
  }, [open, fetchRequests]);

  const handleRespond = async (requestId: string, action: 'accept' | 'reject') => {
    try {
      setActionLoading({ id: requestId, type: action });

      await apiClient.put(`/social/follow-requests/${requestId}/respond`, { action });

      // Remove the actioned request from local state
      const remaining = requests.filter(r => r.id !== requestId);
      setRequests(remaining);

      // If this was the last request, delete the notification so it disappears from the panel
      if (remaining.length === 0 && notificationId) {
        await apiClient.delete(`/notifications/${notificationId}`);
      }

      toast.success(action === 'accept' ? 'Follow request accepted' : 'Follow request declined');

      // Always call onRequestActioned so parent refetches (clears badge/panel entry)
      onRequestActioned?.();
    } catch (err) {
      console.error('Failed to respond', err);
      toast.error('Failed to respond to request. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[560px] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Follow Requests
            {requests.length > 0 && (
              <span className="inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-full bg-primary text-primary-foreground text-[11px] font-semibold">
                {requests.length}
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto min-h-0">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Loader2 className="h-7 w-7 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Loading requests…</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
                <Check className="h-7 w-7 text-muted-foreground" />
              </div>
              <p className="text-base font-medium">No pending requests</p>
              <p className="text-sm text-muted-foreground max-w-[220px]">
                You&apos;ll see follow requests here when people want to follow you.
              </p>
            </div>
          ) : (
            <div className="space-y-1 py-1">
              {requests.map(req => (
                <div
                  key={req.id}
                  className="flex items-center justify-between gap-3 px-3 py-2.5 hover:bg-accent rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarImage src={req.image} alt={`${req.firstName} ${req.lastName}`} />
                      <AvatarFallback className="bg-primary/10  text-primary dark:text-white font-semibold text-sm">
                        {req.firstName?.[0]}
                        {req.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p
                        className="text-sm font-medium truncate"
                        title={`${req.firstName} ${req.lastName}`}
                      >
                        {req.firstName} {req.lastName}
                      </p>
                      <p
                        className="text-xs text-muted-foreground truncate"
                        title={`@${req.username}`}
                      >
                        @{req.username}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-1.5 shrink-0">
                    <Button
                      size="icon"
                      variant="outline"
                      disabled={actionLoading?.id === req.id}
                      onClick={() => handleRespond(req.id, 'accept')}
                    >
                      {actionLoading?.id === req.id && actionLoading?.type === 'accept' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Check className="h-3.5 w-3.5 text-green-600" />
                      )}
                    </Button>

                    <Button
                      size="icon"
                      variant="outline"
                      disabled={actionLoading?.id === req.id}
                      onClick={() => handleRespond(req.id, 'reject')}
                    >
                      {actionLoading?.id === req.id && actionLoading?.type === 'reject' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <X className="h-3.5 w-3.5 text-red-500" />
                      )}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
