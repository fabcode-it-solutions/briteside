'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Copy,
  Facebook,
  Twitter,
  MessageCircle,
  Mail,
  Instagram,
  Music2,
  Search,
  Send,
  Check,
  MessageSquare,
} from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useSearch } from '@/hooks/useSearch';
import { apiClient } from '@/lib/api-client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Separator } from '@/components/ui/Separator';
import LoadingSpinner from '@/components/social/LoadingSpinner';
import { Following } from '@/types/social';
import { useAuth } from '@/contexts/AuthContext';

// ─── Types ────────────────────────────────────────────────────────────────────

interface DiscussionShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  discussionId: string;
  discussionTitle?: string;
  discussionUrl?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

const DiscussionShareModal: React.FC<DiscussionShareModalProps> = ({
  isOpen,
  onClose,
  discussionId,
  discussionTitle = '',
  discussionUrl,
}) => {
  const { success, error: showError } = useToast();
  const { getFollowing } = useSocialApi();
  const { user } = useAuth();
  const currentUserId = user?.id;

  const [isSharing, setIsSharing] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [followers, setFollowers] = useState<Following[]>([]);
  const [loadingFollowers, setLoadingFollowers] = useState(false);

  // Prevent re-open on close animation
  const manuallyClosedRef = useRef(false);
  const [open, setOpen] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      manuallyClosedRef.current = false;
      setOpen(true);
    } else if (!manuallyClosedRef.current) {
      setOpen(false);
    }
  }, [isOpen]);

  const closeNow = useCallback(
    (toastFn?: () => void) => {
      manuallyClosedRef.current = true;
      setOpen(false);
      onClose();
      if (toastFn) setTimeout(toastFn, 200);
    },
    [onClose]
  );
  const shareUrl =
    discussionUrl ||
    `${typeof window !== 'undefined' ? window.location.origin : ''}/discussion/${discussionId}`;
  const shareText = discussionTitle
    ? `Check out this discussion: "${discussionTitle}" on Gokiro`
    : 'Check out this discussion on Gokiro';

  const {
    query: searchQuery,
    setQuery: setSearchQuery,
    results: searchResults,
    loading: searchLoading,
    hasSearched,
  } = useSearch({ minLength: 2, debounceDelay: 300 });

  // ── Load following list when modal opens ────────────────────────────────────
  useEffect(() => {
    setFollowers([]);
  }, [discussionId]);

  useEffect(() => {
    if (!isOpen || !currentUserId) return;
    let cancelled = false;
    const fetchFollowers = async () => {
      try {
        setLoadingFollowers(true);
        const { following } = await getFollowing(currentUserId);
        if (!cancelled) setFollowers(following);
      } catch (err) {
        console.error('Failed to fetch following list:', err);
      } finally {
        if (!cancelled) setLoadingFollowers(false);
      }
    };
    fetchFollowers();
    return () => {
      cancelled = true;
    };
  }, [isOpen, discussionId, currentUserId, getFollowing]);

  // Reset on close
  useEffect(() => {
    if (!isOpen) {
      setSelectedUsers([]);
      setSearchQuery('');
    }
  }, [isOpen, setSearchQuery]);

  // ── User selection ──────────────────────────────────────────────────────────
  const toggleUserSelection = useCallback((userId: string) => {
    setSelectedUsers(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  }, []);

  const handleSendToUsers = useCallback(async () => {
    if (selectedUsers.length === 0) {
      showError('No Users Selected', 'Please select at least one user to send to.');
      return;
    }

    setIsSharing(true);
    let successCount = 0;

    try {
      await Promise.all(
        selectedUsers.map(async recipientId => {
          try {
            const convRes = await apiClient.post('/socialChat/conversations', {
              userId: recipientId,
            });
            const conversationId =
              convRes?.data?.data?.id ?? convRes?.data?.conversation?.id ?? convRes?.data?.id;

            if (!conversationId) throw new Error('No conversation ID returned');

            // Step 2: send a text message with the discussion link
            await apiClient.post(`/socialChat/conversations/${conversationId}/messages`, {
              messageType: 'text',
              content: `${shareText}\n${shareUrl}`,
            });

            successCount++;
          } catch (err) {
            console.error(`Failed to send to user ${recipientId}:`, err);
          }
        })
      );

      if (successCount === 0) {
        throw new Error('All sends failed');
      }

      const total = selectedUsers.length;
      closeNow(() =>
        success(
          'Discussion Shared!',
          successCount === total
            ? `Sent to ${total} user${total > 1 ? 's' : ''}`
            : `Sent to ${successCount} of ${total} users`
        )
      );
    } catch (err) {
      console.error('Failed to share discussion:', err);
      showError('Share Failed', 'Could not send the discussion. Please try again.');
    } finally {
      setIsSharing(false);
    }
  }, [selectedUsers, shareUrl, shareText, success, showError, closeNow]);

  // ── Copy link ───────────────────────────────────────────────────────────────
  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      closeNow(() => success('Link Copied', 'Discussion link copied to clipboard'));
    } catch {
      showError('Copy Failed', 'Failed to copy link to clipboard');
    }
  }, [shareUrl, success, showError, closeNow]);

  // ── Social platform share ───────────────────────────────────────────────────
  const handleSocialShare = useCallback(
    async (platform: string) => {
      let url = '';
      switch (platform) {
        case 'facebook':
          url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
          break;
        case 'twitter':
          url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
          break;
        case 'whatsapp':
          url = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`;
          break;
        case 'email':
          url = `mailto:?subject=${encodeURIComponent('Discussion on Gokiro')}&body=${encodeURIComponent(`${shareText}\n\n${shareUrl}`)}`;
          break;
        case 'instagram':
          await navigator.clipboard.writeText(shareUrl);
          closeNow(() => success('Link Copied', 'Open Instagram and paste in your story or DM'));
          return;
        case 'tiktok':
          await navigator.clipboard.writeText(shareUrl);
          closeNow(() => success('Link Copied', 'Open TikTok and paste in your post or message'));
          return;
      }
      if (url) {
        window.open(url, '_blank', 'width=600,height=400');
        closeNow(() => success('Shared', 'Discussion shared successfully'));
      }
    },
    [shareUrl, shareText, success, closeNow]
  );

  // ── User grid (reusable for both search results and followers) ──────────────
  const UserGrid = ({ users }: { users: Following[] }) => (
    <div className="grid grid-cols-4 gap-3">
      {users.map(u => {
        const isSelected = selectedUsers.includes(u.id);
        return (
          <div
            key={u.id}
            onClick={() => toggleUserSelection(u.id)}
            className={`flex flex-col items-center gap-2 p-3 rounded-lg cursor-pointer transition-colors ${
              isSelected ? 'bg-primary/10' : 'hover:bg-muted'
            }`}
          >
            <div className="relative">
              <Avatar className="h-14 w-14">
                {u.image ? (
                  <AvatarImage src={u.image} alt={`${u.firstName} ${u.lastName}`} />
                ) : (
                  <AvatarFallback>
                    {u.firstName?.[0]}
                    {u.lastName?.[0]}
                  </AvatarFallback>
                )}
              </Avatar>
              {isSelected && (
                <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-primary flex items-center justify-center border-2 border-background">
                  <Check className="h-3 w-3 text-primary dark:text-white-foreground" />
                </div>
              )}
            </div>
            <div className="text-center min-w-0 w-full">
              <p className="font-medium text-xs truncate">
                {u.firstName} {u.lastName}
              </p>
              <p className="text-xs text-muted-foreground truncate">@{u.username}</p>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <Dialog
      open={open}
      onOpenChange={o => {
        if (!o) closeNow();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-emerald-500" />
            Share Discussion
          </DialogTitle>
        </DialogHeader>

        {/* Discussion preview */}
        {discussionTitle && (
          <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-muted/50 border border-border">
            <MessageSquare className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {discussionTitle}
            </p>
          </div>
        )}

        <div className="space-y-4">
          {/* User search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users to send to..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-9"
            />
            {searchLoading && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <LoadingSpinner size="sm" />
              </div>
            )}
          </div>

          {/* User list */}
          <div className="max-h-[280px] overflow-y-auto">
            {searchQuery ? (
              searchLoading ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner size="lg" />
                </div>
              ) : searchResults.length > 0 ? (
                <UserGrid users={searchResults as unknown as Following[]} />
              ) : hasSearched ? (
                <div className="text-center py-8">
                  <Search className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground text-sm">No users found</p>
                </div>
              ) : null
            ) : loadingFollowers ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner size="lg" />
              </div>
            ) : followers.length > 0 ? (
              <UserGrid users={followers} />
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground text-sm">
                  Follow people to send them this discussion
                </p>
              </div>
            )}
          </div>

          {/* Send button */}
          {selectedUsers.length > 0 && (
            <Button
              onClick={handleSendToUsers}
              disabled={isSharing}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-primary dark:text-white"
            >
              {isSharing ? (
                <LoadingSpinner size="sm" />
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Send to {selectedUsers.length} user{selectedUsers.length > 1 ? 's' : ''}
                </>
              )}
            </Button>
          )}

          <Separator />

          {/* Social platform buttons */}
          <div className="flex flex-wrap gap-4 justify-center">
            <button
              onClick={handleCopyLink}
              className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted transition-colors min-w-[60px]"
            >
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                <Copy className="h-5 w-5" />
              </div>
              <span className="text-xs text-muted-foreground">Copy Link</span>
            </button>

            {[
              {
                id: 'facebook',
                label: 'Facebook',
                bg: 'bg-blue-600',
                icon: <Facebook className="h-5 w-5 text-primary dark:text-white" />,
              },
              {
                id: 'twitter',
                label: 'X',
                bg: 'bg-sky-500',
                icon: <Twitter className="h-5 w-5 text-primary dark:text-white" />,
              },
              {
                id: 'whatsapp',
                label: 'WhatsApp',
                bg: 'bg-green-500',
                icon: <MessageCircle className="h-5 w-5 text-primary dark:text-white" />,
              },
              {
                id: 'email',
                label: 'Email',
                bg: 'bg-gray-600',
                icon: <Mail className="h-5 w-5 text-primary dark:text-white" />,
              },
              {
                id: 'instagram',
                label: 'Instagram',
                bg: 'bg-gradient-to-br from-purple-600 to-pink-500',
                icon: <Instagram className="h-5 w-5 text-primary dark:text-white" />,
              },
              {
                id: 'tiktok',
                label: 'TikTok',
                bg: 'bg-black',
                icon: <Music2 className="h-5 w-5 text-primary dark:text-white" />,
              },
            ].map(({ id, label, bg, icon }) => (
              <button
                key={id}
                onClick={() => handleSocialShare(id)}
                disabled={isSharing}
                className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted transition-colors min-w-[60px] disabled:opacity-50"
              >
                <div className={`h-10 w-10 rounded-full ${bg} flex items-center justify-center`}>
                  {icon}
                </div>
                <span className="text-xs text-muted-foreground">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DiscussionShareModal;
