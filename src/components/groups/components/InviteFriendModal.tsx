'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Search, X, UserPlus, Users, Check, AlertCircle, Send } from 'lucide-react';
import Image from 'next/image';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { ScrollArea } from '@/components/ui/SocialArea';
import { Badge } from '@/components/ui/Badge';
import { Separator } from '@/components/ui/Separator';
import { useSocial, UserSearchResult } from '@/hooks/useSocial';
import { useAuth } from '@/contexts/AuthContext';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/contexts/ToastContext';
import { apiClient } from '@/lib/api-client';

interface InviteFriendsModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  groupName?: string;
  /** IDs of users already in the group — they'll be hidden from results */
  existingMemberIds?: string[];
}

type Tab = 'following' | 'search';

const UserRow = React.memo<{
  user: UserSearchResult;
  selected: boolean;
  onToggle: (user: UserSearchResult) => void;
}>(({ user, selected, onToggle }) => {
  const fullName = `${user.firstName} ${user.lastName}`;

  return (
    <button
      type="button"
      onClick={() => onToggle(user)}
      className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left
        ${selected ? 'bg-primary/8 border border-primary/30' : 'hover:bg-muted/60 border border-transparent'}`}
    >
      <Avatar className="w-10 h-10 shrink-0">
        {user.image ? <AvatarImage src={user.image} alt={fullName} /> : null}
        <AvatarFallback className="text-xs font-semibold">
          {user.firstName?.[0]}
          {user.lastName?.[0]}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{fullName}</p>
        <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
      </div>

      <div
        className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center transition-colors
        ${selected ? 'bg-primary text-primary-foreground' : 'border-2 border-muted-foreground/40'}`}
      >
        {selected && <Check className="w-3 h-3" />}
      </div>
    </button>
  );
});
UserRow.displayName = 'UserRow';

const InviteFriendsModal: React.FC<InviteFriendsModalProps> = ({
  isOpen,
  onClose,
  groupId,
  groupName,
  existingMemberIds = [],
}) => {
  const { user } = useAuth();
  const { getFollowing, searchUsers } = useSocial();
  const { success: showSuccess, error: showError } = useToast();

  const [tab, setTab] = useState<Tab>('following');
  const [following, setFollowing] = useState<UserSearchResult[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<UserSearchResult[]>([]);
  const [loadingFollowing, setLoadingFollowing] = useState(false);
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [followingError, setFollowingError] = useState<string | null>(null);

  const debouncedQuery = useDebounce(searchQuery, 300);

  // Memoised set for O(1) membership checks
  const existingIds = React.useMemo(() => new Set(existingMemberIds), [existingMemberIds]);
  const selectedIds = React.useMemo(() => new Set(selectedUsers.map(u => u.id)), [selectedUsers]);

  // Load following list when modal opens
  useEffect(() => {
    if (!isOpen || !user?.id) return;

    const load = async () => {
      setLoadingFollowing(true);
      setFollowingError(null);
      try {
        const list = await getFollowing(user.username);
        // Filter out existing members and the current user
        setFollowing(list.filter(u => !existingIds.has(u.id) && u.id !== user.id));
      } catch {
        setFollowingError('Could not load your following list. Please try again.');
      } finally {
        setLoadingFollowing(false);
      }
    };

    load();
  }, [isOpen, user?.id, getFollowing, existingIds]);

  // Search when debounced query changes
  useEffect(() => {
    if (!isOpen) return;
    if (!debouncedQuery || debouncedQuery.trim().length < 2) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    const search = async () => {
      setSearching(true);
      try {
        const results = await searchUsers(debouncedQuery.trim());
        setSearchResults(results.filter(u => !existingIds.has(u.id) && u.id !== user?.id));
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    };

    search();
  }, [debouncedQuery, isOpen, searchUsers, existingIds, user?.id]);

  // Reset state on close
  const handleClose = useCallback(() => {
    setSelectedUsers([]);
    setSearchQuery('');
    setSearchResults([]);
    setTab('following');
    onClose();
  }, [onClose]);

  const handleToggle = useCallback((user: UserSearchResult) => {
    setSelectedUsers(prev => {
      const exists = prev.some(u => u.id === user.id);
      return exists ? prev.filter(u => u.id !== user.id) : [...prev, user];
    });
  }, []);

  const handleRemoveSelected = useCallback((userId: string) => {
    setSelectedUsers(prev => prev.filter(u => u.id !== userId));
  }, []);

  const handleSendInvites = useCallback(async () => {
    if (selectedUsers.length === 0) {
      showError('No one selected', 'Please select at least one person to invite.');
      return;
    }

    setSubmitting(true);
    try {
      const inviteeIds = selectedUsers.map(u => u.id);
      await apiClient.post(`/groups/${groupId}/invite`, { inviteeIds });

      const count = selectedUsers.length;
      showSuccess(
        'Invitations sent!',
        `${count} invitation${count !== 1 ? 's' : ''} sent${groupName ? ` to join "${groupName}"` : ''}.`
      );
      handleClose();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to send invitations. Please try again.';
      showError('Invite failed', message);
    } finally {
      setSubmitting(false);
    }
  }, [selectedUsers, groupId, groupName, showSuccess, showError, handleClose]);

  // Active user list based on tab
  const activeList = tab === 'following' ? following : searchResults;
  const isLoading = tab === 'following' ? loadingFollowing : searching;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={open => {
        if (!open) handleClose();
      }}
    >
      <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col gap-0 p-0 ">
        <DialogHeader className="px-5 pt-5 pb-4 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <UserPlus className="w-4 h-4 text-primary" />
            </div>
            <DialogTitle className="text-base font-semibold">
              Invite Friends{groupName ? ` to "${groupName}"` : ''}
            </DialogTitle>
          </div>
        </DialogHeader>

        <Separator />

        <div className="flex-1 flex flex-col min-h-0 px-5 pt-4 pb-0 gap-4 overflow-hidden">
          {/* Tabs */}
          <div className="flex bg-muted rounded-lg p-1 shrink-0">
            {(['following', 'search'] as Tab[]).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors capitalize
                  ${tab === t ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {t === 'following' ? 'Following' : 'Search People'}
              </button>
            ))}
          </div>

          {/* Search Input — shown in search tab */}
          {tab === 'search' && (
            <div className="relative shrink-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                autoFocus
                placeholder="Search by name or username…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

          {/* Selected users pills */}
          {selectedUsers.length > 0 && (
            <div className="flex flex-wrap gap-2 shrink-0">
              {selectedUsers.map(u => (
                <Badge
                  key={u.id}
                  variant="secondary"
                  className="flex items-center gap-1.5 pr-1.5 py-1 pl-2"
                >
                  <Avatar className="w-4 h-4">
                    <AvatarImage src={u.image} />
                    <AvatarFallback className="text-[8px]">{u.firstName?.[0]}</AvatarFallback>
                  </Avatar>
                  <span className="text-xs max-w-[80px] truncate">
                    {u.firstName} {u.lastName}
                  </span>
                  <button
                    onClick={() => handleRemoveSelected(u.id)}
                    className="ml-0.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}

          {/* User list */}
          <ScrollArea className="flex-1 -mx-1 min-h-0">
            <div className="px-1 pb-2 space-y-1">
              {isLoading ? (
                <div className="space-y-2 pt-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 animate-pulse">
                      <div className="w-10 h-10 rounded-full bg-muted shrink-0" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3.5 w-1/3 bg-muted rounded" />
                        <div className="h-3 w-1/4 bg-muted rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : followingError && tab === 'following' ? (
                <div className="flex flex-col items-center gap-2 py-10 text-center px-4">
                  <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                    <AlertCircle className="w-5 h-5 text-destructive" />
                  </div>
                  <p className="text-sm font-medium text-destructive">Failed to load</p>
                  <p className="text-xs text-muted-foreground">{followingError}</p>
                </div>
              ) : activeList.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-10 text-center px-4">
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                    {tab === 'search' && searchQuery.length >= 2 ? (
                      <Search className="w-5 h-5 text-muted-foreground/50" />
                    ) : (
                      <Users className="w-5 h-5 text-muted-foreground/50" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {tab === 'search' && searchQuery.length >= 2
                        ? 'No users found'
                        : tab === 'search'
                          ? 'Start typing to search'
                          : 'No one to invite'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {tab === 'search' && searchQuery.length >= 2
                        ? 'Try a different name or username'
                        : tab === 'search'
                          ? 'Search by name or username'
                          : 'Everyone you follow is already a member'}
                    </p>
                  </div>
                </div>
              ) : (
                activeList.map(u => (
                  <UserRow
                    key={u.id}
                    user={u}
                    selected={selectedIds.has(u.id)}
                    onToggle={handleToggle}
                  />
                ))
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-5 py-4 border-t border-border bg-muted/30">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {selectedUsers.length === 0
                ? 'No one selected'
                : `${selectedUsers.length} person${selectedUsers.length !== 1 ? 's' : ''} selected`}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleClose} disabled={submitting}>
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={selectedUsers.length === 0 || submitting}
                onClick={handleSendInvites}
                className="gap-1.5"
              >
                {submitting ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
                    Sending…
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    Send {selectedUsers.length > 0 ? `(${selectedUsers.length})` : ''} Invite
                    {selectedUsers.length !== 1 ? 's' : ''}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

InviteFriendsModal.displayName = 'InviteFriendsModal';
export default InviteFriendsModal;
