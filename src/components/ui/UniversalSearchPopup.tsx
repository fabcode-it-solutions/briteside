'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  Search,
  X,
  Users,
  Calendar,
  Layers,
  Loader2,
  ArrowRight,
  Star,
  Delete,
} from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';

import {
  useUniversalSearch,
  UniversalSearchUser,
  UniversalSearchEvent,
  UniversalSearchGroup,
  UniversalSearchTalent,
} from '@/hooks/useUniversalSearch';
import { Dialog, DialogContent, DialogTitle } from './Dialog';

// ── helpers ───────────────────────────────────────────────────────────────────

function initials(first?: string, last?: string) {
  return `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase() || '?';
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// ── Skeleton components ───────────────────────────────────────────────────────

function SectionHeaderSkeleton() {
  return (
    <div className="flex items-center gap-2 px-4 pt-3 pb-1">
      <div className="h-3.5 w-3.5 rounded bg-zinc-800 animate-pulse" />
      <div className="h-2.5 w-14 rounded bg-zinc-800 animate-pulse" />
      <div className="h-2.5 w-4 rounded bg-zinc-800 animate-pulse ml-auto" />
    </div>
  );
}

function UserRowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-4 py-2.5">
      <div className="h-8 w-8 flex-shrink-0 rounded-full bg-zinc-800 animate-pulse" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3 w-28 rounded bg-zinc-800 animate-pulse" />
        <div className="h-2.5 w-20 rounded bg-zinc-800 animate-pulse" />
      </div>
    </div>
  );
}

function EventRowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-4 py-2.5">
      <div className="h-8 w-12 flex-shrink-0 rounded bg-zinc-800 animate-pulse" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3 w-32 rounded bg-zinc-800 animate-pulse" />
        <div className="h-2.5 w-20 rounded bg-zinc-800 animate-pulse" />
      </div>
      <div className="h-5 w-10 flex-shrink-0 rounded bg-zinc-800 animate-pulse" />
    </div>
  );
}

function GroupRowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-4 py-2.5">
      <div className="h-8 w-8 flex-shrink-0 rounded-full bg-zinc-800 animate-pulse" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3 w-24 rounded bg-zinc-800 animate-pulse" />
        <div className="h-2.5 w-32 rounded bg-zinc-800 animate-pulse" />
      </div>
    </div>
  );
}

function SearchSkeleton() {
  return (
    <div className="pb-2">
      {/* Users skeleton */}
      <div>
        <SectionHeaderSkeleton />
        <UserRowSkeleton />
        <UserRowSkeleton />
        <UserRowSkeleton />
      </div>

      {/* Events skeleton */}
      <div>
        <SectionHeaderSkeleton />
        <EventRowSkeleton />
        <EventRowSkeleton />
      </div>

      {/* Groups skeleton */}
      <div>
        <SectionHeaderSkeleton />
        <GroupRowSkeleton />
        <GroupRowSkeleton />
      </div>

      {/* Footer skeleton */}
      <div className="border-t border-zinc-800/80 mt-2 px-4 py-3 flex justify-center">
        <div className="h-3 w-36 rounded bg-zinc-800 animate-pulse" />
      </div>
    </div>
  );
}

// ── Sub-section header ────────────────────────────────────────────────────────

function SectionHeader({
  icon,
  label,
  count,
}: {
  icon: React.ReactNode;
  label: string;
  count: number;
}) {
  return (
    <div className="flex items-center gap-2 px-4 pt-3 pb-1">
      <span className="text-zinc-500">{icon}</span>
      <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">{label}</span>
      <span className="ml-auto text-xs text-zinc-600">{count}</span>
    </div>
  );
}

// ── Result rows ───────────────────────────────────────────────────────────────

function UserRow({ user, onClose }: { user: UniversalSearchUser; onClose: () => void }) {
  const router = useRouter();
  return (
    <button
      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left"
      onClick={() => {
        router.push(`/profile/${user.username}`);
        onClose();
      }}
    >
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarImage src={user.image ?? undefined} alt={user.username} />
        <AvatarFallback className="text-xs bg-emerald-900/40 text-emerald-400 border border-emerald-800/50">
          {initials(user.firstName, user.lastName)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="text-sm font-medium text-zinc-100 truncate">
          {user.firstName} {user.lastName}
        </p>
        <p className="text-xs text-zinc-500 truncate">@{user.username}</p>
      </div>
    </button>
  );
}

function EventRow({ event, onClose }: { event: UniversalSearchEvent; onClose: () => void }) {
  const router = useRouter();
  const cover = event.coverImages?.[0];
  return (
    <button
      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left"
      onClick={() => {
        router.push(`/events/${event.slug}`);
        onClose();
      }}
    >
      <div className="h-8 w-12 flex-shrink-0 rounded overflow-hidden bg-zinc-800 relative">
        {cover ? (
          // <Image src={cover} alt={event.title} fill className="object-cover" />
          <img src={cover} alt={event.title} className="object-cover w-full h-full" />
        ) : (
          <div className="flex items-center justify-center h-full">
            <Calendar className="h-4 w-4 text-zinc-600" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-zinc-100 truncate">{event.title}</p>
        <p className="text-xs text-zinc-500">{formatDate(event.startDate)}</p>
      </div>
      <Badge
        variant="secondary"
        className="text-xs flex-shrink-0 bg-zinc-800 text-zinc-300 border-zinc-700"
      >
        {event.isFree ? 'Free' : 'Paid'}
      </Badge>
    </button>
  );
}

function GroupRow({ group, onClose }: { group: UniversalSearchGroup; onClose: () => void }) {
  const router = useRouter();
  return (
    <button
      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left"
      onClick={() => {
        router.push(`/groups/${group.slug}`);
        onClose();
      }}
    >
      <div className="h-8 w-8 flex-shrink-0 rounded-full overflow-hidden bg-zinc-800 relative">
        {group.coverImageUrl ? (
          <Image src={group.coverImageUrl} alt={group.name} fill className="object-cover" />
        ) : (
          <div className="flex items-center justify-center h-full">
            <Layers className="h-4 w-4 text-zinc-600" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-zinc-100 truncate">{group.name}</p>
        <p className="text-xs text-zinc-500 truncate">
          {group.memberCount} members{group.city ? ` · ${group.city}` : ''}
        </p>
      </div>
    </button>
  );
}

function TalentRow({ talent, onClose }: { talent: UniversalSearchTalent; onClose: () => void }) {
  const router = useRouter();
  return (
    <button
      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left"
      onClick={() => {
        router.push(`/talent/${talent.id}`);
        onClose();
      }}
    >
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarImage src={talent.user.profileImage ?? undefined} alt={talent.user.username} />
        <AvatarFallback className="text-xs bg-emerald-900/40 text-emerald-400 border border-emerald-800/50">
          {initials(talent.user.firstName, talent.user.lastName)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-zinc-100 truncate">
          {talent.user.firstName} {talent.user.lastName}
        </p>
        <p className="text-xs text-zinc-500 truncate">
          {talent.title} · {talent.category}
        </p>
      </div>
      {talent.rating && parseFloat(talent.rating) > 0 && (
        <div className="flex items-center gap-1 flex-shrink-0">
          <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
          <span className="text-xs text-zinc-400">{parseFloat(talent.rating).toFixed(1)}</span>
        </div>
      )}
    </button>
  );
}

// ── Main popup ────────────────────────────────────────────────────────────────

interface UniversalSearchPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const UniversalSearchPopup: React.FC<UniversalSearchPopupProps> = ({ isOpen, onClose }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { query, setQuery, results, loading, hasSearched, clearSearch, totalCount } =
    useUniversalSearch();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      clearSearch();
    }
  }, [isOpen, clearSearch]);

  const hasUsers = results.users.length > 0;
  const hasEvents = results.events.length > 0;
  const hasGroups = results.groups.length > 0;
  const hasTalents = results.talents.length > 0;
  const hasAnyResults = hasUsers || hasEvents || hasGroups || hasTalents;

  type Tab = 'people' | 'events' | 'groups' | 'talent';
  const [activeTab, setActiveTab] = useState<Tab>('people');

  useEffect(() => {
    if (hasUsers) setActiveTab('people');
    else if (hasEvents) setActiveTab('events');
    else if (hasGroups) setActiveTab('groups');
    else if (hasTalents) setActiveTab('talent');
  }, [hasUsers, hasEvents, hasGroups, hasTalents]);

  // Derived display states — mutually exclusive, skeleton always wins while loading
  const showSkeleton = loading;
  const showEmpty = !loading && !query && !hasSearched;
  const showNoResults = !loading && !!query && hasSearched && !hasAnyResults;
  const showResults = !loading && hasAnyResults;

  const handleViewAll = () => {
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      onClose();
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={open => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className="
    w-105 p-0
    bg-zinc-950 border border-zinc-800
    rounded-2xl shadow-2xl shadow-black/60
    flex flex-col
    min-h-[320px]      
    !max-h-[85vh]
    data-[state=open]:slide-in-from-top-2
    data-[state=closed]:slide-out-to-top-2
  "
        style={{ maxHeight: '85vh' }}
      >
        <DialogTitle className="sr-only">Universal Search</DialogTitle>
        <div className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800/80 flex-shrink-0">
          <Search className="h-4 w-4 text-zinc-500 flex-shrink-0" />
          <Input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search people, events, groups…"
            className="
              border-0 shadow-none focus-visible:ring-0 p-0
              text-sm text-zinc-100 placeholder:text-zinc-600
              bg-transparent
            "
          />
          {loading && <Loader2 className="h-4 w-4 text-zinc-600 animate-spin flex-shrink-0" />}
          {query && !loading && (
            <button
              onClick={clearSearch}
              className="text-zinc-600 hover:text-zinc-400 transition-colors flex-shrink-0"
            >
              <Delete className="h-5 w-5" />
            </button>
          )}
        </div>
        {showResults && (
          <div className="flex justify-center gap-1 pt-2 pb-0 border-b border-zinc-800/80 flex-shrink-0">
            {hasUsers && (
              <button
                onClick={() => setActiveTab('people')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-t transition-colors ${
                  activeTab === 'people'
                    ? 'text-emerald-400 border-b-2 border-emerald-500 -mb-px'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                People
                <span className="text-zinc-600">{results.meta.totals.users}</span>
              </button>
            )}
            {hasEvents && (
              <button
                onClick={() => setActiveTab('events')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-t transition-colors ${
                  activeTab === 'events'
                    ? 'text-emerald-400 border-b-2 border-emerald-500 -mb-px'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                Events
                <span className="text-zinc-600">{results.meta.totals.events}</span>
              </button>
            )}
            {hasGroups && (
              <button
                onClick={() => setActiveTab('groups')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-t transition-colors ${
                  activeTab === 'groups'
                    ? 'text-emerald-400 border-b-2 border-emerald-500 -mb-px'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                Groups
                <span className="text-zinc-600">{results.meta.totals.groups}</span>
              </button>
            )}
            {hasTalents && (
              <button
                onClick={() => setActiveTab('talent')}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-t transition-colors ${
                  activeTab === 'talent'
                    ? 'text-emerald-400 border-b-2 border-emerald-500 -mb-px'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Star className="h-3.5 w-3.5" />
                Talent
                <span className="text-zinc-600">{results.meta.totals.talents}</span>
              </button>
            )}
          </div>
        )}
        <div className="overflow-y-auto scrollbar-thin scrollbar-track-zinc-950 scrollbar-thumb-zinc-800">
          {showSkeleton && <SearchSkeleton />}
          {showEmpty && (
            <div className="flex flex-col items-center justify-center py-12 text-center px-6">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-3">
                <Search className="h-5 w-5 text-emerald-500" />
              </div>
              <p className="text-sm font-medium text-zinc-300">Search everything</p>
              <p className="text-xs text-zinc-600 mt-1">
                Find people, events, and groups across the platform
              </p>
            </div>
          )}
          {showNoResults && (
            <div className="flex flex-col items-center justify-center py-10 text-center px-6">
              <p className="text-sm font-medium text-zinc-300">No results found</p>
              <p className="text-xs text-zinc-600 mt-1">Try a different keyword</p>
            </div>
          )}
          {showResults && (
            <div className="py-1">
              {activeTab === 'people' &&
                results.users.map(u => <UserRow key={u.id} user={u} onClose={onClose} />)}
              {activeTab === 'events' &&
                results.events.map(e => <EventRow key={e.id} event={e} onClose={onClose} />)}
              {activeTab === 'groups' &&
                results.groups.map(g => <GroupRow key={g.id} group={g} onClose={onClose} />)}
              {activeTab === 'talent' &&
                results.talents.map(t => <TalentRow key={t.id} talent={t} onClose={onClose} />)}
            </div>
          )}
        </div>
        {/* Footer — only with real results
        {showResults && (
          <div className="border-t border-zinc-800/80 flex-shrink-0">
            <button
              onClick={handleViewAll}
              className="w-full flex items-center justify-center gap-2 py-3 text-sm font-medium text-emerald-500 hover:bg-emerald-500/5 transition-colors"
            >
              View all {totalCount} results
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )} */}
      </DialogContent>
    </Dialog>
  );
};

export default UniversalSearchPopup;
