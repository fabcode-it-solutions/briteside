'use client';

import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { EventChat } from '@/components/events/chat/EventChat';
import { useEventChat } from '@/hooks/useEventChat';

// ─── Types ────────────────────────────────────────────────────────────────────

interface EventChatTabProps {
  /**
   * When true the component is being rendered inside a 2-panel layout
   * (left list + right chat side by side). The component manages its own
   * mobile / desktop split internally, but the parent can pass this flag to
   * let the component know it is already inside a wider grid so it does NOT
   * render the outer grid wrapper itself.
   *
   * Default: false  →  component renders its own left+right grid.
   *
   * When the parent already provides the two-column grid you should instead
   * render <EventChatList> and <EventChatWindow> individually (also exported).
   */
  embeddedInGrid?: boolean;
}

// ─── EventChatList  (Left Panel) ─────────────────────────────────────────────

interface EventChatListProps {
  selectedEventId: string | null;
  onSelectEvent: (id: string) => void;
}

export const EventChatList: React.FC<EventChatListProps> = ({ selectedEventId, onSelectEvent }) => {
  const { chatAccessList } = useEventChat();
  const [eventQuery, setEventQuery] = useState('');

  const filtered =
    chatAccessList?.filter(e => e.title.toLowerCase().includes(eventQuery.toLowerCase())) ?? [];

  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="p-3 border-b border-input flex-shrink-0">
        <label htmlFor="event-list-search" className="sr-only">
          Search events
        </label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          <Input
            id="event-list-search"
            value={eventQuery}
            onChange={e => setEventQuery(e.target.value)}
            placeholder="Search events..."
            className="pl-10"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        {chatAccessList == null ? (
          <p className="p-4 text-sm text-muted-foreground animate-pulse text-center">
            Loading events…
          </p>
        ) : chatAccessList.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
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
              <circle cx="12" cy="12" r="10" />
              <path d="M8 12h8M12 8v8" />
            </svg>
            <p className="text-sm">No events available.</p>
          </div>
        ) : filtered.length === 0 ? (
          <p className="p-4 text-sm text-muted-foreground text-center">
            No events match your search.
          </p>
        ) : (
          <ul className="divide-y divide-input" role="listbox" aria-label="Event list">
            {filtered.map(evt => (
              <li
                key={evt.id}
                onClick={() => onSelectEvent(evt.id)}
                onKeyDown={e => e.key === 'Enter' && onSelectEvent(evt.id)}
                className={cn(
                  'p-3 cursor-pointer flex items-center gap-3 transition-all duration-150',
                  'hover:bg-muted focus:bg-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-inset',
                  selectedEventId === evt.id && 'bg-muted border-l-4 border-primary'
                )}
                tabIndex={0}
                role="option"
                aria-selected={selectedEventId === evt.id}
                title={
                  evt.description
                    ? evt.description.substring(0, 120) + (evt.description.length > 120 ? '…' : '')
                    : undefined
                }
              >
                {/* Cover image */}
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

                {/* Status badge */}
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
    </div>
  );
};

// ─── EventChatWindow  (Right Panel) ──────────────────────────────────────────

interface EventChatWindowProps {
  selectedEventId: string | null;
  /** Called when the user taps "Back" on mobile. */
  onBack: () => void;
}

export const EventChatWindow: React.FC<EventChatWindowProps> = ({ selectedEventId, onBack }) => {
  const { chatAccessList } = useEventChat();

  const selectedEvent = selectedEventId
    ? chatAccessList?.find(evt => evt.id === selectedEventId)
    : null;

  if (!selectedEventId) {
    return (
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
          <circle cx="12" cy="12" r="10" />
          <path d="M8 12h8M12 8v8" />
        </svg>
        <h2 className="text-xl font-semibold text-foreground mb-2">Event Chats</h2>
        <p className="text-muted-foreground max-w-xs">
          Select an event from the left to join its chat and start the discussion.
        </p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Mobile back button */}
      <div className="lg:hidden flex items-center px-3 py-2 border-b border-input bg-card flex-shrink-0">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-muted transition-colors"
          aria-label="Back to events list"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm font-medium">Events</span>
        </button>

        {/* Event title on mobile header */}
        {selectedEvent && (
          <span className="ml-3 text-sm font-semibold text-foreground truncate">
            {selectedEvent.title}
          </span>
        )}
      </div>

      {/* Chat */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4">
        <EventChat
          eventId={selectedEventId}
          className="h-full"
          expired={!!selectedEvent?.expired}
        />
      </div>
    </div>
  );
};

// ─── EventChatTab  (Full standalone component) ────────────────────────────────

/**
 * A fully self-contained Event Chat tab.
 *
 * Renders its own left (event list) + right (chat window) two-column layout
 * with mobile-responsive behaviour identical to the Chatbox component.
 *
 * Usage inside a parent that already owns a tab switcher:
 *
 *   <TabsContent value="event chat" className="mt-0 flex-1 min-h-0 flex flex-col overflow-hidden">
 *     <EventChatTab />
 *   </TabsContent>
 */
const EventChatTab: React.FC<EventChatTabProps> = ({ embeddedInGrid = false }) => {
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const autoSelectDoneRef = useRef(false);
  const { chatAccessList } = useEventChat();

  // On desktop, auto-select the first event the first time this tab mounts
  useEffect(() => {
    if (
      !autoSelectDoneRef.current &&
      !selectedEventId &&
      chatAccessList &&
      chatAccessList.length > 0 &&
      window.innerWidth >= 1024
    ) {
      setSelectedEventId(chatAccessList[0].id);
      autoSelectDoneRef.current = true;
    }
  }, [chatAccessList, selectedEventId]);

  // On mobile, hide the list once an event is selected
  const showList = !selectedEventId;

  const handleSelectEvent = (id: string) => {
    setSelectedEventId(id);
  };

  const handleBack = () => {
    setSelectedEventId(null);
  };

  if (embeddedInGrid) {
    // Parent supplies the two-column grid — just render list + window as fragments
    // (caller should place <EventChatList> and <EventChatWindow> individually)
    return null;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 h-full min-h-0 bg-card text-card-foreground rounded-xl overflow-hidden border border-input">
      {/* Left — event list */}
      <div
        className={cn(
          'lg:col-span-1 border-r border-input min-h-0',
          showList ? 'flex flex-col' : 'hidden lg:flex lg:flex-col'
        )}
      >
        <EventChatList selectedEventId={selectedEventId} onSelectEvent={handleSelectEvent} />
      </div>

      {/* Right — chat window */}
      <div
        className={cn(
          'lg:col-span-2 min-h-0',
          showList ? 'hidden lg:flex lg:flex-col' : 'flex flex-col'
        )}
      >
        <EventChatWindow selectedEventId={selectedEventId} onBack={handleBack} />
      </div>
    </div>
  );
};

export default EventChatTab;
