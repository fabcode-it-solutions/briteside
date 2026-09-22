'use client';

import React, { useCallback, useMemo, useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useSocialConversations } from '@/hooks/useSocialChat';
import { useSocialSocket } from '@/hooks/useSocialSocket';
import { useSocial } from '@/hooks/useSocial'; // Need this for getFollowing/searchUsers
import { useUserStore } from '@/stores/userStore';

import ConversationList from './ConversationList';
import MessageWindow from './MessageWindow';

import { useDynamicSearch } from '@/hooks/useSearch';
import { EventChat } from '@/components/events/chat/EventChat';
import { useEventChat } from '@/hooks/useEventChat';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { ArrowLeft } from 'lucide-react';

// ----------------------------------------------------------------------
// Types for Clarity (Adjust to match your actual SearchUser/SocialUser type)
// ----------------------------------------------------------------------
interface UserSuggestion {
  id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  image?: string;
}

// ----------------------------------------------------------------------
// Suggestion Item Component (Remains the same for readability)
// ----------------------------------------------------------------------

interface SuggestionItemProps {
  user: UserSuggestion;
  onSelect: (userId: string, userHint: UserSuggestion) => void;
}

const SuggestionItem: React.FC<SuggestionItemProps> = ({ user, onSelect }) => (
  <li
    key={user.id}
    className="flex items-center justify-between px-4 py-3 hover:bg-muted transition-colors duration-150 cursor-pointer"
    onClick={() => onSelect(user.id, user)}
  >
    <div className="flex items-center gap-3">
      {/* <Avatar className="h-10 w-10">
        {user.image ? (
          <AvatarImage src={user.image} alt={user.username} />
        ) : (
          <AvatarFallback>
            {`${(user.firstName?.[0] ?? '').toUpperCase()}${(user.lastName?.[0] ?? '').toUpperCase()}` ||
              (user.username?.[0] ?? '').toUpperCase()}
          </AvatarFallback>
        )}
      </Avatar> */}
      <div className="text-sm">
        <div className="font-medium text-foreground">
          {user.firstName} {user.lastName}
        </div>
        <div className="text-xs text-muted-foreground">@{user.username}</div>
      </div>
    </div>
    <button
      className="text-sm  text-primary dark:text-white hover: text-primary dark:text-white hover:underline px-2 py-1 rounded-md transition-colors"
      onClick={e => {
        e.stopPropagation();
        onSelect(user.id, user);
      }}
    >
      Message
    </button>
  </li>
);

// ----------------------------------------------------------------------
// Main Chatbox Component
// ----------------------------------------------------------------------

export const Chatbox: React.FC = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const selectedId = searchParams.get('conversationId');

  // Core Hooks
  useSocialSocket();
  const socialConversations = useSocialConversations();
  const { conversations, startConversation } = socialConversations;
  const { getFollowing, searchUsers } = useSocial();
  const { user } = useUserStore();
  const { chatAccessList } = useEventChat();
  const [activeTab, setActiveTab] = useState<'messages' | 'events'>('messages');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [eventQuery, setEventQuery] = useState<string>('');
  const [isMobile, setIsMobile] = useState(false);
  // Find selected event object
  const selectedEvent =
    activeTab === 'events' && selectedEventId && chatAccessList
      ? chatAccessList.find(evt => evt.id === selectedEventId)
      : null;
  // Search and UI State
  const [showSuggestions, setShowSuggestions] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [followingCache, setFollowingCache] = useState<UserSuggestion[] | null>(null);
  const autoSelectDoneRef = useRef(false);
  const pathname = usePathname();

  // 1. Logic to load following users (remains mostly the same)
  const loadFollowing = useCallback(async () => {
    if (!user?.id || followingCache !== null) return;
    try {
      const res = await getFollowing(user.id, 1);
      const formattedRes: UserSuggestion[] = (res || []).map(r => ({
        id: r.id,
        username: r.username,
        firstName: r.firstName,
        lastName: r.lastName,
        image: r.image,
      }));
      setFollowingCache(formattedRes);
    } catch (err) {
      console.error('Failed to load following users', err);
    }
  }, [getFollowing, user?.id, followingCache]);

  useEffect(() => {
    void loadFollowing();
  }, [loadFollowing]);

  useEffect(() => {
    const q = window.matchMedia('(max-width: 767px)');
    const handler = () => setIsMobile(q.matches);
    handler();
    q.addEventListener('change', handler);
    return () => q.removeEventListener('change', handler);
  }, []);

  // Auto-select first event only once when switching to Events tab
  useEffect(() => {
    if (
      activeTab === 'events' &&
      !autoSelectDoneRef.current &&
      !selectedEventId &&
      chatAccessList &&
      chatAccessList.length > 0 &&
      !isMobile
    ) {
      setSelectedEventId(chatAccessList[0].id);
      autoSelectDoneRef.current = true;
    }
  }, [activeTab, chatAccessList, isMobile]);

  // 2. Dynamic Fetcher Function for useDynamicSearch
  // This function performs the actual API call and applies the filtering logic.
  const fetchSocialUsers = useCallback(
    async (query: string): Promise<UserSuggestion[]> => {
      // If query is empty, return the cached following list
      if (!query && followingCache) {
        return followingCache;
      }
      if (!query && !followingCache) {
        // If cache is missing, trigger load and return empty for now,
        // or wait for loadFollowing to finish if blocking is desired.
        // For non-blocking behavior, we'll return the empty query state.
        return [];
      }

      try {
        const response = await searchUsers(query, 1);

        let results: UserSuggestion[] = response.map(r => ({
          id: r.id,
          username: r.username,
          firstName: r.firstName,
          lastName: r.lastName,
          image: r.image,
        }));

        // Filter search results to only include followed users if the cache exists
        if (followingCache) {
          const followedIds = new Set(followingCache.map(f => f.id));
          results = results.filter(r => followedIds.has(r.id));
        }

        return results;
      } catch (e) {
        console.error('Error during social user search', e);
        return [];
      }
    },
    [searchUsers, followingCache]
  );

  // 3. Using the Dynamic Search Hook
  const {
    query,
    setQuery,
    results: suggestions,
    loading: searching,
  } = useDynamicSearch<UserSuggestion>(fetchSocialUsers, {
    minLength: 2, // Set to 1 because empty query state is handled by the fetcher
    debounceDelay: 300,
  });

  // Effect for clicking outside to close suggestions (Same as before)
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Conversation selection handler (Same as before)
  const handleSelectConversation = useCallback(
    (id: string) => {
      const next = new URLSearchParams(searchParams?.toString() || '');
      next.set('conversationId', id);
      router.push(`/social/chatbox?${next.toString()}`);
    },
    [router, searchParams]
  );

  // User selection handler (Same as before)
  const handleSelectUser = useCallback(
    async (userId: string, userHint: UserSuggestion) => {
      try {
        const existing = conversations.find(
          c => c.secondUser?.id === userId || c.userAId === userId || c.userBId === userId
        );

        if (existing) {
          router.push(`/social/chatbox?conversationId=${existing.id}`);
        } else {
          const conv = await startConversation(userId, userHint);
          router.push(`/social/chatbox?conversationId=${conv.id}`);
        }

        setShowSuggestions(false);
        setQuery('');
      } catch (err) {
        console.error('Failed to start conversation', err);
      }
    },
    [startConversation, router, conversations, setQuery]
  );

  const selectedConversation = useMemo(
    () => conversations.find(c => c.id === selectedId) || null,
    [conversations, selectedId]
  );

  const showLeftPanelMobile = !(
    (activeTab === 'messages' && !!selectedConversation) ||
    (activeTab === 'events' && !!selectedEventId)
  );

  // --- Render ---

  return (
    <div className="p-1 md:px-8 h-screen relative flex flex-col mb-10 md:mb-0">
      {/* Tabs */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-2 bg-muted rounded-full p-1" role="tablist" aria-label="Chat tabs">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'messages'}
            tabIndex={activeTab === 'messages' ? 0 : -1}
            onClick={() => {
              setActiveTab('messages');
              if (isMobile) {
                const next = new URLSearchParams(searchParams?.toString() || '');
                next.delete('conversationId');
                router.push(`${pathname}?${next.toString()}`);
              }
            }}
            className={`flex items-center gap-2 px-5 py-2 rounded-full font-medium transition-all duration-200 outline-none
              ${
                activeTab === 'messages'
                  ? 'bg-primary text-primary-foreground shadow-lg'
                  : 'bg-transparent text-muted-foreground hover:bg-muted'
              }
              focus:ring-2 focus:ring-ring focus:ring-offset-2`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            Messages
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'events'}
            tabIndex={activeTab === 'events' ? 0 : -1}
            onClick={() => {
              setActiveTab('events');
              if (isMobile) {
                setSelectedEventId(null);
              }
            }}
            className={`flex items-center gap-2 px-5 py-2 rounded-full font-medium transition-all duration-200 outline-none
              ${
                activeTab === 'events'
                  ? 'bg-primary text-primary-foreground shadow-lg'
                  : 'bg-transparent text-muted-foreground hover:bg-muted'
              }
              focus:ring-2 focus:ring-ring focus:ring-offset-2`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M8 12h8M12 8v8" />
            </svg>
            Event Chats
          </button>
        </div>
        {activeTab === 'events' && (
          <div className="text-sm text-muted-foreground ml-4 hidden md:block">
            Select an event to open chat
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 flex-1 min-h-0 bg-card text-card-foreground shadow-sm rounded-xl overflow-hidden border border-input">
        {/* Left Panel (Messages or Events) */}
        <div
          className={`md:col-span-1 xl:col-span-1 border-r border-input min-h-0 ${
            showLeftPanelMobile ? 'flex flex-col' : 'hidden md:flex md:flex-col'
          }`}
        >
          {activeTab === 'messages' ? (
            <>
              {/* Search Bar */}
              <div className="p-4 border-b border-input relative" ref={containerRef}>
                <label htmlFor="chat-search" className="sr-only">
                  Search people you follow
                </label>
                <input
                  id="chat-search"
                  value={query}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={e => {
                    setQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  placeholder="Search people ...."
                  className="w-full px-4 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors"
                  aria-autocomplete="list"
                  aria-controls="chat-search-list"
                />

                {/* Suggestions Dropdown */}
                {showSuggestions && (
                  <div className="absolute z-20 left-0 right-0 top-full mt-2 mx-4 bg-card border border-input rounded-lg shadow-2xl max-w-full">
                    <ul id="chat-search-list" className="max-h-64 overflow-y-auto">
                      {searching && (
                        <li className="px-4 py-3 text-sm text-muted-foreground">Searching…</li>
                      )}
                      {!searching && suggestions.length === 0 && (
                        <li className="px-4 py-3 text-sm text-muted-foreground">No results</li>
                      )}
                      {!searching &&
                        suggestions.map(s => (
                          <SuggestionItem key={s.id} user={s} onSelect={handleSelectUser} />
                        ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Conversation List */}
              <div className="flex-1 min-h-0 overflow-y-auto">
                <ConversationList
                  conversations={conversations}
                  loading={socialConversations.loading}
                  error={socialConversations.error}
                  selectedId={selectedId}
                  hasMore={socialConversations.hasMore}
                  onLoadMore={socialConversations.loadMore}
                  onSelect={handleSelectConversation}
                />
              </div>
            </>
          ) : (
            // Events list
            <>
              <div className="p-4 border-b border-input">
                <label htmlFor="event-search" className="sr-only">
                  Search events
                </label>
                <input
                  id="event-search"
                  value={eventQuery}
                  onChange={e => setEventQuery(e.target.value)}
                  placeholder="Search events..."
                  className="w-full px-4 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors"
                />
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto">
                {chatAccessList == null ? (
                  <div className="p-4 text-sm text-muted-foreground">Loading events…</div>
                ) : chatAccessList.length === 0 ? (
                  <div className="p-4 text-sm text-muted-foreground">No events available</div>
                ) : (
                  <ul className="divide-y">
                    {chatAccessList
                      .filter(e => e.title.toLowerCase().includes(eventQuery.toLowerCase()))
                      .map(evt => (
                        <li
                          key={evt.id}
                          onClick={() => setSelectedEventId(evt.id)}
                          className={`p-3 cursor-pointer flex items-center gap-3 transition-all duration-150
                            hover:bg-muted focus:bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1
                            ${
                              selectedEventId === evt.id ? 'bg-muted border-l-4 border-primary' : ''
                            }`}
                          tabIndex={0}
                          role="option"
                          aria-selected={selectedEventId === evt.id}
                          title={
                            evt.description
                              ? evt.description.substring(0, 120) +
                                (evt.description.length > 120 ? '...' : '')
                              : ''
                          }
                        >
                          {/* Cover Image */}
                          {evt.coverImageUrl && (
                            <img
                              src={evt.coverImageUrl}
                              alt={evt.title}
                              className="w-12 h-12 object-cover rounded-md border border-input mr-2"
                            />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-foreground truncate">{evt.title}</div>
                            <div className="text-xs text-muted-foreground truncate">
                              {evt.startDate ? new Date(evt.startDate).toLocaleString() : ''}
                            </div>
                          </div>
                          <div className="flex flex-col items-end">
                            <span
                              className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                                evt.expired
                                  ? 'bg-destructive/20 text-destructive'
                                  : 'bg-primary/20 text-primary'
                              }`}
                            >
                              {evt.expired ? 'Expired' : 'Live'}
                            </span>
                          </div>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right Panel (Messages or Selected Event Chat) */}
        <div
          className={`md:col-span-2 xl:col-span-3 h-full min-h-0 ${
            showLeftPanelMobile ? 'hidden md:flex md:flex-col' : 'flex flex-col'
          }`}
        >
          {activeTab === 'messages' ? (
            selectedConversation ? (
              <MessageWindow
                conversationId={selectedConversation.id}
                receiverId={selectedConversation.secondUser?.id as string}
                receiverName={
                  `${selectedConversation.secondUser?.firstName ?? ''} ${selectedConversation.secondUser?.lastName ?? ''}`.trim() ||
                  undefined
                }
                receiver={selectedConversation.secondUser}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-muted">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-12 h-12  text-primary dark:text-white mb-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
                <h2 className="text-xl font-semibold text-foreground mb-2">Welcome to Chat</h2>
                <p className="text-muted-foreground max-w-xs">
                  Select a conversation from the left, or use the search bar to start a new message
                  with someone you follow.
                </p>
              </div>
            )
          ) : // Events tab right panel
          selectedEventId ? (
            <div className="flex-1 min-h-0 flex flex-col">
              <div className="md:hidden flex items-center px-3 py-2 border-b border-input bg-card">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedEventId(null);
                    setActiveTab('events');
                  }}
                  className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-muted transition-colors"
                  aria-label="Back to events"
                  title="Back to events"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span className="text-sm">Events</span>
                </button>
              </div>
              <div className="flex-1 min-h-0 p-4 overflow-y-auto">
                <EventChat
                  eventId={selectedEventId}
                  className="h-full"
                  expired={!!selectedEvent?.expired}
                />
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-muted">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-12 h-12  text-primary dark:text-white mb-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
              <h2 className="text-xl font-semibold text-foreground mb-2">Event Chats</h2>
              <p className="text-muted-foreground max-w-xs">
                Select an event from the left to join its chat and start the discussion.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chatbox;
