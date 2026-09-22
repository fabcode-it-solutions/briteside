'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import { X, BarChart2, Eye, Users } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { apiClient } from '@/lib/api-client';

interface PollResponse {
  pollId: string;
  pollType: 'poll' | 'quiz' | 'slider' | 'question';
  pollQuestion: string;
  pollMeta: Record<string, any>;
  response: { optionIndex?: number; value?: number; text?: string } | null;
  isCorrect: boolean | null;
  respondedAt: string;
}

interface Viewer {
  id: string;
  viewedAt: string;
  user: { id: string; username: string; firstName?: string; lastName?: string; image?: string };
  pollResponses: PollResponse[];
}

interface PollSummary {
  pollId: string;
  pollType: 'poll' | 'quiz' | 'slider' | 'question';
  pollQuestion: string;
  pollMeta: Record<string, any>;
  analytics: {
    total: number;
    average?: number | null;
    min?: number | null;
    max?: number | null;
    options?: { label: string; count: number; percentage: number; isCorrect?: boolean }[];
    answers?: { userId: string; text: string; createdAt: string }[];
    correctCount?: number;
  } | null;
}

interface StoryInsightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  storyId: string;
  polls?: any[] | null;
  viewsCount?: number;
  /** Called with the accurate count from the API so the parent button stays in sync */
  onViewsCountLoaded?: (count: number) => void;
}

function displayName(u: { firstName?: string; lastName?: string; username: string }) {
  return `${u.firstName ?? ''} ${u.lastName ?? ''}`.trim() || u.username;
}
function initials(u: { firstName?: string; lastName?: string; username: string }) {
  return (
    `${u.firstName?.[0] ?? ''}${u.lastName?.[0] ?? ''}`.toUpperCase() ||
    u.username[0]?.toUpperCase()
  );
}
function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
function pollTypeEmoji(type: string) {
  return type === 'poll' ? '📊' : type === 'quiz' ? '🧠' : type === 'slider' ? '🎚️' : '💬';
}
function formatResponse(pr: PollResponse): string {
  const { response, pollType, pollMeta, isCorrect } = pr;
  if (!response) return '—';
  if (pollType === 'poll' || pollType === 'quiz') {
    const idx = response.optionIndex;
    if (typeof idx === 'number') {
      const label = pollMeta?.options?.[idx] ?? `Option ${idx + 1}`;
      return pollType === 'quiz' ? (isCorrect ? `✅ ${label}` : `❌ ${label}`) : label;
    }
  }
  if (pollType === 'slider') return typeof response.value === 'number' ? `${response.value}%` : '—';
  if (pollType === 'question') return response.text || '—';
  return '—';
}

type Tab = 'viewers' | 'polls';

export default function StoryInsightsModal({
  isOpen,
  onClose,
  storyId,
  viewsCount = 0,
  onViewsCountLoaded,
}: StoryInsightsModalProps) {
  const [tab, setTab] = useState<Tab>('viewers');
  const [viewers, setViewers] = useState<Viewer[]>([]);
  const [pollSummaries, setPollSummaries] = useState<PollSummary[]>([]);
  // ── FIX: totalViewers starts from the passed prop, gets corrected by the API ──
  const [totalViewers, setTotalViewers] = useState(viewsCount);
  const [loading, setLoading] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Portal only works client-side
  useEffect(() => {
    setMounted(true);
  }, []);

  // Animate in and reset tab on every open
  useEffect(() => {
    if (isOpen) {
      setTab('viewers');
      setTotalViewers(viewsCount); // reset to prop while loading
      requestAnimationFrame(() => setAnimateIn(true));
    } else {
      setAnimateIn(false);
    }
  }, [isOpen, viewsCount]);

  // Fetch viewers + poll responses from the API
  useEffect(() => {
    if (!isOpen || !storyId) return;
    let active = true;
    setLoading(true);

    apiClient
      .get(`/social/stories/${storyId}/viewers`)
      .then((res: any) => {
        if (!active) return;
        setViewers(Array.isArray(res?.data?.viewers) ? res.data.viewers : []);
        setPollSummaries(Array.isArray(res?.data?.pollSummaries) ? res.data.pollSummaries : []);

        // ── FIX: use the real COUNT(*) from the DB, not the denormalized column ──
        // totalViewers = actual storyViews rows (always accurate)
        // viewsCount   = denormalized counter (can be stale/wrong)
        const accurateCount = res?.data?.totalViewers ?? viewsCount;
        setTotalViewers(accurateCount);

        // Propagate back to parent so the "X views" button also updates
        onViewsCountLoaded?.(accurateCount);
      })
      .catch(() => {
        if (active) {
          setViewers([]);
          setPollSummaries([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, storyId]);

  if (!isOpen || !mounted) return null;

  const hasPollData = pollSummaries.length > 0;
  const respondedCount = viewers.filter(v => v.pollResponses.length > 0).length;

  const content = (
    /*
     * Portalled to document.body — completely escapes the Radix Dialog
     * stacking context so close button and tabs work without any z-index fighting.
     */
    <div
      className="fixed inset-0 flex items-end justify-center"
      style={{
        zIndex: 9999,
        background: animateIn ? 'rgba(0,0,0,0.55)' : 'rgba(0,0,0,0)',
        transition: 'background 0.3s ease',
        backdropFilter: animateIn ? 'blur(4px)' : 'none',
      }}
      onMouseDown={onClose}
      onClick={onClose}
    >
      {/* Sheet — stops clicks from reaching the backdrop */}
      <div
        className="w-full max-w-lg bg-background rounded-t-3xl shadow-2xl overflow-hidden"
        style={{
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          transform: animateIn ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform 0.35s cubic-bezier(0.32,0.72,0,1)',
        }}
        onMouseDown={e => e.stopPropagation()}
        onClick={e => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b flex-shrink-0">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-primary" />
            <span className="font-semibold text-sm">Story Insights</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stats row — shows accurate counts from API */}
        <div className="grid grid-cols-3 gap-3 px-5 py-4 border-b flex-shrink-0">
          <StatCard
            icon={<Eye className="w-4 h-4" />}
            value={totalViewers}
            label="Views"
            color="text-blue-500"
            bg="bg-blue-500/10"
          />
          <StatCard
            icon={<Users className="w-4 h-4" />}
            value={viewers.length}
            label="Viewers"
            color="text-purple-500"
            bg="bg-purple-500/10"
          />
          <StatCard
            icon={<span className="text-base leading-none">💬</span>}
            value={respondedCount}
            label="Responded"
            color="text-green-500"
            bg="bg-green-500/10"
          />
        </div>

        {/* Tabs */}
        <div className="flex border-b flex-shrink-0">
          <button
            type="button"
            onClick={() => setTab('viewers')}
            className={`flex-1 flex items-center justify-center py-2.5 text-xs font-medium transition-colors border-b-2 ${
              tab === 'viewers'
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Eye className="w-3.5 h-3.5 mr-1.5" /> Viewers
          </button>
          {hasPollData && (
            <button
              type="button"
              onClick={() => setTab('polls')}
              className={`flex-1 flex items-center justify-center py-2.5 text-xs font-medium transition-colors border-b-2 ${
                tab === 'polls'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5 mr-1.5" /> Poll Results
            </button>
          )}
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">
          {tab === 'viewers' && (
            <div className="py-2">
              {loading ? (
                <ViewersSkeleton />
              ) : viewers.length === 0 ? (
                <EmptyState icon="👁" text="No viewers yet" />
              ) : (
                viewers.map(v => <ViewerRow key={v.id} viewer={v} />)
              )}
            </div>
          )}
          {tab === 'polls' && hasPollData && (
            <div className="py-3 px-5 space-y-5">
              {pollSummaries.map(poll => (
                <PollSummaryCard key={poll.pollId} poll={poll} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return ReactDOM.createPortal(content, document.body);
}

// ── ViewerRow ─────────────────────────────────────────────────────────────────

function ViewerRow({ viewer }: { viewer: Viewer }) {
  const [expanded, setExpanded] = useState(false);
  const hasResponses = viewer.pollResponses.length > 0;

  return (
    <div className="border-b border-border/40 last:border-0">
      <button
        type="button"
        className="w-full flex items-center gap-3 px-5 py-2.5 hover:bg-muted/40 transition-colors text-left"
        onClick={() => hasResponses && setExpanded(v => !v)}
      >
        <Avatar className="h-9 w-9 flex-shrink-0">
          {viewer.user.image && (
            <AvatarImage src={viewer.user.image} alt={displayName(viewer.user)} />
          )}
          <AvatarFallback className="text-xs">{initials(viewer.user)}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{displayName(viewer.user)}</p>
          <p className="text-xs text-muted-foreground">@{viewer.user.username}</p>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <span className="text-xs text-muted-foreground">{timeAgo(viewer.viewedAt)}</span>
          {hasResponses && (
            <span className="text-[10px] bg-primary/10  text-primary dark:text-white px-1.5 py-0.5 rounded-full font-medium">
              {viewer.pollResponses.length}{' '}
              {viewer.pollResponses.length === 1 ? 'response' : 'responses'}
            </span>
          )}
        </div>
        {hasResponses && (
          <span
            className="text-muted-foreground ml-1 text-xs transition-transform duration-200 inline-block"
            style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
          >
            ▾
          </span>
        )}
      </button>

      {expanded && hasResponses && (
        <div className="px-5 pb-3 space-y-2">
          {viewer.pollResponses.map(pr => (
            <div
              key={pr.pollId}
              className="flex items-start gap-2 bg-muted/30 rounded-xl px-3 py-2.5"
            >
              <span className="text-base flex-shrink-0 mt-0.5">{pollTypeEmoji(pr.pollType)}</span>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] text-muted-foreground truncate mb-0.5">
                  {pr.pollQuestion}
                </p>
                <p className="text-sm font-medium">{formatResponse(pr)}</p>
              </div>
              <span className="text-[10px] text-muted-foreground flex-shrink-0 mt-0.5">
                {timeAgo(pr.respondedAt)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── PollSummaryCard ───────────────────────────────────────────────────────────

function PollSummaryCard({ poll }: { poll: PollSummary }) {
  const a = poll.analytics;
  const total = a?.total ?? 0;

  return (
    <div className="rounded-2xl border border-border bg-muted/30 overflow-hidden">
      <div className="px-4 py-3 border-b border-border/50 flex items-center gap-2">
        <span className="text-base">{pollTypeEmoji(poll.pollType)}</span>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {poll.pollType}
          </p>
          <p className="text-sm font-medium truncate">{poll.pollQuestion}</p>
        </div>
        <span className="text-xs text-muted-foreground flex-shrink-0">
          {total} {total === 1 ? 'response' : 'responses'}
        </span>
      </div>
      <div className="px-4 py-3 space-y-2.5">
        {(poll.pollType === 'poll' || poll.pollType === 'quiz') &&
          a?.options &&
          a.options.map((opt, i) => {
            const isLeading = opt.percentage === Math.max(...a.options!.map(o => o.percentage));
            return (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium flex items-center gap-1">
                    {opt.label}
                    {opt.isCorrect && <span className="text-green-500 text-[10px]">✓ correct</span>}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {opt.count} · {opt.percentage}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${isLeading ? 'bg-primary' : 'bg-muted-foreground/40'}`}
                    style={{ width: `${opt.percentage}%` }}
                  />
                </div>
              </div>
            );
          })}

        {poll.pollType === 'slider' && a?.average != null && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Average response</span>
              <span className="font-semibold text-foreground">{Math.round(a.average)}%</span>
            </div>
            <div className="h-3 rounded-full bg-muted overflow-hidden relative">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${a.average}%`,
                  background: 'linear-gradient(to right, #f9a8d4, #ec4899)',
                }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white shadow border-2 border-pink-400"
                style={{ left: `${a.average}%` }}
              />
            </div>
            {a.min != null && a.max != null && (
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span>Min: {Math.round(a.min)}%</span>
                <span>Max: {Math.round(a.max)}%</span>
              </div>
            )}
          </div>
        )}

        {poll.pollType === 'question' && a?.answers && a.answers.length > 0 && (
          <div className="space-y-2">
            {a.answers.map((ans, i) => (
              <div
                key={i}
                className="bg-background rounded-xl px-3 py-2.5 border border-border/50 text-sm"
              >
                <p className="text-[11px] text-muted-foreground mb-0.5">{timeAgo(ans.createdAt)}</p>
                {ans.text}
              </div>
            ))}
          </div>
        )}

        {total === 0 && (
          <p className="text-xs text-muted-foreground text-center py-2">No responses yet</p>
        )}
      </div>
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function StatCard({
  icon,
  value,
  label,
  color,
  bg,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  color: string;
  bg: string;
}) {
  return (
    <div className={`flex items-center gap-2.5 rounded-xl p-3 ${bg}`}>
      <div className={color}>{icon}</div>
      <div>
        <p className={`text-xl font-bold ${color}`}>{value.toLocaleString()}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function ViewersSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 px-5 py-2.5 animate-pulse">
          <div className="h-9 w-9 rounded-full bg-muted flex-shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 w-32 bg-muted rounded" />
            <div className="h-2.5 w-20 bg-muted rounded" />
          </div>
          <div className="h-2.5 w-12 bg-muted rounded" />
        </div>
      ))}
    </>
  );
}

function EmptyState({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 gap-2">
      <span className="text-4xl">{icon}</span>
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
