/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  StreamVideo,
  StreamVideoClient,
  StreamCall,
  Call,
  ReactionsButton,
  useCall,
  useCallStateHooks,
  OwnCapability,
} from '@stream-io/video-react-sdk';
import { Loader2, MessageSquare, Send, Users, Mic, MicOff, Video, VideoOff } from 'lucide-react';

import { useToast } from '@/contexts/ToastContext';
import { useUserStore } from '@/stores/userStore';
import { useLivestream, LivestreamComment } from '@/hooks/useLivestream';

import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

import { LivestreamView } from './LiveStreamView';
import { EmojiPicker } from '../ui/EmojiPickerNew';

const EVT_COMMENT = 'livestream.comment';

// ── Viewers panel — inside <StreamCall> so hooks work ────────────────────────
interface ViewersPanelProps {
  hostUserId: string;
}

const ViewersPanel = ({ hostUserId }: ViewersPanelProps) => {
  const call = useCall();
  const toast = useToast();
  const { useParticipants } = useCallStateHooks();
  const participants = useParticipants();
  const [invitedIds, setInvitedIds] = useState<Set<string>>(new Set());

  // Use local state — publishedTracks may not propagate reliably on the host
  // side in a livestream call type (SFU is one-to-many optimised).
  const viewers = participants.filter(p => p.userId !== hostUserId && !invitedIds.has(p.userId));
  const onStage = participants.filter(p => p.userId !== hostUserId && invitedIds.has(p.userId));

  const inviteToStage = async (userId: string) => {
    if (!call) return;
    try {
      await call.grantPermissions(userId, [OwnCapability.SEND_AUDIO, OwnCapability.SEND_VIDEO]);
      setInvitedIds(prev => new Set([...prev, userId]));
    } catch {
      toast.error('Failed to invite viewer to stage.');
    }
  };

  const removeFromStage = async (userId: string) => {
    if (!call) return;
    try {
      await call.revokePermissions(userId, [OwnCapability.SEND_AUDIO, OwnCapability.SEND_VIDEO]);
      setInvitedIds(prev => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    } catch {
      toast.error('Failed to remove from stage.');
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-blue-400" />
          <span className="text-sm font-semibold text-primary">Viewers</span>
        </div>
        <span className="text-xs font-medium bg-white/10 text-gray-300 px-2 py-0.5 rounded-full">
          {viewers.length + onStage.length}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0 p-3 space-y-3">
        {/* On Stage */}
        {onStage.length > 0 && (
          <div className="space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-green-400 px-2 pb-0.5">
              On Stage
            </p>
            {onStage.map(p => (
              <div
                key={p.sessionId}
                className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg bg-green-500/5 border border-green-500/20"
              >
                <div className="h-7 w-7 rounded-full bg-[#2a2a2a] overflow-hidden shrink-0 flex items-center justify-center border border-white/10">
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image}
                      alt={p.name ?? 'guest'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-[10px] font-semibold text-gray-300">
                      {(p.name ?? '?')[0].toUpperCase()}
                    </span>
                  )}
                </div>
                <span className="text-xs text-gray-200 truncate flex-1">{p.name ?? 'Viewer'}</span>
                <button
                  type="button"
                  onClick={() => removeFromStage(p.userId)}
                  className="text-[10px] font-semibold text-red-400 hover:text-red-300 px-2 py-1 rounded-md hover:bg-red-500/10 transition-colors shrink-0"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Watching */}
        {viewers.length === 0 && onStage.length === 0 ? (
          <p className="text-xs text-gray-600 text-center pt-6">No viewers yet</p>
        ) : viewers.length > 0 ? (
          <div className="space-y-1">
            {onStage.length > 0 && (
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500 px-2 pb-0.5">
                Watching
              </p>
            )}
            {viewers.map(p => (
              <div
                key={p.sessionId}
                className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-white/5 transition-colors"
              >
                <div className="h-7 w-7 rounded-full bg-[#2a2a2a] overflow-hidden shrink-0 flex items-center justify-center border border-white/10">
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image}
                      alt={p.name ?? 'viewer'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-[10px] font-semibold text-gray-300">
                      {(p.name ?? '?')[0].toUpperCase()}
                    </span>
                  )}
                </div>
                <span className="text-xs text-gray-200 truncate flex-1">{p.name ?? 'Viewer'}</span>
                <button
                  type="button"
                  onClick={() => inviteToStage(p.userId)}
                  className="text-[10px] font-semibold text-blue-400 hover:text-blue-300 px-2 py-1 rounded-md hover:bg-blue-500/10 transition-colors shrink-0"
                >
                  Invite
                </button>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────────
interface GoLivePageProps {
  livestreamId: string;
}

const GoLivePage = ({ livestreamId }: GoLivePageProps) => {
  const router = useRouter();
  const toast = useToast();
  const user = useUserStore(s => s.user);

  const {
    generateToken,
    getLivestream,
    endLivestream: apiEndLivestream,
    addComment: apiAddComment,
    getComments: apiGetComments,
  } = useLivestream();

  const [loadState, setLoadState] = useState<'loading' | 'live' | 'ended' | 'error'>('loading');
  const [streamClient, setStreamClient] = useState<StreamVideoClient | null>(null);
  const [call, setCall] = useState<Call | null>(null);
  const [comments, setComments] = useState<LivestreamComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [isEnding, setIsEnding] = useState(false);

  const commentsEndRef = useRef<HTMLDivElement>(null);
  const callRef = useRef<Call | null>(null);
  const clientRef = useRef<StreamVideoClient | null>(null);
  const unsubCustomRef = useRef<(() => void) | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  // ── Send comment ──────────────────────────────────────────────────────────
  const handleSendComment = async () => {
    if (!commentText.trim() || !callRef.current) return;
    try {
      const comment = await apiAddComment(livestreamId, commentText.trim());
      await callRef.current.sendCustomEvent({ type: EVT_COMMENT, payload: comment as any });
      setComments(prev => (prev.some(c => c.id === comment.id) ? prev : [...prev, comment]));
      setCommentText('');
    } catch {
      toast.error('Failed to send comment.');
    }
  };

  // ── Emoji insert at cursor ────────────────────────────────────────────────
  const handleEmojiSelect = (emoji: string) => {
    const input = inputRef.current;
    if (!input) {
      setCommentText(prev => prev + emoji);
      return;
    }
    const start = input.selectionStart ?? commentText.length;
    const end = input.selectionEnd ?? commentText.length;
    const next = commentText.slice(0, start) + emoji + commentText.slice(end);
    setCommentText(next);
    requestAnimationFrame(() => {
      input.focus();
      const pos = start + emoji.length;
      input.setSelectionRange(pos, pos);
    });
  };

  // ── Initialize Stream ─────────────────────────────────────────────────────
  // ── Initialize Stream ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!user) return;
    let abandoned = false;

    // 1. Log the API Key check (Never log the full key in production!)
    console.log('🔍 Stream Debug: Checking API Key...', {
      hasKey: !!process.env.NEXT_PUBLIC_STREAM_API_KEY,
      keyPrefix: process.env.NEXT_PUBLIC_STREAM_API_KEY?.slice(0, 4),
    });

    const run = async () => {
      try {
        const stream = await getLivestream(livestreamId);
        if (abandoned) return;
        if (stream.status === 'ended') {
          setLoadState('ended');
          return;
        }

        const { token } = await generateToken();
        if (abandoned) return;

        // 2. Log the Token and Client parameters
        console.log('📡 Stream Debug: Creating client with user:', user.id);

        const client = new StreamVideoClient({
          apiKey: process.env.NEXT_PUBLIC_STREAM_API_KEY!,
          user: {
            id: user.id,
            name: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
            image: user.image ?? undefined,
          },
          token,
        });

        const streamCall = client.call('livestream', stream.streamCallId);

        // 3. Log Call Join Attempt
        console.log('🎥 Stream Debug: Attempting to join call:', stream.streamCallId);

        await streamCall.join({ create: true });
        await streamCall.goLive();

        if (abandoned) {
          streamCall.leave().catch(() => undefined);
          client.disconnectUser().catch(() => undefined);
          return;
        }

        console.log('✅ Stream Debug: Call joined successfully!');

        unsubCustomRef.current = streamCall.on('custom', (event: any) => {
          if (event.custom.type === EVT_COMMENT) {
            const incoming = event.custom.payload as LivestreamComment;
            setComments(prev =>
              prev.some(c => c.id === incoming.id) ? prev : [...prev, incoming]
            );
          }
        });

        const existingComments = await apiGetComments(livestreamId);
        setComments([...existingComments].reverse());

        callRef.current = streamCall;
        clientRef.current = client;
        setStreamClient(client);
        setCall(streamCall);
        setLoadState('live');
      } catch (err: any) {
        // 4. Log specific errors
        console.error('❌ Stream Debug: Connection Failed', err);
        if (!abandoned) setLoadState('error');
      }
    };

    run();

    return () => {
      abandoned = true;
      unsubCustomRef.current?.();
      unsubCustomRef.current = null;
      callRef.current?.leave().catch(() => undefined);
      callRef.current = null;
      clientRef.current?.disconnectUser().catch(() => undefined);
      clientRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── End stream ────────────────────────────────────────────────────────────
  const handleEndStream = async () => {
    if (!callRef.current) return;
    setIsEnding(true);
    try {
      await callRef.current.endCall();
      await apiEndLivestream(livestreamId);
      toast.success('Stream ended successfully.');
      router.push('/feed');
    } catch {
      toast.error('Failed to end stream.');
    } finally {
      setIsEnding(false);
    }
  };

  if (loadState === 'loading') {
    return (
      <div className="h-screen flex items-center justify-center bg-[#111]">
        <Loader2 className="animate-spin text-green-500 h-10 w-10" />
      </div>
    );
  }

  return (
    <div className="h-[calc(122vh-12rem)] overflow-y-hidden bg-[#0a0a0a] text-primary">
      {streamClient && call && (
        <StreamVideo client={streamClient}>
          <StreamCall call={call}>
            {/* ✅ grid fills exactly h-screen, overflow-hidden keeps columns locked */}
            <div className="grid grid-cols-1 lg:grid-cols-4 h-full overflow-hidden">
              {/* ── Left: broadcast video ── */}
              {/* overflow-hidden so LivestreamView can't push past its column */}
              <div className="lg:col-span-3 flex flex-col h-full overflow-hidden">
                {/* Video area — flex-1 + min-h-0 so it shrinks properly */}
                <div className="flex-1 min-h-0 overflow-hidden">
                  <LivestreamView />
                </div>

                {/* Bottom action bar — fixed height, never scrolls */}
                <div className="shrink-0 flex items-center justify-between bg-[#1a1a1a] px-5 py-3 border-t border-white/10">
                  <ReactionsButton />
                  <Button variant="destructive" onClick={handleEndStream} disabled={isEnding}>
                    {isEnding ? 'Ending...' : 'Stop'}
                  </Button>
                </div>
              </div>

              {/* ── Right: sidebar — Viewers (top 40%) + Chat (bottom 60%) ── */}
              <div className="lg:col-span-1 border-l border-white/10 bg-[#111] flex flex-col h-full overflow-hidden">
                {/* ── Viewers — fixed 40% of sidebar height ── */}
                <div
                  className="shrink-0 border-b border-white/10 overflow-hidden"
                  style={{ height: '40%' }}
                >
                  <ViewersPanel hostUserId={user!.id} />
                </div>

                {/* ── Live Chat — remaining 60% ── */}
                <div className="flex flex-col min-h-0 flex-1 overflow-hidden">
                  {/* Chat header */}
                  <div className="shrink-0 flex items-center gap-2 px-4 py-3 border-b border-white/10">
                    <MessageSquare className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-semibold text-primary">Live Chat</span>
                  </div>

                  {/* Messages — only this div scrolls */}
                  <div className="flex-1 overflow-y-auto min-h-0 p-3 space-y-3">
                    {comments.length === 0 ? (
                      <p className="text-xs text-gray-600 text-center pt-6">No messages yet</p>
                    ) : (
                      comments.map(c => (
                        <div key={c.id} className="text-sm">
                          <span className="font-bold text-green-500 mr-1.5">
                            {c.user.username || 'User'}:
                          </span>
                          <span className="text-gray-300 break-words">{c.text}</span>
                        </div>
                      ))
                    )}
                    <div ref={commentsEndRef} />
                  </div>

                  {/* Input bar — fixed at the bottom */}
                  <div className="shrink-0 p-3 border-t border-white/10 bg-[#1a1a1a]">
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <Input
                          ref={inputRef}
                          value={commentText}
                          onChange={e => setCommentText(e.target.value)}
                          placeholder="Say something..."
                          className="bg-[#222] border-none  text-primary dark:text-white text-sm pr-9 focus-visible:ring-green-500/40"
                          onKeyDown={e => e.key === 'Enter' && handleSendComment()}
                          maxLength={300}
                        />
                        <div className="absolute right-1 top-1/2 -translate-y-1/2">
                          <EmojiPicker
                            onEmojiSelect={handleEmojiSelect}
                            side="top"
                            align="end"
                            triggerClassName="h-7 w-7 text-gray-500 hover: text-primary dark:text-white hover:bg-white/10"
                          />
                        </div>
                      </div>
                      <Button
                        size="icon"
                        onClick={handleSendComment}
                        disabled={!commentText.trim()}
                        className="shrink-0 h-9 w-9"
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </StreamCall>
        </StreamVideo>
      )}
    </div>
  );
};

export default GoLivePage;
