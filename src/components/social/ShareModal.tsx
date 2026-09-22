/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import React, { useCallback, useEffect, useState } from 'react';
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
} from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useSearch } from '@/hooks/useSearch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Separator } from '@/components/ui/Separator';
import LoadingSpinner from './LoadingSpinner';
import { Following } from '@/types/social';
import { useAuth } from '@/contexts/AuthContext';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  postCaption?: string;
  postUrl?: string;
  /** When true, story share APIs are used instead of post share APIs */
  isStory?: boolean;
  /** When true, social share APIs are skipped entirely (events don't use social API) */
  isEvent?: boolean;
  /**
   * Called after every successful share action (send-to-users, social platform).
   * Copy-link is NOT counted as a share — it doesn't hit the API.
   * Use this to increment the share counter in the parent without a refetch.
   */
  onShareSuccess?: () => void;
}

const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  postId,
  postCaption = '',
  postUrl,
  isStory = false,
  isEvent = false,
  onShareSuccess,
}) => {
  const { success, error: showError } = useToast();
  const { sharePost, sharePostWithUsers, shareStory, getFollowersOrFollowing } = useSocialApi();
  const [isSharing, setIsSharing] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [followers, setFollowers] = useState<Following[]>([]);
  const [loadingFollowers, setLoadingFollowers] = useState(false);
  const { user } = useAuth();
  const currentUserId = user?.id;
  const currentUsername = user?.username;

  const shareUrl =
    postUrl ||
    `${typeof window !== 'undefined' ? window.location.origin : ''}/social/${isStory ? 'story' : 'post'}/${postId}`;
  const shareText =
    postCaption || `Check out this ${isEvent ? 'event' : isStory ? 'story' : 'post'} on Gokiro`;

  const {
    query: searchQuery,
    setQuery: setSearchQuery,
    results: searchResults,
    loading: searchLoading,
    hasSearched,
  } = useSearch({ minLength: 2, debounceDelay: 300 });

  useEffect(() => {
    setFollowers([]);
  }, [postId]);

  useEffect(() => {
    if (!isOpen || !currentUsername) return;
    let cancelled = false;
    const fetchFollowers = async () => {
      try {
        setLoadingFollowers(true);
        const { users } = await getFollowersOrFollowing(currentUsername, 'following', {
          limit: 50,
        });
        if (!cancelled) setFollowers(users as Following[]);
      } catch (err) {
        console.error('Failed to fetch following:', err);
      } finally {
        if (!cancelled) setLoadingFollowers(false);
      }
    };
    fetchFollowers();
    return () => {
      cancelled = true;
    };
  }, [isOpen, postId, currentUsername, getFollowersOrFollowing]);

  useEffect(() => {
    if (!isOpen) {
      setSelectedUsers([]);
      setSearchQuery('');
    }
  }, [isOpen, setSearchQuery]);

  const toggleUserSelection = useCallback((userId: string) => {
    setSelectedUsers(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  }, []);

  const closeWithToast = useCallback(
    (toastFn?: () => void) => {
      onClose();
      if (toastFn) setTimeout(toastFn, 200);
    },
    [onClose]
  );

  const handleSendToUsers = useCallback(async () => {
    if (selectedUsers.length === 0) {
      showError('No Users Selected', 'Please select at least one user');
      return;
    }
    const count = selectedUsers.length;
    try {
      setIsSharing(true);
      if (!isEvent) {
        if (isStory) {
          await shareStory(postId);
        } else {
          await sharePostWithUsers(postId, selectedUsers, shareText);
        }
      }
      // Notify parent to increment share count
      onShareSuccess?.();
      closeWithToast(() =>
        success(
          'Shared!',
          `${isEvent ? 'Event' : isStory ? 'Story' : 'Post'} shared with ${count} user${count > 1 ? 's' : ''}`
        )
      );
    } catch (err) {
      console.error('Failed to share:', err);
      showError(
        'Share Failed',
        `Failed to share ${isEvent ? 'event' : isStory ? 'story' : 'post'}. Please try again.`
      );
    } finally {
      setIsSharing(false);
    }
  }, [
    selectedUsers,
    postId,
    shareText,
    isStory,
    isEvent,
    shareStory,
    sharePostWithUsers,
    onShareSuccess,
    success,
    showError,
    closeWithToast,
  ]);

  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      // Copy-link is NOT a share API call — don't increment the share count
      closeWithToast(() =>
        success(
          'Link Copied',
          `${isEvent ? 'Event' : isStory ? 'Story' : 'Post'} link copied to clipboard`
        )
      );
    } catch (err) {
      showError('Copy Failed', 'Failed to copy link to clipboard');
    }
  }, [shareUrl, isStory, isEvent, success, showError, closeWithToast]);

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
          url = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
          break;
        case 'email':
          url = `mailto:?subject=Check this out&body=${encodeURIComponent(shareText + '\n\n' + shareUrl)}`;
          break;
        case 'instagram':
          // Copy-only — no API call, no share count increment
          await navigator.clipboard.writeText(shareUrl);
          closeWithToast(() =>
            success('Link Copied', 'Open Instagram and paste in your story or DM')
          );
          return;
        case 'tiktok':
          // Copy-only — no API call, no share count increment
          await navigator.clipboard.writeText(shareUrl);
          closeWithToast(() =>
            success('Link Copied', 'Open TikTok and paste in your post or message')
          );
          return;
      }
      if (url) {
        try {
          setIsSharing(true);
          if (!isEvent) {
            if (isStory) {
              await shareStory(postId);
            } else {
              await sharePost(postId);
            }
          }
          // Notify parent to increment share count
          onShareSuccess?.();
          window.open(url, '_blank', 'width=600,height=400');
          closeWithToast(() =>
            success(
              'Shared',
              `${isEvent ? 'Event' : isStory ? 'Story' : 'Post'} shared successfully`
            )
          );
        } catch (err) {
          showError(
            'Share Failed',
            `Failed to share ${isEvent ? 'event' : isStory ? 'story' : 'post'}. Please try again.`
          );
        } finally {
          setIsSharing(false);
        }
      }
    },
    [
      shareUrl,
      shareText,
      postId,
      isStory,
      isEvent,
      sharePost,
      shareStory,
      onShareSuccess,
      success,
      showError,
      closeWithToast,
    ]
  );

  return (
    <Dialog
      open={isOpen}
      onOpenChange={o => {
        if (!o) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share {isEvent ? 'Event' : isStory ? 'Story' : 'Post'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users..."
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

          <div className="max-h-70 overflow-y-auto">
            {searchQuery ? (
              searchLoading ? (
                <div className="flex justify-center py-8">
                  <LoadingSpinner size="lg" />
                </div>
              ) : searchResults.length > 0 ? (
                <div className="grid grid-cols-4 gap-3">
                  {searchResults.map(u => (
                    <div
                      key={u.id}
                      onClick={() => toggleUserSelection(u.id)}
                      className={`flex flex-col items-center gap-2 p-3 rounded-lg cursor-pointer transition-colors ${selectedUsers.includes(u.id) ? 'bg-primary/10' : 'hover:bg-muted'}`}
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
                        {selectedUsers.includes(u.id) && (
                          <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-primary flex items-center justify-center border-2 border-background">
                            <Check className="h-3 w-3 text-primary dark:text-white dark:text-white dark:text-white dark:text-white-foreground" />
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
                  ))}
                </div>
              ) : hasSearched ? (
                <div className="text-center py-8">
                  <Search className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">No users found</p>
                </div>
              ) : null
            ) : loadingFollowers ? (
              <div className="flex justify-center py-8">
                <LoadingSpinner size="lg" />
              </div>
            ) : followers.length > 0 ? (
              <div className="grid grid-cols-4 gap-3">
                {followers.map(u => (
                  <div
                    key={u.id}
                    onClick={() => toggleUserSelection(u.id)}
                    className={`flex flex-col items-center gap-2 p-3 rounded-lg cursor-pointer transition-colors ${selectedUsers.includes(u.id) ? 'bg-primary/10' : 'hover:bg-muted'}`}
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
                      {selectedUsers.includes(u.id) && (
                        <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-primary flex items-center justify-center border-2 border-background">
                          <Check className="h-3 w-3 text-primary dark:text-white dark:text-white dark:text-white dark:text-white-foreground" />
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
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground text-sm">
                  Follow people to share {isEvent ? 'events' : isStory ? 'stories' : 'posts'} with
                  them
                </p>
              </div>
            )}
          </div>

          {selectedUsers.length > 0 && (
            <Button onClick={handleSendToUsers} disabled={isSharing} className="w-full">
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
            <button
              onClick={() => handleSocialShare('facebook')}
              disabled={isSharing}
              className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted transition-colors min-w-[60px] disabled:opacity-50"
            >
              <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center">
                <Facebook className="h-5 w-5 text-primary dark:text-white dark:text-white dark:text-white dark:text-white" />
              </div>
              <span className="text-xs text-muted-foreground">Facebook</span>
            </button>
            <button
              onClick={() => handleSocialShare('twitter')}
              disabled={isSharing}
              className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted transition-colors min-w-[60px] disabled:opacity-50"
            >
              <div className="h-10 w-10 rounded-full bg-sky-500 flex items-center justify-center">
                <Twitter className="h-5 w-5 text-primary dark:text-white dark:text-white dark:text-white dark:text-white" />
              </div>
              <span className="text-xs text-muted-foreground">X</span>
            </button>
            <button
              onClick={() => handleSocialShare('whatsapp')}
              disabled={isSharing}
              className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted transition-colors min-w-[60px] disabled:opacity-50"
            >
              <div className="h-10 w-10 rounded-full bg-green-500 flex items-center justify-center">
                <MessageCircle className="h-5 w-5 text-primary dark:text-white dark:text-white dark:text-white dark:text-white" />
              </div>
              <span className="text-xs text-muted-foreground">WhatsApp</span>
            </button>
            <button
              onClick={() => handleSocialShare('email')}
              disabled={isSharing}
              className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted transition-colors min-w-[60px] disabled:opacity-50"
            >
              <div className="h-10 w-10 rounded-full bg-gray-600 flex items-center justify-center">
                <Mail className="h-5 w-5 text-primary dark:text-white dark:text-white dark:text-white dark:text-white" />
              </div>
              <span className="text-xs text-muted-foreground">Email</span>
            </button>
            <button
              onClick={() => handleSocialShare('instagram')}
              disabled={isSharing}
              className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted transition-colors min-w-[60px] disabled:opacity-50"
            >
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center">
                <Instagram className="h-5 w-5 text-primary dark:text-white dark:text-white dark:text-white dark:text-white" />
              </div>
              <span className="text-xs text-muted-foreground">Instagram</span>
            </button>
            <button
              onClick={() => handleSocialShare('tiktok')}
              disabled={isSharing}
              className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-muted transition-colors min-w-[60px] disabled:opacity-50"
            >
              <div className="h-10 w-10 rounded-full bg-black flex items-center justify-center">
                <Music2 className="h-5 w-5 text-primary dark:text-white dark:text-white dark:text-white dark:text-white" />
              </div>
              <span className="text-xs text-muted-foreground">TikTok</span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareModal;
