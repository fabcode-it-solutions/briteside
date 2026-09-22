/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  Heart,
  MessageSquare,
  Share2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Eye,
  BarChart2,
  Users,
  ArrowLeft,
} from 'lucide-react';

import { useAuth } from '@/contexts/AuthContext';
import { StoryPollData } from './StickerWidget';
import { Dialog, DialogContent } from '@/components/ui/Dialog';
import { StoryMediaWrapper } from '../StoriesRow';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { ReadMore } from '@/components/ui/ReadMore';
import { Button } from '@/components/ui/Button';
import InlineComments from '../InlineComments';
import ShareModal from '../ShareModal';
import { Post } from '@/types/social';
import { apiClient } from '@/lib/api-client';

// ── Types ─────────────────────────────────────────────────────────────────────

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

// ── Helpers ───────────────────────────────────────────────────────────────────

function dn(u?: any) {
  return `${u?.firstName ?? ''} ${u?.lastName ?? ''}`.trim() || u?.username || '';
}
function di(u?: any) {
  return (
    `${u?.firstName?.[0] ?? ''}${u?.lastName?.[0] ?? ''}`.toUpperCase() ||
    u?.username?.[0]?.toUpperCase() ||
    '?'
  );
}
function timeAgo(d: string) {
  const m = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
function pollEmoji(t: string) {
  return t === 'poll' ? '📊' : t === 'quiz' ? '🧠' : t === 'slider' ? '🎚️' : '💬';
}
function fmtResp(pr: PollResponse) {
  const { response: r, pollType: t, pollMeta: m, isCorrect: c } = pr;
  if (!r) return '—';
  if (t === 'poll' || t === 'quiz') {
    const i = r.optionIndex;
    if (typeof i === 'number') {
      const l = m?.options?.[i] ?? `Option ${i + 1}`;
      return t === 'quiz' ? (c ? `✅ ${l}` : `❌ ${l}`) : l;
    }
  }
  if (t === 'slider') return typeof r.value === 'number' ? `${r.value}%` : '—';
  if (t === 'question') return r.text || '—';
  return '—';
}
function getPollsForStory(post: any): StoryPollData[] {
  if (Array.isArray(post?.polls) && post.polls.length > 0) return post.polls;
  if (Array.isArray(post?.storyPolls)) {
    const f = (post.storyPolls as any[]).flat();
    if (f.length) return f;
  }
  if (post?.poll?.id) return [post.poll];
  return [];
}

// ── InsightsPanel — inside Dialog, no portal ─────────────────────────────────

function InsightsPanel({
  storyId,
  viewsCount,
  onClose,
  onViewsCountLoaded,
}: {
  storyId: string;
  viewsCount: number;
  onClose: () => void;
  onViewsCountLoaded: (n: number) => void;
}) {
  const [tab, setTab] = useState<'viewers' | 'polls'>('viewers');
  const [viewers, setViewers] = useState<Viewer[]>([]);
  const [polls, setPolls] = useState<PollSummary[]>([]);
  const [total, setTotal] = useState(viewsCount);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ok = true;
    setLoading(true);
    apiClient
      .get(`/social/stories/${storyId}/viewers`)
      .then((res: any) => {
        if (!ok) return;
        setViewers(Array.isArray(res?.data?.viewers) ? res.data.viewers : []);
        setPolls(Array.isArray(res?.data?.pollSummaries) ? res.data.pollSummaries : []);
        const c = res?.data?.totalViewers ?? viewsCount;
        setTotal(c);
        onViewsCountLoaded(c);
      })
      .catch(() => {
        if (ok) {
          setViewers([]);
          setPolls([]);
        }
      })
      .finally(() => {
        if (ok) setLoading(false);
      });
    return () => {
      ok = false;
    };
  }, [storyId]);

  const responded = viewers.filter(v => v.pollResponses.length > 0).length;

  return (
    <div className="absolute inset-0 bg-background flex flex-col z-50 rounded-lg overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-3 border-b flex-shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-full hover:bg-muted transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <BarChart2 className="w-4 h-4 text-primary" />
        <span className="font-semibold text-sm flex-1">Story Insights</span>
      </div>

      <div className="grid grid-cols-3 gap-3 px-5 py-4 border-b flex-shrink-0">
        <SC
          icon={<Eye className="w-4 h-4" />}
          value={total}
          label="Views"
          color="text-blue-500"
          bg="bg-blue-500/10"
        />
        <SC
          icon={<Users className="w-4 h-4" />}
          value={viewers.length}
          label="Viewers"
          color="text-purple-500"
          bg="bg-purple-500/10"
        />
        <SC
          icon={<span className="text-base leading-none">💬</span>}
          value={responded}
          label="Responded"
          color="text-green-500"
          bg="bg-green-500/10"
        />
      </div>

      <div className="flex border-b flex-shrink-0">
        <button
          type="button"
          onClick={() => setTab('viewers')}
          className={`flex-1 flex items-center justify-center py-2.5 text-xs font-medium border-b-2 transition-colors ${tab === 'viewers' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
        >
          <Eye className="w-3.5 h-3.5 mr-1.5" /> Viewers
        </button>
        {polls.length > 0 && (
          <button
            type="button"
            onClick={() => setTab('polls')}
            className={`flex-1 flex items-center justify-center py-2.5 text-xs font-medium border-b-2 transition-colors ${tab === 'polls' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}
          >
            <BarChart2 className="w-3.5 h-3.5 mr-1.5" /> Poll Results
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {tab === 'viewers' && (
          <div className="py-2">
            {loading ? (
              <VSkele />
            ) : viewers.length === 0 ? (
              <Empty icon="👁" text="No viewers yet" />
            ) : (
              viewers.map(v => <VRow key={v.id} viewer={v} />)
            )}
          </div>
        )}
        {tab === 'polls' && polls.length > 0 && (
          <div className="py-3 px-5 space-y-5">
            {polls.map(p => (
              <PCard key={p.pollId} poll={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function VRow({ viewer: v }: { viewer: Viewer }) {
  const [exp, setExp] = useState(false);
  const has = v.pollResponses.length > 0;
  return (
    <div className="border-b border-border/40 last:border-0">
      <button
        type="button"
        className="w-full flex items-center gap-3 px-5 py-2.5 hover:bg-muted/40 transition-colors text-left"
        onClick={() => has && setExp(x => !x)}
      >
        <Avatar className="h-9 w-9 flex-shrink-0">
          {v.user.image && <AvatarImage src={v.user.image} alt={dn(v.user)} />}
          <AvatarFallback className="text-xs">{di(v.user)}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{dn(v.user)}</p>
          <p className="text-xs text-muted-foreground">@{v.user.username}</p>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <span className="text-xs text-muted-foreground">{timeAgo(v.viewedAt)}</span>
          {has && (
            <span className="text-[10px] bg-primary/10  text-primary dark:text-white px-1.5 py-0.5 rounded-full font-medium">
              {v.pollResponses.length} {v.pollResponses.length === 1 ? 'response' : 'responses'}
            </span>
          )}
        </div>
        {has && (
          <span
            className="text-muted-foreground ml-1 text-xs inline-block"
            style={{
              transform: exp ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s',
            }}
          >
            ▾
          </span>
        )}
      </button>
      {exp && has && (
        <div className="px-5 pb-3 space-y-2">
          {v.pollResponses.map(pr => (
            <div
              key={pr.pollId}
              className="flex items-start gap-2 bg-muted/30 rounded-xl px-3 py-2.5"
            >
              <span className="text-base flex-shrink-0 mt-0.5">{pollEmoji(pr.pollType)}</span>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] text-muted-foreground truncate mb-0.5">
                  {pr.pollQuestion}
                </p>
                <p className="text-sm font-medium">{fmtResp(pr)}</p>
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

function PCard({ poll: p }: { poll: PollSummary }) {
  const a = p.analytics;
  const total = a?.total ?? 0;
  return (
    <div className="rounded-2xl border border-border bg-muted/30 overflow-hidden">
      <div className="px-4 py-3 border-b border-border/50 flex items-center gap-2">
        <span className="text-base">{pollEmoji(p.pollType)}</span>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {p.pollType}
          </p>
          <p className="text-sm font-medium truncate">{p.pollQuestion}</p>
        </div>
        <span className="text-xs text-muted-foreground flex-shrink-0">
          {total} {total === 1 ? 'response' : 'responses'}
        </span>
      </div>
      <div className="px-4 py-3 space-y-2.5">
        {(p.pollType === 'poll' || p.pollType === 'quiz') &&
          a?.options?.map((o, i) => {
            const lead = o.percentage === Math.max(...a.options!.map(x => x.percentage));
            return (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium flex items-center gap-1">
                    {o.label}
                    {o.isCorrect && <span className="text-green-500 text-[10px]">✓ correct</span>}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {o.count} · {o.percentage}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${lead ? 'bg-primary' : 'bg-muted-foreground/40'}`}
                    style={{ width: `${o.percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        {p.pollType === 'slider' && a?.average != null && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Average</span>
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
        {p.pollType === 'question' && a?.answers && a.answers.length > 0 && (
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

function SC({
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
function VSkele() {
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
function Empty({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 gap-2">
      <span className="text-4xl">{icon}</span>
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

// ── PostViewerModal ───────────────────────────────────────────────────────────

interface StoryViewerModalProps {
  post: Post | null;
  onClose: () => void;
  onLike: (postId: string) => Promise<void>;
  onShare?: (postId: string) => void;
  onDeletePost?: (postId: string) => void;
  isStory?: boolean;
  storyIds?: string[];
  onCommentCountChange?: (storyId: string, delta: number) => void;
  onShareCountChange?: (storyId: string, delta: number) => void;
  activeStoryIdx?: number;
  onStoryChange?: (index: number) => void;
}

const StoryViewerModal = React.memo<StoryViewerModalProps>(
  ({
    post,
    onClose,
    onLike,
    onShare,
    onDeletePost,
    isStory = false,
    storyIds = [],
    onCommentCountChange: onCCProp,
    onShareCountChange,
    activeStoryIdx: activeIdxProp,
    onStoryChange,
  }) => {
    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(0);
    const [commentCount, setCommentCount] = useState(0);
    const [shareCount, setShareCount] = useState(0);
    const [mediaIndex, setMediaIndex] = useState(0);
    const [shareOpen, setShareOpen] = useState(false);
    const [insightsOpen, setInsightsOpen] = useState(false);
    const [liveViewsCount, setLiveViewsCount] = useState(0);
    const [livePolls, setLivePolls] = useState<StoryPollData[] | null>(null);
    const { user } = useAuth();
    const initRef = useRef<string | null>(null);

    useEffect(() => {
      if (typeof activeIdxProp === 'number' && activeIdxProp !== mediaIndex)
        setMediaIndex(activeIdxProp);
    }, [activeIdxProp]);

    useEffect(() => {
      if (!post) return;
      if (initRef.current === post.id) return;
      initRef.current = post.id;
      setLiked(post.isLiked ?? false);
      setLikeCount(post.likesCount ?? 0);
      setCommentCount(post.commentsCount ?? 0);
      setShareCount(post.sharesCount ?? 0);
      setMediaIndex(0);
      setInsightsOpen(false);
      setLiveViewsCount((post as any).viewsCount ?? 0);
      setLivePolls(null);
    }, [post?.id]);

    useEffect(() => {
      setInsightsOpen(false);
    }, [mediaIndex]);

    useEffect(() => {
      if (!isStory || !post) return;
      const meta: any[] = Array.isArray((post as any).storyMeta) ? (post as any).storyMeta : [];
      const slide = meta[mediaIndex];
      if (slide) {
        setLiked(slide.isLiked ?? false);
        setLikeCount(slide.likesCount ?? 0);
        setCommentCount(slide.commentsCount ?? 0);
        setShareCount(slide.sharesCount ?? 0);
        if (typeof slide.viewsCount === 'number') setLiveViewsCount(slide.viewsCount);
      }
    }, [mediaIndex, isStory, post]);

    useEffect(() => {
      if (!isStory && post) {
        setLiked(post.isLiked ?? false);
        setLikeCount(post.likesCount ?? 0);
        setCommentCount(post.commentsCount ?? 0);
        setShareCount(post.sharesCount ?? 0);
      }
    }, [post?.isLiked, post?.likesCount, post?.commentsCount, post?.sharesCount, isStory]);

    const isOwner = user?.id === post?.user?.id;
    const currentStoryIdForFetch =
      isStory && storyIds.length > 0 ? (storyIds[mediaIndex] ?? storyIds[0]) : undefined;

    useEffect(() => {
      if (!isOwner || !isStory || !currentStoryIdForFetch) return;
      let ok = true;
      apiClient
        .get(`/social/stories/${currentStoryIdForFetch}/viewers`)
        .then((res: any) => {
          if (!ok) return;
          setLiveViewsCount(res?.data?.totalViewers ?? 0);
          const sums: any[] = res?.data?.pollSummaries ?? [];
          if (sums.length > 0)
            setLivePolls(
              sums.map((s: any) => ({
                id: s.pollId,
                type: s.pollType,
                question: s.pollQuestion,
                meta: s.pollMeta,
                myResponse: null,
                analytics: s.analytics,
              }))
            );
        })
        .catch(() => {});
      return () => {
        ok = false;
      };
    }, [isOwner, isStory, currentStoryIdForFetch]);

    const goToSlide = useCallback(
      (idx: number) => {
        setMediaIndex(idx);
        onStoryChange?.(idx);
      },
      [onStoryChange]
    );
    const activeEntityId =
      isStory && storyIds.length > 0 ? (storyIds[mediaIndex] ?? storyIds[0]) : (post?.id ?? '');
    const handleLike = useCallback(async () => {
      if (!post) return;
      const was = liked;
      setLiked(!was);
      setLikeCount(p => (was ? Math.max(0, p - 1) : p + 1));
      try {
        if (isStory) {
          await apiClient.post(`/social/stories/${activeEntityId}/like`);
        } else {
          await onLike(activeEntityId);
        }
      } catch {
        setLiked(was);
        setLikeCount(p => (was ? p + 1 : Math.max(0, p - 1)));
      }
    }, [post, liked, onLike, activeEntityId, isStory]);

    const handleCC = useCallback(
      (delta: number) => {
        setCommentCount(p => Math.max(0, p + delta));
        onCCProp?.(activeEntityId, delta);
      },
      [onCCProp, activeEntityId]
    );

    const handleShareSuccess = useCallback(() => {
      setShareCount(p => p + 1);
      if (isStory && post) onShareCountChange?.(activeEntityId, 1);
    }, [isStory, post, activeEntityId, onShareCountChange]);

    const handleShareClick = useCallback(() => {
      if (isStory && onShare && post) onShare(activeEntityId);
      setShareOpen(true);
    }, [isStory, onShare, post, activeEntityId]);

    if (!post) return null;

    const mediaUrls = post.mediaUrls ?? [];
    const mediaTypes = post.mediaTypes ?? [];
    const totalMedia = mediaUrls.length;
    const currentUrl = mediaUrls[mediaIndex] ?? '';
    const isVideo = (mediaTypes[mediaIndex] ?? 'image') === 'video';
    const metaArr: any[] = Array.isArray((post as any).meta)
      ? (post as any).meta
      : Array(Math.max(totalMedia, 1)).fill((post as any).meta ?? null);
    const currentMeta = metaArr[mediaIndex] ?? null;
    const currentStoryId =
      isStory && storyIds.length > 0 ? (storyIds[mediaIndex] ?? storyIds[0]) : undefined;
    const isViewerMode = isStory && !isOwner;

    // ── Owner sees NEUTRAL sticker UI (isOwner=false passed to StoryMediaWrapper) ──
    // Analytics only in InsightsPanel. We pass isOwner=false so stickers show
    // the same clean "no response" state for the owner as for a new viewer.
    const currentPolls: StoryPollData[] = isOwner && livePolls ? livePolls : getPollsForStory(post);

    // ── New story settings from post data ────────────────────────────────────────
    const storyMeta: any[] = Array.isArray((post as any).storyMeta) ? (post as any).storyMeta : [];
    const currentSlideMeta = storyMeta[mediaIndex] ?? {};
    const commentsDisabled: boolean =
      currentSlideMeta.commentsDisabled ?? (post as any).commentsDisabled ?? false;
    const hideViewCount: boolean =
      currentSlideMeta.hideViewCount ?? (post as any).hideViewCount ?? false;

    const displayName = dn(post.user);
    const displayInitials = di(post.user);
    const createdAt = post.createdAt
      ? new Date(post.createdAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : '';
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/social/${isStory ? 'story' : 'post'}/${activeEntityId}`
        : '';

    return (
      <>
        <Dialog
          open={!!post}
          onOpenChange={open => {
            if (!open) {
              setInsightsOpen(false);
              initRef.current = null;
              onClose();
            }
          }}
        >
          <DialogContent className="max-w-4xl w-full h-[90vh] p-0 gap-0">
            <div className="flex h-full overflow-hidden rounded-lg">
              {/* Left: media */}
              <div className="flex-1 bg-black flex items-center justify-center relative min-w-0 overflow-hidden">
                <StoryMediaWrapper
                  meta={currentMeta}
                  storyId={currentStoryId}
                  isViewer={isViewerMode}
                  isOwner={false} // ← ALWAYS false: owner sees neutral sticker UI
                  polls={currentPolls}
                >
                  {isVideo ? (
                    <video
                      key={currentUrl}
                      src={currentUrl}
                      controls
                      autoPlay
                      muted
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      key={currentUrl}
                      src={currentUrl}
                      alt={post.caption ?? 'media'}
                      className="w-full h-full object-cover"
                    />
                  )}
                </StoryMediaWrapper>

                {totalMedia > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => goToSlide(Math.max(0, mediaIndex - 1))}
                      disabled={mediaIndex === 0}
                      className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 disabled:opacity-30  text-primary dark:text-white rounded-full p-1.5 transition-colors z-30"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goToSlide(Math.min(totalMedia - 1, mediaIndex + 1))}
                      disabled={mediaIndex === totalMedia - 1}
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 disabled:opacity-30  text-primary dark:text-white rounded-full p-1.5 transition-colors z-30"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-30">
                      {mediaUrls.map((_: any, i: number) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => goToSlide(i)}
                          className={`w-2 h-2 rounded-full transition-colors ${i === mediaIndex ? 'bg-white' : 'bg-white/40'}`}
                        />
                      ))}
                    </div>
                  </>
                )}

                {/* Views button — only for owner, hidden when hideViewCount=true for non-owners */}
                {isOwner && isStory && currentStoryId && (
                  <button
                    type="button"
                    onClick={() => setInsightsOpen(true)}
                    className="absolute bottom-4 left-4 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full  text-primary dark:text-white text-xs font-semibold transition-all hover:scale-105 active:scale-95"
                    style={{
                      background: 'rgba(0,0,0,0.55)',
                      backdropFilter: 'blur(8px)',
                      WebkitBackdropFilter: 'blur(8px)',
                      border: '1px solid rgba(255,255,255,0.18)',
                    }}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{liveViewsCount.toLocaleString()} views</span>
                    <ChevronRight className="w-3 h-3 opacity-60" />
                  </button>
                )}

                {/* Non-owner: show view count only if hideViewCount is false */}
                {!isOwner && isStory && !hideViewCount && liveViewsCount > 0 && (
                  <div
                    className="absolute bottom-4 left-4 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full  text-primary dark:text-white text-xs"
                    style={{ background: 'rgba(0,0,0,0.45)' }}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{liveViewsCount.toLocaleString()} views</span>
                  </div>
                )}
              </div>

              {/* Right: info + comments */}
              <div className="w-80 flex-shrink-0 bg-background border-l flex flex-col h-full overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b shrink-0">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      {post.user?.image && <AvatarImage src={post.user.image} alt={displayName} />}
                      <AvatarFallback className="text-xs">{displayInitials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-sm leading-tight">{displayName}</p>
                      <p className="text-xs text-muted-foreground">@{post.user?.username}</p>
                    </div>
                  </div>
                </div>

                {(post.caption || post.location || createdAt) && (
                  <div className="px-4 py-3 border-b space-y-1.5 shrink-0">
                    {post.caption && (
                      <ReadMore text={post.caption} wordLimit={200} className="text-sm" />
                    )}
                    {post.location && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {post.location}
                      </div>
                    )}
                    {createdAt && <p className="text-xs text-muted-foreground">{createdAt}</p>}
                  </div>
                )}

                <div className="flex items-center gap-1 px-3 py-2 border-b shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLike}
                    className={liked ? 'text-red-500 hover:text-red-600' : ''}
                  >
                    <Heart className={`h-4 w-4 mr-1.5 ${liked ? 'fill-current' : ''}`} />
                    <span className="text-sm">{likeCount}</span>
                  </Button>
                  {/* Comment button hidden when commentsDisabled and viewer is not owner */}
                  {(!commentsDisabled || isOwner) && (
                    <Button variant="ghost" size="sm">
                      <MessageSquare className="h-4 w-4 mr-1.5" />
                      <span className="text-sm">{commentCount}</span>
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={handleShareClick}>
                    <Share2 className="h-4 w-4 mr-1.5" />
                    <span className="text-sm">{shareCount}</span>
                  </Button>
                </div>

                {/* Comments section — hidden for non-owners when commentsDisabled */}
                {commentsDisabled && !isOwner ? (
                  <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground px-4 text-center">
                    Comments are turned off for this story.
                  </div>
                ) : isStory ? (
                  <InlineComments
                    key={activeEntityId}
                    mode="story"
                    storyId={activeEntityId}
                    fullPageMode
                    className="flex-1 min-h-0"
                    onCommentCountChange={handleCC}
                  />
                ) : (
                  <InlineComments
                    key={post.id}
                    postId={post.id}
                    fullPageMode
                    className="flex-1 min-h-0"
                    onCommentCountChange={handleCC}
                  />
                )}
              </div>
            </div>

            {/* InsightsPanel — absolute overlay inside Dialog, no portal, no z-index fight */}
            {insightsOpen && currentStoryId && (
              <InsightsPanel
                storyId={currentStoryId}
                viewsCount={liveViewsCount}
                onClose={() => setInsightsOpen(false)}
                onViewsCountLoaded={c => setLiveViewsCount(c)}
              />
            )}
          </DialogContent>
        </Dialog>

        <ShareModal
          isOpen={shareOpen}
          onClose={() => setShareOpen(false)}
          postId={activeEntityId}
          postCaption={post.caption ?? ''}
          postUrl={shareUrl}
          isStory={isStory}
          onShareSuccess={handleShareSuccess}
        />
      </>
    );
  }
);

StoryViewerModal.displayName = 'StoryViewerModal';
export default StoryViewerModal;
