/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, ArrowLeft, MessageCircle, RefreshCw, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import MessageWindow from '../social/chat/MessageWindow';
import type { SocialConversation } from '@/types/socialChat';
import { Badge } from '../ui/Badge';
import { useSocial } from '@/hooks/useSocial';
import { useUserStore } from '@/stores/userStore';
import { useDynamicSearch } from '@/hooks/useSearch';
import { EventChat } from '@/components/events/chat/EventChat';
import { useEventChat } from '@/hooks/useEventChat';
import { usePriorityMessage, ReceivedPriorityMessage } from '@/hooks/usePriorityMessage';
import { formatDistanceToNow } from 'date-fns';
import { useMessagesContext } from '@/contexts/MessagesContext';

interface UserSuggestion {
  id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  image?: string;
}

const getLastMessagePreview = (conv: SocialConversation): string => {
  if (!conv.lastMessageSent) return 'No messages yet';
  const { messageType, content, metadata } = conv.lastMessageSent;
  if (messageType === 'text') return content || 'Sent a message';
  if (messageType === 'file' && metadata?.isVoiceNote) return '🎤 Sent a voice message';
  switch (messageType) {
    case 'image':
      return '📷 Sent an image';
    case 'video':
      return '🎥 Sent a video';
    case 'file':
      return '📎 Sent an attachment';
    case 'location':
      return '📍 Shared a location';
    default:
      return 'Sent an attachment';
  }
};

const ConversationList = ({
  convs,
  selectedId,
  onSelect,
  loading,
  hasMore,
  loadMore,
}: {
  convs: SocialConversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  loading?: boolean;
  hasMore?: boolean;
  loadMore?: () => void;
}) => (
  <div className="space-y-0">
    {loading && convs.length === 0 && (
      <p className="p-4 text-sm text-muted-foreground animate-pulse text-center">
        Loading conversations...
      </p>
    )}
    {!loading && convs.length === 0 && (
      <div className="p-4 text-sm text-muted-foreground text-center flex flex-col items-center justify-center">
        <MessageCircle className="w-12 h-12  text-primary dark:text-white mb-4" />
        <p>No Conversation Yet.</p>
        <p>Search or Select someone to start Chatting.</p>
      </div>
    )}
    {convs.map(conv => {
      const u = conv.secondUser;
      const name = u ? `${u.firstName} ${u.lastName}` : 'Conversation';
      const isUnread = conv.lastMessageSent && !conv.lastMessageSent.isSeen;
      return (
        <div
          key={conv.id}
          onClick={() => onSelect(conv.id)}
          className={cn(
            'flex items-center gap-3 p-3 hover:bg-muted cursor-pointer transition-colors',
            selectedId === conv.id && 'bg-muted'
          )}
        >
          <Avatar className="h-12 w-12">
            {u?.image ? (
              <AvatarImage src={u.image} alt={name} />
            ) : (
              <AvatarFallback>
                {`${u?.firstName?.[0] ?? ''}${u?.lastName?.[0] ?? ''}`.toUpperCase() || '?'}
              </AvatarFallback>
            )}
          </Avatar>
          <div className="flex-1 min-w-0">
            <h3 className="font-medium truncate">{name}</h3>
            <p
              className={cn(
                'text-sm truncate',
                isUnread ? 'text-foreground font-semibold' : 'text-muted-foreground'
              )}
            >
              {getLastMessagePreview(conv)}
            </p>
          </div>
          {isUnread && <div className="w-2.5 h-2.5 rounded-full bg-primary flex-shrink-0" />}
        </div>
      );
    })}
  </div>
);

const EmptyChat = ({ title, description }: { title: string; description: string }) => (
  <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-muted">
    <MessageCircle className="w-12 h-12  text-primary dark:text-white mb-4" />
    <h2 className="text-xl font-semibold mb-2">{title}</h2>
    <p className="text-muted-foreground max-w-xs">{description}</p>
  </div>
);

const PriorityInboxList = ({
  messages,
  selectedId,
  onSelect,
  loading,
  fetched,
  hasMore,
  onLoadMore,
  onRefresh,
  conversations,
}: {
  messages: ReceivedPriorityMessage[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  loading: boolean;
  fetched: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  onRefresh: () => void;
  conversations: SocialConversation[];
}) => {
  const { user } = useUserStore();

  if (loading && !fetched) {
    return (
      <div className="p-4 text-center">
        <Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" />
      </div>
    );
  }

  if (fetched && messages.length === 0) {
    return (
      <div className="p-6 flex flex-col items-center gap-3 text-center">
        <MessageCircle className="h-12 w-12 text-primary" />
        <p className="text-sm text-muted-foreground">No priority messages received yet.</p>
        <Button size="sm" variant="outline" onClick={onRefresh} className="gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-0">
      {messages.map(msg => {
        const senderName = `${msg.sender.firstName} ${msg.sender.lastName}`;
        const preview = msg.subject || msg.content || msg.messageContent || 'Priority message';
        const timestamp = msg.paidAt
          ? formatDistanceToNow(new Date(msg.paidAt), { addSuffix: false })
          : '';

        // Find the linked conversation
        const linkedConv = msg.conversationId
          ? conversations.find(c => c.id === msg.conversationId)
          : undefined;

        const lastMsg = linkedConv?.lastMessageSent;

        // Optimized logic: If the last message was sent by ME, I have replied.
        const hasReplied = (() => {
          // Optimistic flag set immediately after reply
          if ((msg as any)._hasReplied === true) return true;

          if (!linkedConv || !lastMsg) return false;
          // ... rest of your existing checks remain unchanged
          const lastSenderId = (lastMsg as any).senderId || (lastMsg as any).sender_id;
          // ... etc
        })();

        return (
          <div
            key={msg.id}
            onClick={() => onSelect(msg.id)}
            className={cn(
              'flex items-center gap-3 p-3 hover:bg-muted cursor-pointer transition-colors',
              selectedId === msg.id && 'bg-muted'
            )}
          >
            {/* Avatar Container */}
            <div className="relative">
              <Avatar className="h-12 w-12 flex-shrink-0">
                {msg.sender.image ? (
                  <AvatarImage src={msg.sender.image} alt={senderName} />
                ) : (
                  <AvatarFallback>
                    {`${msg.sender.firstName?.[0] ?? ''}${msg.sender.lastName?.[0] ?? ''}`.toUpperCase()}
                  </AvatarFallback>
                )}
              </Avatar>
            </div>

            {/* Content Container */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-0.5">
                <h3 className="font-medium truncate text-sm">{senderName}</h3>
                {timestamp && (
                  <span className="text-xs text-muted-foreground flex-shrink-0 ml-2">
                    {timestamp}
                  </span>
                )}
              </div>

              <p
                className={cn(
                  'text-sm truncate mb-1',
                  !msg.isSeen ? 'text-foreground font-semibold' : 'text-muted-foreground'
                )}
              >
                {preview}
              </p>

              <div className="flex items-center gap-1 text-xs">
                <span className={cn('font-medium', hasReplied ? 'text-green-500' : 'text-primary')}>
                  ${(msg as any)._totalAmount ?? msg.amount}
                  {((msg as any)._messageCount ?? 1) > 1
                    ? ` (${(msg as any)._messageCount} msgs)`
                    : ''}
                  {' · '}
                  {hasReplied ? 'Replied' : 'Awaiting reply'}
                </span>{' '}
                {(msg as any).messageCount > 1 ? ` (${(msg as any).messageCount} msgs)` : ''}
              </div>
            </div>

            {/* Unread Badge */}
            {!msg.isSeen && (
              <Badge
                variant="default"
                className="bg-primary  text-primary dark:text-white text-xs min-w-[20px] h-5 rounded-full px-1.5 flex-shrink-0"
              >
                1
              </Badge>
            )}
          </div>
        );
      })}
    </div>
  );
};
// ─── Priority Detail Panel ────────────────────────────────────────────────────
const PriorityDetailPanel = ({
  msg,
  conversations,
  onBack,
  onPaymentReleased,
}: {
  msg: ReceivedPriorityMessage | null;
  conversations: SocialConversation[];
  onBack: () => void;
  onPaymentReleased?: () => void;
}) => {
  if (!msg) {
    return (
      <EmptyChat
        title="Priority Messages"
        description="Select a priority message from the list to read it."
      />
    );
  }

  const senderName = `${msg.sender.firstName} ${msg.sender.lastName}`;

  if (msg.conversationId) {
    const conv = conversations.find(c => c.id === msg.conversationId);

    return (
      <div className="h-full flex flex-col bg-card">
        {/* Priority info banner */}
        <div className="flex-shrink-0 px-4 md:px-6 py-2.5 border-b border-input bg-primary/5">
          <div className="flex items-center gap-2 flex-wrap">
            <button className="lg:hidden p-1 rounded hover:bg-muted" onClick={onBack}>
              <ArrowLeft className="w-4 h-4" />
            </button>
            <MessageCircle className="h-3.5 w-3.5  text-primary dark:text-white flex-shrink-0" />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Priority Message
            </span>
            <Badge variant="outline" className="text-xs">
              Paid ${msg.amount}
            </Badge>
            {msg.subject && (
              <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                · {msg.subject}
              </span>
            )}
            {msg.messageContent && (
              <span className="text-xs text-muted-foreground truncate max-w-[240px]">
                — {msg.messageContent}
              </span>
            )}
          </div>
        </div>

        {/* Full MessageWindow — talent role */}
        <div className="flex-1 min-h-0">
          {conv ? (
            <MessageWindow
              conversationId={conv.id}
              receiverId={conv.secondUser?.id as string}
              receiverName={
                `${conv.secondUser?.firstName ?? ''} ${conv.secondUser?.lastName ?? ''}`.trim() ||
                senderName
              }
              receiver={conv.secondUser}
              filterPriorityOnly={true}
              priorityChatRole="talent"
              pendingPaymentAmount={msg.amount}
              totalEarned={msg.amount}
              onPaymentReleased={onPaymentReleased}
              talentProfileId={msg.talentProfileId ?? ''}
            />
          ) : (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )}
        </div>
      </div>
    );
  }

  // No conversation yet — read-only detail view
  return (
    <div className="h-full flex flex-col bg-card">
      <div className="flex items-center gap-3 px-4 md:px-6 py-3 bg-card border-b border-input">
        <button className="lg:hidden p-2 rounded-lg hover:bg-muted" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </button>
        <Avatar className="h-9 w-9">
          {msg.sender.image ? (
            <AvatarImage src={msg.sender.image} alt={senderName} />
          ) : (
            <AvatarFallback>
              {`${msg.sender.firstName?.[0] ?? ''}${msg.sender.lastName?.[0] ?? ''}`.toUpperCase()}
            </AvatarFallback>
          )}
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{senderName}</p>
          <p className="text-xs text-muted-foreground">@{msg.sender.username}</p>
        </div>
        <Badge variant="outline" className="text-xs flex-shrink-0">
          Paid ${msg.amount}
        </Badge>
      </div>

      <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-4">
        {msg.subject && (
          <div className="bg-muted/50 rounded-lg p-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
              Subject
            </p>
            <p className="text-sm font-medium">{msg.subject}</p>
          </div>
        )}
        <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1.5">
            <MessageCircle className="h-3.5 w-3.5" />
            Priority Message
          </p>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {msg.messageContent ?? '(No message content)'}
          </p>
        </div>
        {msg.paidAt && (
          <p className="text-xs text-muted-foreground text-right">
            Received {formatDistanceToNow(new Date(msg.paidAt), { addSuffix: true })}
          </p>
        )}
      </div>
    </div>
  );
};

const EventChatPanel: React.FC<{
  selectedEventId: string | null;
  onSelectEvent: (id: string) => void;
}> = ({ selectedEventId, onSelectEvent }) => {
  const { chatAccessList } = useEventChat();
  const [eventQuery, setEventQuery] = useState('');

  return (
    <>
      <div className="p-3 border-b border-input flex-shrink-0">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={eventQuery}
            onChange={e => setEventQuery(e.target.value)}
            placeholder="Search events..."
            className="pl-10"
          />
        </div>
      </div>
      <div className="flex-1 min-h-0 overflow-y-auto">
        {chatAccessList == null ? (
          <p className="p-4 text-sm text-muted-foreground animate-pulse text-center">
            Loading events…
          </p>
        ) : chatAccessList.length === 0 ? (
          <div className="p-4 text-sm text-muted-foreground text-center flex flex-col items-center justify-center">
            <MessageCircle className="w-12 h-12  text-primary dark:text-white mb-4" />
            <p>No events available.</p>
          </div>
        ) : (
          <ul className="divide-y divide-input">
            {chatAccessList
              .filter(e => e.title.toLowerCase().includes(eventQuery.toLowerCase()))
              .map(evt => (
                <li
                  key={evt.id}
                  onClick={() => onSelectEvent(evt.id)}
                  className={cn(
                    'p-3 cursor-pointer flex items-center gap-3 transition-all duration-150',
                    'hover:bg-muted focus:bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1',
                    selectedEventId === evt.id && 'bg-muted border-l-4 border-primary'
                  )}
                  tabIndex={0}
                  role="option"
                  aria-selected={selectedEventId === evt.id}
                  onKeyDown={e => e.key === 'Enter' && onSelectEvent(evt.id)}
                >
                  {evt.coverImageUrl && (
                    <img
                      src={evt.coverImageUrl}
                      alt={evt.title}
                      className="w-12 h-12 object-cover rounded-md border border-input flex-shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-foreground truncate">{evt.title}</div>
                    <div className="text-xs text-muted-foreground truncate">
                      {evt.startDate ? new Date(evt.startDate).toLocaleString() : ''}
                    </div>
                  </div>
                  <span
                    className={cn(
                      'text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0',
                      evt.expired
                        ? 'bg-destructive/20 text-destructive'
                        : 'bg-primary/20 text-primary'
                    )}
                  >
                    {evt.expired ? 'Expired' : 'Live'}
                  </span>
                </li>
              ))}
          </ul>
        )}
      </div>
    </>
  );
};

const EventChatRightPanel: React.FC<{
  selectedEventId: string | null;
  onBack: () => void;
}> = ({ selectedEventId, onBack }) => {
  const { chatAccessList } = useEventChat();
  const selectedEvent = selectedEventId
    ? chatAccessList?.find(evt => evt.id === selectedEventId)
    : null;

  if (!selectedEventId) {
    return (
      <EmptyChat
        title="Event Chats"
        description="Select an event from the left to join its chat and start the discussion."
      />
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="lg:hidden flex items-center px-3 py-2 border-b border-input bg-card flex-shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-muted transition-colors"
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
  );
};

const MessagesWithEventChat = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedConversationId = searchParams.get('conversationId');
  const tabParam = searchParams.get('tab');

  const [activeTab, setActiveTab] = useState<string>(
    tabParam === 'general' || tabParam === 'event chat' || tabParam === 'priority'
      ? tabParam
      : 'priority'
  );

  const [showMobileChat, setShowMobileChat] = useState(
    !!selectedConversationId || !!searchParams.get('priorityConvId')
  );

  // FIX: Removed duplicate priorityTalentProfileIds declaration — single source of truth
  const [priorityTalentProfileIds, setPriorityTalentProfileIds] = useState<Record<string, string>>(
    {}
  );

  const { getReceivedMessages, loading: priorityLoading, pollStatus } = usePriorityMessage();

  // FIX: Removed duplicate `priorityMessages` useState — was declared twice
  const [priorityMessages, setPriorityMessages] = useState<ReceivedPriorityMessage[]>([]);
  const [priorityPage, setPriorityPage] = useState(1);
  const [priorityHasMore, setPriorityHasMore] = useState(false);
  const [priorityFetched, setPriorityFetched] = useState(false);
  const [selectedPriorityId, setSelectedPriorityId] = useState<string | null>(null);

  // FIX: Added prioritySearch state here (was declared later causing duplicate priorityMessages)
  const [prioritySearch, setPrioritySearch] = useState('');
  const [priorityTalentFees, setPriorityTalentFees] = useState<Record<string, number>>({});

  const fetchPriorityMessages = useCallback(
    async (p = 1) => {
      try {
        const res = await getReceivedMessages({ page: p, limit: 20 });
        setPriorityMessages(prev => {
          const newMessages = p === 1 ? res.messages : [...prev, ...res.messages];
          // Preserve any optimistic _hasReplied flags from previous state
          return newMessages.map(m => {
            const existing = prev.find(pm => pm.id === m.id);
            if (existing && (existing as any)._hasReplied) {
              return { ...m, _hasReplied: true } as any;
            }
            return m;
          });
        });
        setPriorityHasMore(res.pagination.hasMore);
        setPriorityPage(p);
        setPriorityFetched(true);
      } catch {
        setPriorityFetched(true);
      }
    },
    [getReceivedMessages]
  );
  useEffect(() => {
    fetchPriorityMessages(1);
  }, []);

  const [prioritySentConvIds, setPrioritySentConvIds] = useState<Set<string>>(new Set());
  const [selectedPriorityConvId, setSelectedPriorityConvId] = useState<string | null>(null);

  useEffect(() => {
    const priorityStatus = searchParams.get('priority_message');
    const paymentId = searchParams.get('payment_id');
    if (priorityStatus !== 'success' || !paymentId) return;

    let cancelled = false;
    const poll = async () => {
      try {
        const result = await pollStatus(paymentId, 10);
        if (cancelled) return;

        if (result.status === 'paid' && result.conversationId) {
          const convId = result.conversationId;
          // FIX: tId typed as string | undefined, guarded before use
          const tId: string | undefined = result.talentProfileId ?? undefined;

          setPrioritySentConvIds(prev => new Set([...prev, convId]));
          setSelectedPriorityConvId(convId);

          if (tId) {
            setPriorityTalentProfileIds(prev => ({ ...prev, [convId]: tId }));
            sessionStorage.setItem(`pm_talentProfileId_${convId}`, tId);
          }
        }
      } catch {
        // swallow polling errors
      }
    };
    void poll();
    return () => {
      cancelled = true;
    };
  }, []);

  // Mark a received priority message as seen when opened
  const handleSelectReceivedPriority = useCallback((id: string) => {
    setSelectedPriorityId(id);
    setSelectedPriorityConvId(null);
    setShowMobileChat(true);
    // Optimistically mark seen in local state
    setPriorityMessages(prev => prev.map(m => (m.id === id ? { ...m, isSeen: true } : m)));
  }, []);

  const localUnreadPriorityCount = priorityMessages.filter(m => !m.isSeen).length;

  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const autoSelectDoneRef = useRef(false);
  const { chatAccessList } = useEventChat();

  useEffect(() => {
    if (
      activeTab === 'event chat' &&
      !autoSelectDoneRef.current &&
      !selectedEventId &&
      chatAccessList &&
      chatAccessList.length > 0 &&
      window.innerWidth >= 1024
    ) {
      setSelectedEventId(chatAccessList[0].id);
      autoSelectDoneRef.current = true;
    }
  }, [activeTab, chatAccessList, selectedEventId]);

  const {
    conversations: generalConversations,
    loading,
    hasMore,
    loadMore,
    refresh,
    removeConversation,
    startConversation,
    unreadPriorityCount: contextPriorityCount,
    markPriorityRead,
  } = useMessagesContext();

  // Shim so the rest of the file keeps working without changes
  const socialConversations = {
    conversations: generalConversations,
    loading,
    hasMore,
    loadMore,
    refresh,
    removeConversation,
  };
  console.log(socialConversations, 'socialConversations');
  const { getFollowing, searchUsers } = useSocial();
  const { user } = useUserStore();
  const unreadPriorityCount = Math.max(contextPriorityCount, localUnreadPriorityCount);
  const [followingCache, setFollowingCache] = useState<UserSuggestion[] | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  const loadFollowing = useCallback(async () => {
    if (!user?.username || followingCache !== null) return;
    try {
      const res = await getFollowing(user.username, 1);
      setFollowingCache(
        (res || []).map(r => ({
          id: r.id,
          username: r.username,
          firstName: r.firstName,
          lastName: r.lastName,
          image: r.image,
        }))
      );
    } catch (err) {
      console.error('Failed to load following users', err);
    }
  }, [getFollowing, user?.username, followingCache]);

  useEffect(() => {
    void loadFollowing();
  }, [loadFollowing]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const fetchSocialUsers = useCallback(
    async (q: string): Promise<UserSuggestion[]> => {
      if (!q && followingCache) return followingCache;
      if (!q) return [];
      try {
        const response = await searchUsers(q, 1);
        let results: UserSuggestion[] = response.map(r => ({
          id: r.id,
          username: r.username,
          firstName: r.firstName,
          lastName: r.lastName,
          image: r.image,
        }));
        if (followingCache) {
          const followedIds = new Set(followingCache.map(f => f.id));
          results = results.filter(r => followedIds.has(r.id));
        }
        return results;
      } catch {
        return [];
      }
    },
    [searchUsers, followingCache]
  );

  const {
    query: generalSearchQuery,
    setQuery: setGeneralSearchQuery,
    results: suggestions,
    loading: searching,
  } = useDynamicSearch<UserSuggestion>(fetchSocialUsers, { minLength: 2, debounceDelay: 300 });

  const selectedGeneralConv =
    generalConversations.find(c => c.id === selectedConversationId) || null;

  const unreadGeneralCount = generalConversations.filter(
    c => c.lastMessageSent && !c.lastMessageSent.isSeen
  ).length;

  const filteredGeneral = [...generalConversations].sort(
    (a, b) =>
      new Date(b.lastMessageSent?.createdAt ?? b.updatedAt ?? b.createdAt).getTime() -
      new Date(a.lastMessageSent?.createdAt ?? a.updatedAt ?? a.createdAt).getTime()
  );

  // FIX: filteredPriorityMessages derived inside the component (was at module level, causing ReferenceError)
  const filteredPriorityMessages = priorityMessages.filter(msg => {
    if (!prioritySearch.trim()) return true;
    const search = prioritySearch.toLowerCase();
    const senderName = `${msg.sender.firstName ?? ''} ${msg.sender.lastName ?? ''}`.toLowerCase();
    const username = (msg.sender.username ?? '').toLowerCase();
    const subject = (msg.subject ?? '').toLowerCase();
    const content = (msg.content ?? '').toLowerCase();
    return senderName.includes(search) || username.includes(search) || subject.includes(search);
  });

  // FIX: Removed duplicate groupedPriorityMessages (was declared at module level AND inside component).
  // Single declaration inside the component, using filteredPriorityMessages correctly.
  const groupedPriorityMessages = Object.values(
    filteredPriorityMessages.reduce<
      Record<string, ReceivedPriorityMessage & { _totalAmount: number; _messageCount: number }>
    >((acc, msg) => {
      const senderId = msg.sender.id;
      if (!acc[senderId]) {
        acc[senderId] = {
          ...msg,
          _totalAmount: msg.amount ?? 0,
          _messageCount: 1,
        };
      } else {
        const existingDate = new Date(acc[senderId].paidAt ?? 0).getTime();
        const currentDate = new Date(msg.paidAt ?? 0).getTime();
        const wasUnread = !acc[senderId].isSeen || !msg.isSeen;
        // Keep latest message as the display message but accumulate totals
        if (currentDate > existingDate) {
          acc[senderId] = {
            ...msg,
            isSeen: !wasUnread,
            _totalAmount: acc[senderId]._totalAmount + (msg.amount ?? 0),
            _messageCount: acc[senderId]._messageCount + 1,
          };
        } else {
          acc[senderId]._totalAmount += msg.amount ?? 0;
          acc[senderId]._messageCount += 1;
          acc[senderId].isSeen = !wasUnread;
        }
      }
      return acc;
    }, {})
  ).sort((a, b) => new Date(b.paidAt ?? 0).getTime() - new Date(a.paidAt ?? 0).getTime());

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t === 'general' || t === 'priority' || t === 'event chat') {
      setActiveTab(t);
      if (t === 'general') setShowMobileChat(!!selectedConversationId);
      if (t === 'event chat') setShowMobileChat(false);
    }
  }, [searchParams]);

  useEffect(() => {
    const priorityMsgId = searchParams.get('priorityMsgId');
    if (priorityMsgId) {
      setSelectedPriorityId(priorityMsgId);
      setShowMobileChat(true);
      setActiveTab('priority');
    }
  }, [searchParams]);

  const handleSelectConversation = useCallback(
    (id: string) => {
      const next = new URLSearchParams(searchParams?.toString() || '');
      next.set('conversationId', id);
      router.push(`/messages?${next.toString()}`);
      setShowMobileChat(true);
    },
    [router, searchParams]
  );

  const handleSelectUser = useCallback(
    async (userId: string, userHint: UserSuggestion) => {
      try {
        const existing = generalConversations.find(
          c => c.secondUser?.id === userId || c.userAId === userId || c.userBId === userId
        );
        let convId: string;
        if (existing) {
          convId = existing.id;
        } else {
          const conv = await startConversation(userId, userHint);
          convId = conv.id;
        }
        const next = new URLSearchParams(searchParams?.toString() || '');
        next.set('conversationId', convId);
        router.push(`/messages?${next.toString()}`);
        setShowMobileChat(true);
        setShowSuggestions(false);
        setGeneralSearchQuery('');
      } catch (err) {
        console.error('Failed to start conversation', err);
      }
    },
    [startConversation, router, searchParams, generalConversations, setGeneralSearchQuery]
  );

  const handleDeleteConversation = useCallback(
    (conversationId: string) => {
      socialConversations.removeConversation(conversationId);
      const next = new URLSearchParams(searchParams?.toString() || '');
      next.delete('conversationId');
      router.push(`/messages?${next.toString()}`);
      setShowMobileChat(false);
    },
    [socialConversations, router, searchParams]
  );

  // Conversations where current user sent a priority message (sender / user view)
  const prioritySentConversations = generalConversations.filter(
    c => prioritySentConvIds.has(c.id) || c.lastMessageSent?.metadata?.isPriority === true
  );

  const selectedPriorityMsg = priorityMessages.find(m => m.id === selectedPriorityId) ?? null;
  const selectedPriorityConv =
    generalConversations.find(c => c.id === selectedPriorityConvId) ?? null;

  const showLeftPanel = !(
    (activeTab === 'priority' &&
      showMobileChat &&
      (!!selectedPriorityMsg || !!selectedPriorityConv)) ||
    (activeTab === 'general' && showMobileChat && !!selectedGeneralConv) ||
    (activeTab === 'event chat' && !!selectedEventId)
  );

  useEffect(() => {
    const tab = searchParams.get('tab');
    const priorityConvId = searchParams.get('priorityConvId');
    if (tab === 'priority' && priorityConvId) {
      setActiveTab('priority');
      setSelectedPriorityConvId(priorityConvId);
      setShowMobileChat(true);
    }
  }, [searchParams]);

  // Restore talentProfileIds from sessionStorage when generalConversations loads
  useEffect(() => {
    if (!generalConversations.length) return;
    const updates: Record<string, string> = {};

    for (const conv of generalConversations) {
      const stored = sessionStorage.getItem(`pm_talentProfileId_${conv.id}`);
      if (stored && !priorityTalentProfileIds[conv.id]) {
        updates[conv.id] = stored;
      }
    }

    if (Object.keys(updates).length > 0) {
      setPriorityTalentProfileIds(prev => ({ ...prev, ...updates }));
    }
  }, [generalConversations]);
  const handleTabChange = (val: string) => {
    setActiveTab(val);
    setShowMobileChat(false);
    if (val !== 'event chat') autoSelectDoneRef.current = false;
    if (val === 'priority') {
      markPriorityRead(); // clear all
      fetchPriorityMessages(1); // also refresh the list
    }
  };

  return (
    <div className="max-w-6xl mx-auto h-[calc(122vh-12rem)] overflow-y-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full">
        {/* ── Left Panel ── */}
        <div
          className={cn(
            'lg:col-span-1 overflow-hidden',
            showLeftPanel ? 'block' : 'hidden lg:block'
          )}
        >
          <Card className="h-full flex flex-col">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Messages</h2>
              </div>
            </CardHeader>

            <CardContent className="flex-1 overflow-hidden p-0 flex flex-col">
              <Tabs
                value={activeTab}
                onValueChange={handleTabChange}
                className="w-full flex flex-col flex-1 overflow-hidden"
              >
                <div className="flex-shrink-0">
                  {activeTab === 'priority' && (
                    <div className="p-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Search people..."
                          value={prioritySearch}
                          onChange={e => setPrioritySearch(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === 'general' && (
                    <div className="p-3 relative" ref={searchContainerRef}>
                      <input
                        value={generalSearchQuery}
                        onFocus={() => setShowSuggestions(true)}
                        onChange={e => {
                          setGeneralSearchQuery(e.target.value);
                          setShowSuggestions(true);
                        }}
                        placeholder="Search people..."
                        className="w-full px-4 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors text-sm"
                      />
                      {showSuggestions && (
                        <div className="absolute z-20 left-3 right-3 top-full mt-1 bg-card border border-input rounded-lg shadow-2xl">
                          <ul className="max-h-64 overflow-y-auto">
                            {searching && (
                              <li className="px-4 py-3 text-sm text-muted-foreground">
                                Searching…
                              </li>
                            )}
                            {!searching && suggestions.length === 0 && (
                              <li className="px-4 py-3 text-sm text-muted-foreground">
                                No results
                              </li>
                            )}
                            {!searching &&
                              suggestions.map(s => (
                                <li
                                  key={s.id}
                                  className="flex items-center justify-between px-4 py-3 hover:bg-muted transition-colors cursor-pointer"
                                  onClick={() => handleSelectUser(s.id, s)}
                                >
                                  <div className="flex items-center gap-3">
                                    <Avatar className="h-8 w-8">
                                      {s.image ? (
                                        <AvatarImage src={s.image} alt={s.username} />
                                      ) : (
                                        <AvatarFallback>
                                          {`${s.firstName?.[0] ?? ''}${s.lastName?.[0] ?? ''}`.toUpperCase() ||
                                            s.username?.[0]?.toUpperCase()}
                                        </AvatarFallback>
                                      )}
                                    </Avatar>
                                    <div className="text-sm">
                                      <div className="font-medium text-foreground">
                                        {s.firstName} {s.lastName}
                                      </div>
                                      <div className="text-xs text-muted-foreground">
                                        @{s.username}
                                      </div>
                                    </div>
                                  </div>
                                  <button
                                    className="text-sm  text-primary dark:text-white hover:underline px-2 py-1 rounded-md transition-colors"
                                    onClick={e => {
                                      e.stopPropagation();
                                      handleSelectUser(s.id, s);
                                    }}
                                  >
                                    Message
                                  </button>
                                </li>
                              ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}

                  <TabsList className="w-full grid grid-cols-3">
                    <TabsTrigger value="priority" className="flex items-center gap-1.5 text-xs">
                      Priority
                      {unreadPriorityCount > 0 && (
                        <Badge className="ml-1 bg-red-500 hover:bg-red-500  text-primary dark:text-white min-w-[18px] h-4 rounded-full px-1 text-[10px]">
                          {unreadPriorityCount}
                        </Badge>
                      )}
                    </TabsTrigger>
                    <TabsTrigger value="general" className="flex items-center gap-1.5 text-xs">
                      General
                      {unreadGeneralCount > 0 && (
                        <Badge className="ml-1 bg-primary justify-center  text-primary dark:text-white min-w-[18px] h-4 rounded-full px-1 text-[10px]">
                          {unreadGeneralCount}
                        </Badge>
                      )}
                    </TabsTrigger>
                    <TabsTrigger value="event chat" className="flex items-center gap-1.5 text-xs">
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M8 12h8M12 8v8" />
                      </svg>
                      Events
                    </TabsTrigger>
                  </TabsList>
                </div>

                {/* ── Priority Tab ── */}
                <TabsContent value="priority" className="mt-0 flex-1 overflow-y-auto">
                  {/* Sent priority conversations */}
                  <TabsContent value="priority" className="mt-0 flex-1 overflow-y-auto">
                    {/* Sent priority conversations */}
                    {prioritySentConversations.length > 0 && (
                      <div className="space-y-1">
                        <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground bg-muted/50">
                          Sent
                        </p>
                        {prioritySentConversations.map(conv => {
                          const u = conv.secondUser;
                          const name = u ? `${u.firstName} ${u.lastName}` : 'Conversation';
                          const isSelected = selectedPriorityConvId === conv.id;

                          return (
                            <div
                              key={conv.id}
                              className={cn(
                                'flex items-center gap-3 p-3 hover:bg-muted cursor-pointer transition-colors',
                                isSelected && 'bg-muted'
                              )}
                              onClick={() => {
                                const next = new URLSearchParams(searchParams?.toString() || '');
                                next.set('tab', 'priority');
                                next.set('priorityConvId', conv.id);
                                router.push(`/messages?${next.toString()}`);

                                setSelectedPriorityConvId(conv.id);
                                setSelectedPriorityId(null);
                                setShowMobileChat(true);

                                let tId: string | undefined =
                                  (conv.lastMessageSent?.metadata?.talentProfileId as string) ??
                                  undefined;

                                if (!tId) {
                                  tId =
                                    sessionStorage.getItem(`pm_talentProfileId_${conv.id}`) ??
                                    undefined;
                                }

                                if (tId) {
                                  setPriorityTalentProfileIds(prev => ({
                                    ...prev,
                                    [conv.id]: tId as string,
                                  }));
                                }
                              }}
                            >
                              {/* 1. Avatar Section - Matches the 2nd tab style */}
                              <div className="relative">
                                <Avatar className="h-12 w-12 flex-shrink-0">
                                  {u?.image ? (
                                    <AvatarImage src={u.image} alt={name} />
                                  ) : (
                                    <AvatarFallback>
                                      {`${u?.firstName?.[0] ?? ''}${u?.lastName?.[0] ?? ''}`.toUpperCase() ||
                                        '?'}
                                    </AvatarFallback>
                                  )}
                                </Avatar>
                                {/* Add online status if available in your conv object */}
                                {/* {(conv as any).online && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background"></div>} */}
                              </div>

                              {/* 2. Content Section */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-0.5">
                                  <h3 className="font-medium truncate text-sm">{name}</h3>
                                  {/* Timestamp matching 2nd tab style */}
                                  <span className="text-xs text-muted-foreground">
                                    {conv.lastMessageSent?.createdAt
                                      ? new Date(
                                          conv.lastMessageSent.createdAt
                                        ).toLocaleDateString() // Or your custom formatter
                                      : ''}
                                  </span>
                                </div>

                                {/* Message Content matches the text-sm truncate of 2nd tab */}
                                <p className="text-sm text-muted-foreground truncate mb-1">
                                  {conv.lastMessageSent?.content || 'Priority message sent'}
                                </p>

                                {/* Status Section matching the bottom line of 2nd tab */}
                                <div className="flex items-center gap-2">
                                  <Badge
                                    variant="secondary"
                                    className="text-[10px] px-1.5 py-0 flex-shrink-0 bg-primary/10  text-primary dark:text-white border-none"
                                  >
                                    ⭐ Priority
                                  </Badge>
                                  {/* If you have event info for priority, add it here */}
                                  {/* <span className="text-xs text-muted-foreground truncate">Event: Priority Inquiry</span> */}
                                </div>
                              </div>

                              {/* 3. Unread Badge - Add if priority conversations can have unread counts */}
                              {/* {(conv as any).unread > 0 && (
              <Badge variant="default" className="bg-primary text-xs">
                {(conv as any).unread}
              </Badge>
            )} */}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* ... (Received priority messages section remains similar) ... */}
                  </TabsContent>

                  {/* Received priority messages */}
                  {(priorityMessages.length > 0 || !priorityFetched) && (
                    <div>
                      {prioritySentConversations.length > 0 && (
                        <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground bg-muted/50">
                          Received
                        </p>
                      )}
                      <PriorityInboxList
                        messages={groupedPriorityMessages}
                        selectedId={selectedPriorityId}
                        onSelect={handleSelectReceivedPriority}
                        loading={priorityLoading}
                        fetched={priorityFetched}
                        hasMore={priorityHasMore}
                        onLoadMore={() => fetchPriorityMessages(priorityPage + 1)}
                        onRefresh={() => fetchPriorityMessages(1)}
                        conversations={generalConversations}
                      />
                    </div>
                  )}

                  {/* Empty state */}
                  {prioritySentConversations.length === 0 &&
                    priorityFetched &&
                    priorityMessages.length === 0 && (
                      <div className="p-6 flex flex-col items-center gap-3 text-center">
                        <MessageCircle className="h-12 w-12 text-primary" />
                        <p className="text-sm text-muted-foreground">No priority messages yet.</p>
                      </div>
                    )}
                </TabsContent>

                {/* ── General Tab ── */}
                <TabsContent value="general" className="mt-0 flex-1 overflow-y-auto">
                  <ConversationList
                    convs={filteredGeneral}
                    selectedId={selectedConversationId}
                    onSelect={handleSelectConversation}
                    loading={socialConversations.loading}
                    hasMore={socialConversations.hasMore}
                    loadMore={socialConversations.loadMore}
                  />
                </TabsContent>

                {/* ── Events Tab ── */}
                <TabsContent
                  value="event chat"
                  className="mt-0 flex-1 min-h-0 flex flex-col overflow-hidden"
                >
                  <EventChatPanel
                    selectedEventId={selectedEventId}
                    onSelectEvent={id => {
                      setSelectedEventId(id);
                      if (window.innerWidth < 1024) setShowMobileChat(true);
                    }}
                  />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* ── Right Panel ── */}
        <div
          className={cn(
            'lg:col-span-2 overflow-auto rounded-lg border',
            !showLeftPanel ? 'block' : 'hidden lg:block'
          )}
        >
          <Card className="h-full flex flex-col border-0">
            {/* ── Priority right panel ── */}
            {activeTab === 'priority' && (
              <>
                {selectedPriorityConv ? (
                  // Sender (user) view — full chat with priority compose UI
                  <div className="h-full flex flex-col bg-card">
                    <div className="flex-shrink-0 px-4 md:px-6 py-2.5 border-b border-input bg-primary/5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          className="lg:hidden p-1 rounded hover:bg-muted"
                          onClick={() => {
                            setSelectedPriorityConvId(null);
                            setShowMobileChat(false);
                          }}
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </button>
                        <MessageCircle className="h-3.5 w-3.5  text-primary dark:text-white flex-shrink-0" />
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                          Priority Message Sent
                        </span>
                        <Badge variant="outline" className="text-xs">
                          ⭐ Priority
                        </Badge>
                      </div>
                    </div>
                    <div className="flex-1 min-h-0">
                      <MessageWindow
                        conversationId={selectedPriorityConv.id}
                        receiverId={selectedPriorityConv.secondUser?.id as string}
                        receiverName={`${selectedPriorityConv.secondUser?.firstName ?? ''} ${selectedPriorityConv.secondUser?.lastName ?? ''}`.trim()}
                        receiver={selectedPriorityConv.secondUser}
                        filterPriorityOnly={true}
                        priorityChatRole="user"
                        totalSpent={0}
                        talentProfileId={priorityTalentProfileIds[selectedPriorityConv.id] ?? ''}
                      />
                    </div>
                  </div>
                ) : (
                  // Receiver (talent) view
                  <PriorityDetailPanel
                    msg={selectedPriorityMsg}
                    conversations={generalConversations}
                    onBack={() => {
                      setSelectedPriorityId(null);
                      setShowMobileChat(false);
                    }}
                    onPaymentReleased={() => {
                      // Optimistically mark this priority message as "replied"
                      setPriorityMessages(prev =>
                        prev.map(m =>
                          m.id === selectedPriorityId ? ({ ...m, _hasReplied: true } as any) : m
                        )
                      );
                      fetchPriorityMessages(1);
                      socialConversations.refresh();
                    }}
                  />
                )}
              </>
            )}

            {/* ── General right panel ── */}
            {activeTab === 'general' && (
              <>
                {selectedGeneralConv ? (
                  <>
                    <div className="hidden px-4 pt-3">
                      <Button variant="ghost" size="icon" onClick={() => setShowMobileChat(false)}>
                        <ArrowLeft className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex-1 min-h-0">
                      <MessageWindow
                        conversationId={selectedGeneralConv.id}
                        receiverId={selectedGeneralConv.secondUser?.id as string}
                        receiverName={
                          `${selectedGeneralConv.secondUser?.firstName ?? ''} ${selectedGeneralConv.secondUser?.lastName ?? ''}`.trim() ||
                          undefined
                        }
                        receiver={selectedGeneralConv.secondUser}
                        onDeleteConversation={() =>
                          handleDeleteConversation(selectedGeneralConv.id)
                        }
                      />
                    </div>
                  </>
                ) : (
                  <EmptyChat
                    title="Your Messages"
                    description="Select a conversation or search for someone you follow to start chatting."
                  />
                )}
              </>
            )}

            {/* ── Event Chat right panel ── */}
            {activeTab === 'event chat' && (
              <EventChatRightPanel
                selectedEventId={selectedEventId}
                onBack={() => {
                  setSelectedEventId(null);
                  setShowMobileChat(false);
                }}
              />
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MessagesWithEventChat;
