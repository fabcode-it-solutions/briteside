'use client';

import React from 'react';
import { Discussion } from '@/types/group';
import { DiscussionCard } from './DiscussionCard';
import { DiscussionPagination } from '@/hooks/useGroups';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

// ─── Pagination ────────────────────────────────────────────────────────────────

function getPageRange(current: number, total: number, siblings = 1): (number | 'ellipsis')[] {
  if (total <= siblings * 2 + 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const left = Math.max(current - siblings, 1);
  const right = Math.min(current + siblings, total);

  const pages: (number | 'ellipsis')[] = [1];
  if (left > 2) pages.push('ellipsis');
  else for (let i = 2; i < left; i++) pages.push(i);
  for (let i = left; i <= right; i++) if (i !== 1 && i !== total) pages.push(i);
  if (right < total - 1) pages.push('ellipsis');
  else for (let i = right + 1; i < total; i++) pages.push(i);
  pages.push(total);
  return pages;
}

function Pagination({
  pagination,
  onPageChange,
}: {
  pagination: DiscussionPagination;
  onPageChange: (page: number) => void;
}) {
  const { page, totalPages } = pagination;
  if (!totalPages || totalPages < 2) return null;
  const range = getPageRange(page, totalPages);

  return (
    <div className="mt-6 flex flex-col items-center gap-2">
      <nav aria-label="Discussion pagination" className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="flex items-center gap-1 h-8 px-3 rounded-lg text-xs font-medium transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          style={{ color: '#94a3b8' }}
          onMouseEnter={e => {
            if (page !== 1) (e.currentTarget as HTMLElement).style.color = '#fff';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.color = '#94a3b8';
          }}
        >
          <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
            <path
              d="M9 11L5 7L9 3"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Prev
        </button>

        {range.map((p, idx) =>
          p === 'ellipsis' ? (
            <span
              key={`e-${idx}`}
              className="w-8 h-8 flex items-center justify-center text-xs select-none"
              style={{ color: '#475569' }}
            >
              ···
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              aria-current={p === page ? 'page' : undefined}
              className="w-8 h-8 rounded-lg text-xs font-medium transition-colors"
              style={p === page ? { background: '#10b981', color: '#000' } : { color: '#94a3b8' }}
              onMouseEnter={e => {
                if (p !== page) (e.currentTarget as HTMLElement).style.color = '#fff';
              }}
              onMouseLeave={e => {
                if (p !== page) (e.currentTarget as HTMLElement).style.color = '#94a3b8';
              }}
            >
              {p}
            </button>
          )
        )}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === totalPages}
          className="flex items-center gap-1 h-8 px-3 rounded-lg text-xs font-medium transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          style={{ color: '#94a3b8' }}
          onMouseEnter={e => {
            if (page !== totalPages) (e.currentTarget as HTMLElement).style.color = '#fff';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.color = '#94a3b8';
          }}
        >
          Next
          <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
            <path
              d="M5 3L9 7L5 11"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </nav>
    </div>
  );
}

// ─── DiscussionList ────────────────────────────────────────────────────────────

interface Props {
  discussions: Discussion[];
  currentUserId?: string | null;
  toggleLike: (id: string) => void;
  likingId?: string | null;
  onDeleteRequest: (id: string) => void;
  pagination: DiscussionPagination;
  onPageChange: (page: number) => void;
  isMember?: boolean;
  onReplyCountChange?: (discussionId: string, delta: number) => void;
  /** Role of the current user in this group — drives moderator UI in each card */
  currentUserRole?: string | null;
  onUpdateRequest?: (id: string, data: { title: string; content: string }) => Promise<void>;
}

export function DiscussionList({
  discussions,
  toggleLike,
  likingId,
  onDeleteRequest,
  pagination,
  onPageChange,
  onReplyCountChange,
  currentUserRole,
  onUpdateRequest,
}: Props) {
  const { user } = useAuth();
  const router = useRouter();

  console.log(currentUserRole, 'currentUserRole');
  if (!user && (!discussions || discussions.length === 0)) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3 border border-dashed rounded-lg">
        <span className="text-4xl">🔒</span>
        <h3 className="text-base font-semibold text-primary">Join the Conversation</h3>
        <p className="text-sm text-center max-w-lg" style={{ color: '#64748b' }}>
          You need to be logged in to view and participate in discussions. Sign in to connect, share
          ideas, and engage with the community.
        </p>
        <Button onClick={() => router.push('/login')}>Login to Continue</Button>
      </div>
    );
  }

  if (!discussions || discussions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3 border border-dashed rounded-lg">
        <span className="text-4xl">💬</span>
        <h3 className="text-base font-semibold text-primary">No discussions yet</h3>
        <p className="text-sm text-center max-w-xs" style={{ color: '#64748b' }}>
          Be the first to start a conversation! Share something with the group.
        </p>
      </div>
    );
  }

  return (
    <>
      {discussions.map(d => (
        <div key={d.id} className="mb-4">
          <DiscussionCard
            discussion={d}
            currentUserId={user?.id}
            toggleLike={toggleLike}
            likingId={likingId}
            onDeleteRequest={onDeleteRequest}
            onReplyCountChange={delta => onReplyCountChange?.(d.id, delta)}
            currentUserRole={currentUserRole}
            onUpdateRequest={onUpdateRequest}
          />
        </div>
      ))}

      <Pagination pagination={pagination} onPageChange={onPageChange} />
    </>
  );
}
