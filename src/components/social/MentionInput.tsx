'use client';

import React, {
  useState,
  useCallback,
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
  useMemo,
} from 'react';
import { useDynamicSearch } from '@/hooks/useSearch';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useAuth } from '@/contexts/AuthContext';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/PopOver';
import { EmojiPicker } from '@/components/ui/EmojiPickerNew';
import Image from 'next/image';
import LoadingSpinner from '@/components/social/LoadingSpinner';
import type { SearchUser } from '@/types/social';
import { Users } from 'lucide-react';
import { cn } from '@/lib/utils';

const UserItem = React.memo<{
  user: SearchUser;
  index: number;
  isSelected: boolean;
  onSelect: (user: SearchUser) => void;
}>(({ user, isSelected, onSelect }) => (
  <button
    type="button"
    onClick={e => {
      e.stopPropagation();
      onSelect(user);
    }}
    className={`w-full flex items-center space-x-3 p-2 rounded-lg hover:bg-accent transition-colors text-left ${
      isSelected ? 'bg-accent' : ''
    }`}
  >
    <div className="relative w-10 h-10 flex-shrink-0">
      {user.image ? (
        <Image
          src={user.image}
          alt={`${user.firstName} ${user.lastName}`}
          fill
          className="rounded-full object-cover"
          sizes="40px"
        />
      ) : (
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
          <span className=" text-primary dark:text-white font-semibold text-sm">
            {user.firstName[0]}
            {user.lastName[0]}
          </span>
        </div>
      )}
    </div>
    <div className="flex-1 min-w-0">
      <p className="font-medium text-sm truncate">
        {user.firstName} {user.lastName}
      </p>
      <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
    </div>
    <div className="flex items-center space-x-1 text-xs text-muted-foreground">
      <Users className="w-3 h-3" />
      <span>{user.followersCount}</span>
    </div>
  </button>
));

UserItem.displayName = 'UserItem';

interface MentionInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  onMentionedUsersChange?: (userIds: string[]) => void;
  placeholder?: string;
  maxLength?: number;
  inputMode?: 'input' | 'textarea';
  className?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  disabled?: boolean;
  showEmojiPicker?: boolean;
  emojiPickerSide?: 'top' | 'bottom' | 'left' | 'right';
  emojiPickerAlign?: 'start' | 'center' | 'end';
}

const MentionInput = forwardRef<HTMLInputElement | HTMLTextAreaElement, MentionInputProps>(
  (
    {
      value,
      onChange,
      onMentionedUsersChange,
      placeholder = 'Write a comment...',
      maxLength = 500,
      inputMode = 'input',
      className = '',
      onKeyDown,
      disabled = false,
      showEmojiPicker = false,
      emojiPickerSide = 'top',
      emojiPickerAlign = 'end',
    },
    ref
  ) => {
    const { searchUsers, getFollowers } = useSocialApi();
    const { user, isAuthenticated } = useAuth();

    // Explicitly type the internal ref
    const localInputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

    const [showMentions, setShowMentions] = useState(false);
    const [mentionQuery, setMentionQuery] = useState('');
    const [mentionStartPos, setMentionStartPos] = useState<number | null>(null);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [mentionedUsers, setMentionedUsers] = useState<Map<string, SearchUser>>(new Map());
    const [isTyping, setIsTyping] = useState(false);
    const prevValueRef = useRef<string>('');

    // Followers state (used when user types just '@')
    const [followers, setFollowers] = useState<SearchUser[]>([]);
    const [followersPage, setFollowersPage] = useState(1);
    const [hasMoreFollowers, setHasMoreFollowers] = useState(true);
    const [followersLoading, setFollowersLoading] = useState(false);
    const followersLoadingRef = useRef(false);
    const popoverContentRef = useRef<HTMLDivElement | null>(null);

    // Fix 1: Properly handle the imperative handle without 'any'
    useImperativeHandle(ref, () => localInputRef.current as HTMLInputElement & HTMLTextAreaElement);

    const fetchMentions = useCallback(
      async (query: string) => {
        const result = await searchUsers(query, 1, 10);
        return result.users;
      },
      [searchUsers]
    );

    const {
      query: searchQuery,
      setQuery: setSearchQuery,
      results: searchResults,
      loading: searchLoading,
    } = useDynamicSearch<SearchUser>(fetchMentions, {
      minLength: 3,
      debounceDelay: 600,
    });

    useEffect(() => {
      setIsTyping(mentionQuery !== searchQuery);
    }, [mentionQuery, searchQuery]);

    const parseMentions = useCallback((text: string): Set<string> => {
      const mentionRegex = /@(\w+)/g;
      const matches = text.matchAll(mentionRegex);
      const usernames = new Set<string>();
      for (const match of matches) {
        usernames.add(match[1]);
      }
      return usernames;
    }, []);

    useEffect(() => {
      if (prevValueRef.current === value) return;
      prevValueRef.current = value;

      const textUsernames = parseMentions(value);

      setMentionedUsers(prev => {
        const currentUsernames = new Set(prev.keys());
        const hasChanges =
          Array.from(textUsernames).some(u => !currentUsernames.has(u)) ||
          Array.from(currentUsernames).some(u => !textUsernames.has(u));

        if (!hasChanges) return prev;

        const updatedUsers = new Map(prev);
        currentUsernames.forEach(username => {
          if (!textUsernames.has(username)) {
            updatedUsers.delete(username);
          }
        });

        return updatedUsers;
      });
    }, [value, parseMentions]);

    useEffect(() => {
      if (onMentionedUsersChange) {
        const userIds = Array.from(mentionedUsers.values()).map(user => user.id);
        onMentionedUsersChange(userIds);
      }
    }, [mentionedUsers, onMentionedUsersChange]);

    const fetchFollowers = useCallback(
      async (page = 1) => {
        if (!isAuthenticated || !user?.username) return;
        if (followersLoadingRef.current) return;
        setFollowersLoading(true);
        followersLoadingRef.current = true;
        try {
          const res = await getFollowers(user.username, page, 20);
          const mapped: SearchUser[] = res.followers.map(f => ({
            id: f.id,
            username: f.username,
            firstName: f.firstName,
            lastName: f.lastName,
            image: f.image,
            bio: f.bio,
            followersCount: 0,
            followingCount: 0,
            postsCount: 0,
          }));

          setFollowers(prev => (page === 1 ? mapped : [...prev, ...mapped]));
          setFollowersPage(page);
          setHasMoreFollowers(res.hasMore);
        } catch (err) {
          console.error('Failed to fetch followers', err);
        } finally {
          setFollowersLoading(false);
          followersLoadingRef.current = false;
        }
      },
      [getFollowers, isAuthenticated, user]
    );

    useEffect(() => {
      if (showMentions && mentionQuery === '' && isAuthenticated && followers.length === 0) {
        fetchFollowers(1);
      }
    }, [showMentions, mentionQuery, isAuthenticated, fetchFollowers, followers.length]);

    const handlePopoverScroll = useCallback(
      (e: React.UIEvent<HTMLDivElement>) => {
        const el = e.currentTarget;
        const threshold = 120;
        if (el.scrollHeight - el.scrollTop - el.clientHeight < threshold) {
          if (hasMoreFollowers && !followersLoading) {
            fetchFollowers(followersPage + 1);
          }
        }
      },
      [hasMoreFollowers, followersLoading, fetchFollowers, followersPage]
    );

    useEffect(() => {
      if (!isAuthenticated) {
        setFollowers([]);
        setFollowersPage(1);
        setHasMoreFollowers(true);
      }
    }, [isAuthenticated]);

    useEffect(() => {
      setSelectedIndex(0);
    }, [mentionQuery, searchResults.length, followers.length]);

    const handleInputChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const newValue = e.target.value;
        onChange(newValue);

        const cursorPos = e.target.selectionStart || 0;
        const textBeforeCursor = newValue.substring(0, cursorPos);
        const lastAtPos = textBeforeCursor.lastIndexOf('@');

        if (lastAtPos !== -1) {
          const textAfterAt = textBeforeCursor.substring(lastAtPos + 1);
          if (!textAfterAt.includes(' ')) {
            setMentionQuery(textAfterAt);
            setMentionStartPos(lastAtPos);
            setSearchQuery(textAfterAt);
            setShowMentions(true);
            setSelectedIndex(0);
            return;
          }
        }

        setShowMentions(false);
        setMentionQuery('');
        setMentionStartPos(null);
      },
      [onChange, setSearchQuery]
    );

    const selectUser = useCallback(
      (user: SearchUser) => {
        if (mentionStartPos === null) return;

        const beforeMention = value.substring(0, mentionStartPos);
        const afterMention = value.substring(mentionStartPos + mentionQuery.length + 1);
        const newValue = `${beforeMention}@${user.username} ${afterMention}`;

        onChange(newValue);
        setMentionedUsers(prev => new Map(prev).set(user.username, user));
        setShowMentions(false);
        setMentionQuery('');
        setMentionStartPos(null);

        setTimeout(() => {
          if (localInputRef.current) {
            const newCursorPos = mentionStartPos + user.username.length + 2;
            localInputRef.current.focus();
            localInputRef.current.setSelectionRange(newCursorPos, newCursorPos);
          }
        }, 0);
      },
      [mentionStartPos, mentionQuery, value, onChange]
    );

    const resultsToShow = useMemo(() => {
      if (mentionQuery.length >= 3) return searchResults;
      if (mentionQuery === '' && isAuthenticated) return followers;
      return [];
    }, [mentionQuery, searchResults, followers, isAuthenticated]);

    const handleInternalKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (showMentions && resultsToShow.length > 0) {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => (prev + 1) % resultsToShow.length);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => (prev - 1 + resultsToShow.length) % resultsToShow.length);
          } else if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            selectUser(resultsToShow[selectedIndex]);
            return;
          } else if (e.key === 'Escape') {
            e.preventDefault();
            setShowMentions(false);
          }
        }
        onKeyDown?.(e);
      },
      [showMentions, resultsToShow, selectedIndex, selectUser, onKeyDown]
    );

    const handleEmojiSelect = useCallback(
      (emoji: string) => {
        const newValue = value + emoji;
        onChange(maxLength ? newValue.slice(0, maxLength) : newValue);
      },
      [value, onChange, maxLength]
    );

    // Common props without 'any'
    const baseProps = {
      value,
      onChange: handleInputChange,
      onKeyDown: handleInternalKeyDown,
      placeholder,
      maxLength,
      className,
      disabled,
      onClick: (e: React.MouseEvent) => e.stopPropagation(),
    };

    const showLoader = useMemo(
      () => isTyping || searchLoading || (mentionQuery === '' && followersLoading),
      [isTyping, searchLoading, mentionQuery, followersLoading]
    );

    return (
      <div className="relative w-full">
        <Popover open={showMentions} onOpenChange={setShowMentions}>
          <PopoverTrigger asChild>
            <div className="w-full">
              {inputMode === 'textarea' ? (
                <textarea
                  {...baseProps}
                  ref={localInputRef as React.RefObject<HTMLTextAreaElement>}
                  // className={cn('w-full bg-muted rounded-xl px-3 py-2 relative', showEmojiPicker && 'pr-10')}
                  className={cn(
                    'w-full rounded-xl px-3 py-2 relative',
                    'bg-muted',
                    showEmojiPicker && 'pr-10',
                    className
                  )}
                  rows={3}
                />
              ) : (
                <input
                  {...baseProps}
                  ref={localInputRef as React.RefObject<HTMLInputElement>}
                  type="text"
                  className={cn(className, showEmojiPicker && 'pr-10')}
                />
              )}
            </div>
          </PopoverTrigger>

          {showEmojiPicker && (
            <div className="absolute right-2 bottom-2">
              <EmojiPicker
                onEmojiSelect={handleEmojiSelect}
                side={emojiPickerSide}
                align={emojiPickerAlign}
              />
            </div>
          )}

          <PopoverContent
            ref={popoverContentRef}
            onScroll={handlePopoverScroll}
            className="w-80 p-2 max-h-80 overflow-y-auto"
            align="start"
            side="top"
            sideOffset={8}
            onOpenAutoFocus={e => e.preventDefault()}
          >
            {showLoader ? (
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner size="sm" />
                <span className="ml-2 text-sm text-muted-foreground">
                  {mentionQuery === '' && isAuthenticated
                    ? 'Loading followers...'
                    : 'Searching users...'}
                </span>
              </div>
            ) : resultsToShow.length > 0 ? (
              <div className="space-y-1">
                {resultsToShow.map((user, index) => (
                  <UserItem
                    key={user.id}
                    user={user}
                    index={index}
                    isSelected={index === selectedIndex}
                    onSelect={selectUser}
                  />
                ))}

                {mentionQuery === '' && followersLoading && (
                  <div className="flex justify-center py-2">
                    <LoadingSpinner size="sm" />
                  </div>
                )}
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-muted-foreground">
                <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>
                  {mentionQuery.length >= 3
                    ? 'No users found'
                    : mentionQuery === '' && isAuthenticated
                      ? 'No followers found'
                      : 'Type to search users...'}
                </p>
              </div>
            )}
          </PopoverContent>
        </Popover>
      </div>
    );
  }
);

MentionInput.displayName = 'MentionInput';
export default MentionInput;
