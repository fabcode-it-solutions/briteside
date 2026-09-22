'use client';

import { useEffect, useState, useCallback } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { ArrowLeft, Loader2, MessageCircle, RefreshCw } from 'lucide-react';
import { usePriorityMessage, ReceivedPriorityMessage } from '@/hooks/usePriorityMessage';
import { formatDistanceToNow } from 'date-fns';

interface PriorityInboxProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export const PriorityInbox = ({ selectedId, onSelect }: PriorityInboxProps) => {
  const { getReceivedMessages, loading } = usePriorityMessage();
  const [messages, setMessages] = useState<ReceivedPriorityMessage[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [fetched, setFetched] = useState(false);

  const fetchMessages = useCallback(
    async (p = 1) => {
      try {
        const res = await getReceivedMessages({ page: p, limit: 20 });
        if (p === 1) {
          setMessages(res.messages);
        } else {
          setMessages(prev => [...prev, ...res.messages]);
        }
        setHasMore(res.pagination.hasMore);
        setPage(p);
        setFetched(true);
      } catch {
        setFetched(true);
      }
    },
    [getReceivedMessages]
  );

  useEffect(() => {
    fetchMessages(1);
  }, []);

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
        <Button size="sm" variant="outline" onClick={() => fetchMessages(1)} className="gap-1.5">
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
        const isSelected = selectedId === msg.id;
        const preview = msg.subject || msg.messageContent || 'Priority message';

        return (
          <div
            key={msg.id}
            onClick={() => onSelect(msg.id)}
            className={cn(
              'flex items-center gap-3 p-3 hover:bg-muted cursor-pointer transition-colors',
              isSelected && 'bg-muted'
            )}
          >
            <Avatar className="h-12 w-12 flex-shrink-0">
              {msg.sender.image ? (
                <AvatarImage src={msg.sender.image} alt={senderName} />
              ) : (
                <AvatarFallback>
                  {`${msg.sender.firstName?.[0] ?? ''}${msg.sender.lastName?.[0] ?? ''}`.toUpperCase()}
                </AvatarFallback>
              )}
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-medium truncate text-sm">{senderName}</h3>
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 flex-shrink-0">
                  ${msg.amount}
                </Badge>
              </div>
              <p
                className={cn(
                  'text-xs truncate mt-0.5',
                  !msg.isSeen ? 'text-foreground font-semibold' : 'text-muted-foreground'
                )}
              >
                {preview}
              </p>
              {msg.paidAt && (
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {formatDistanceToNow(new Date(msg.paidAt), { addSuffix: true })}
                </p>
              )}
            </div>
            {!msg.isSeen && <div className="w-2.5 h-2.5 rounded-full bg-primary flex-shrink-0" />}
          </div>
        );
      })}

      {hasMore && (
        <button
          onClick={() => fetchMessages(page + 1)}
          disabled={loading}
          className="w-full py-2 text-sm  text-primary dark:text-white hover:underline disabled:opacity-50"
        >
          {loading ? 'Loading…' : 'Load more'}
        </button>
      )}
    </div>
  );
};

interface PriorityDetailProps {
  messageId: string | null;
  messages: ReceivedPriorityMessage[];
  onBack: () => void;
}

export const PriorityDetail = ({ messageId, messages, onBack }: PriorityDetailProps) => {
  const msg = messages.find(m => m.id === messageId) ?? null;

  if (!messageId || !msg) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-muted">
        <MessageCircle className="h-12 w-12  text-primary dark:text-white mb-4" />
        <h2 className="text-xl font-semibold mb-2">Priority Messages</h2>
        <p className="text-muted-foreground max-w-xs text-sm">
          Select a priority message from the list to read it.
        </p>
      </div>
    );
  }

  const senderName = `${msg.sender.firstName} ${msg.sender.lastName}`;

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

export const usePriorityInboxState = () => {
  const { getReceivedMessages, loading } = usePriorityMessage();
  const [messages, setMessages] = useState<ReceivedPriorityMessage[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [fetched, setFetched] = useState(false);

  const fetchMessages = useCallback(
    async (p = 1) => {
      try {
        const res = await getReceivedMessages({ page: p, limit: 20 });
        if (p === 1) {
          setMessages(res.messages);
        } else {
          setMessages(prev => [...prev, ...res.messages]);
        }
        setHasMore(res.pagination.hasMore);
        setPage(p);
        setFetched(true);
      } catch {
        setFetched(true);
      }
    },
    [getReceivedMessages]
  );

  const unreadCount = messages.filter(m => !m.isSeen).length;

  return { messages, loading, page, hasMore, fetched, fetchMessages, unreadCount };
};
