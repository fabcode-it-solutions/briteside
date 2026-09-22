'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/contexts/ToastContext';
import { useUserStore } from '@/stores/userStore';
import { useLivestream, LivestreamComment, Livestream } from '@/hooks/useLivestream';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';
import { Input } from '../ui/Input';

import { ArrowLeft, Radio, MessageSquare, Send, WifiOff, Loader2, LogOut, Mic } from 'lucide-react';
import {
  StreamVideo,
  StreamVideoClient,
  StreamCall,
  useCall,
  useCallStateHooks,
  LivestreamLayout,
  SpeakerLayout,
  ReactionsButton,
  ToggleAudioPublishingButton,
  ToggleVideoPublishingButton,
  Reaction,
  defaultEmojiReactionMap,
  Call,
  OwnCapability,
} from '@stream-io/video-react-sdk';
import '@stream-io/video-react-sdk/dist/css/styles.css';
import { EmojiPicker } from '../ui/EmojiPickerNew';

const EVT_COMMENT = 'livestream.comment';

// ── Quick emoji reactions (like post reactions) ───────────────────────────────
const QUICK_REACTIONS = ['❤️', '😂', '😮', '👏', '🔥', '💯', '🎉', '😍'];

// ── StageInvitePrompt ─────────────────────────────────────────────────────────
const StageInvitePrompt = ({
  call,
  onClose,
  onAccepted,
}: {
  call: Call;
  onClose: () => void;
  onAccepted: () => void;
}) => {
  const [accepting, setAccepting] = useState(false);

  const handleAccept = async () => {
    setAccepting(true);
    try {
      await call.camera.enable();
      await call.microphone.enable();
    } catch (err) {
      console.error('[Stage] Failed to enable camera/mic:', err);
      // Still go on stage — toggle buttons let user retry
    } finally {
      setAccepting(false);
    }
    onAccepted();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center bg-black/60 backdrop-blur-sm">
      <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl p-6 space-y-4">
        <div className="text-center space-y-3">
          <div className="mx-auto w-14 h-14 bg-green-500/20 rounded-full flex items-center justify-center">
            <Mic className="h-7 w-7 text-green-400" />
          </div>
          <h3 className="text-lg font-semibold text-primary">You&apos;re invited on stage!</h3>
          <p className="text-sm text-gray-400">
            The host wants you to go live together. Accept to share your camera and mic.
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1 border-white/10"
            onClick={onClose}
            disabled={accepting}
          >
            Decline
          </Button>
          <Button
            className="flex-1 bg-green-600 hover:bg-green-500 text-white"
            onClick={handleAccept}
            disabled={accepting}
          >
            {accepting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Accept'}
          </Button>
        </div>
      </div>
    </div>
  );
};

// ── ViewerHeader ──────────────────────────────────────────────────────────────
interface ViewerHeaderProps {
  streamData: Livestream | null;
  onLeaveComplete: () => void;
}

const ViewerHeader = ({ streamData, onLeaveComplete }: ViewerHeaderProps) => {
  const router = useRouter();
  const call = useCall();
  const [isLeaving, setIsLeaving] = useState(false);

  const handleLeave = useCallback(async () => {
    if (isLeaving) return;
    setIsLeaving(true);
    try {
      await call?.leave();
    } catch {
      /* swallow */
    }
    onLeaveComplete();
    router.push('/feed');
  }, [isLeaving, call, onLeaveComplete, router]);

  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-[#111] border-b border-white/10">
      <Button
        variant="ghost"
        size="sm"
        onClick={handleLeave}
        disabled={isLeaving}
        className="p-2 shrink-0"
      >
        <ArrowLeft className="h-5 w-5" />
      </Button>
      {streamData && (
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-sm truncate leading-tight">
            {streamData.user?.username
              ? `@${streamData.user.username}`
              : `${streamData.user?.firstName ?? ''} ${streamData.user?.lastName ?? ''}`.trim()}
          </p>
          <p className="text-xs text-muted-foreground truncate">{streamData.title}</p>
        </div>
      )}
      <span className="shrink-0 flex items-center gap-1.5 text-xs font-bold text-red-500 animate-pulse">
        <Radio className="h-3 w-3" /> LIVE
      </span>
      <Button
        variant="destructive"
        size="sm"
        onClick={handleLeave}
        disabled={isLeaving}
        className="shrink-0 flex items-center gap-1.5 text-xs h-8 px-3"
      >
        {isLeaving ? <Loader2 className="h-3 w-3 animate-spin" /> : <LogOut className="h-3 w-3" />}
        Leave
      </Button>
    </div>
  );
};

// ── LiveReactionsOverlay ──────────────────────────────────────────────────────
const LiveReactionsOverlay = () => {
  const { useParticipants } = useCallStateHooks();
  const participants = useParticipants();
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {participants.map(p => (
        <Reaction
          key={p.sessionId}
          participant={p}
          hideAfterTimeoutInMs={5000}
          emojiReactionMap={defaultEmojiReactionMap}
        />
      ))}
    </div>
  );
};

// ── LiveViewer ────────────────────────────────────────────────────────────────
interface LiveViewerProps {
  livestreamId: string;
}

const LiveViewer = ({ livestreamId }: LiveViewerProps) => {
  const router = useRouter();
  const toast = useToast();
  const user = useUserStore(s => s.user);

  const { generateToken, getLivestream, addComment, getComments } = useLivestream();

  const [streamData, setStreamData] = useState<Livestream | null>(null);
  const [streamClient, setStreamClient] = useState<StreamVideoClient | null>(null);
  const [call, setCall] = useState<Call | null>(null);
  const [loadingState, setLoadingState] = useState<'loading' | 'live' | 'ended' | 'error'>(
    'loading'
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [comments, setComments] = useState<LivestreamComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [isSendingComment, setIsSending] = useState(false);
  const [invitedToStage, setInvitedToStage] = useState(false);
  const [isOnStage, setIsOnStage] = useState(false);

  const commentsEndRef = useRef<HTMLDivElement>(null);
  const callRef = useRef<Call | null>(null);
  const listenerCleanupRef = useRef<(() => void) | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  // ── Insert emoji at cursor ────────────────────────────────────────────────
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

  // ── Attach listeners ──────────────────────────────────────────────────────
  const attachListeners = useCallback(
    (streamCall: Call) => {
      const unsubEnded = streamCall.on('call.ended', () => setLoadingState('ended'));
      const unsubCustom = streamCall.on('custom', (event: unknown) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const e = event as any;
        if (e?.custom?.type !== EVT_COMMENT || !e?.custom?.payload) return;
        const payload = e.custom.payload as Record<string, unknown>;
        setComments(prev => {
          if (prev.some(c => c.id === (payload.id as string))) return prev;
          return [...prev, payload as unknown as LivestreamComment];
        });
      });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const unsubPerms = streamCall.on('call.permissions_updated', (event: unknown) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const caps: string[] = (event as any)?.own_capabilities ?? [];
        const canPublish =
          caps.includes(OwnCapability.SEND_AUDIO) && caps.includes(OwnCapability.SEND_VIDEO);
        if (canPublish) {
          setInvitedToStage(true);
        } else {
          setInvitedToStage(false);
          setIsOnStage(false);
          streamCall.camera.disable().catch(() => undefined);
          streamCall.microphone.disable().catch(() => undefined);
        }
      });
      return () => {
        unsubEnded();
        unsubCustom();
        unsubPerms();
      };
    },
    [setInvitedToStage, setIsOnStage]
  );

  const handleLeaveComplete = useCallback(() => {
    listenerCleanupRef.current?.();
    listenerCleanupRef.current = null;
    callRef.current = null;
    setStreamClient(prev => {
      prev?.disconnectUser().catch(() => undefined);
      return null;
    });
  }, []);

  // ── Join stream ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!user) return;
    let abandoned = false;
    let localClient: StreamVideoClient | null = null;
    let localCall: Call | null = null;

    const run = async () => {
      try {
        setLoadingState('loading');
        const stream = await getLivestream(livestreamId);
        if (abandoned) return;
        setStreamData(stream);

        if (user.id === stream.userId) {
          router.replace(`/go-live/${livestreamId}`);
          return;
        }
        if (stream.status === 'ended') {
          setLoadingState('ended');
          return;
        }

        const { token } = await generateToken();
        if (abandoned) return;

        const client = new StreamVideoClient({
          apiKey: process.env.NEXT_PUBLIC_STREAM_API_KEY!,
          user: {
            id: user.id,
            name: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
            image: user.image ?? undefined,
          },
          token,
        });
        localClient = client;

        const streamCall = client.call('livestream', stream.streamCallId);
        localCall = streamCall;
        await streamCall.join();

        if (abandoned) {
          streamCall.leave().catch(() => undefined);
          client.disconnectUser().catch(() => undefined);
          return;
        }

        callRef.current = streamCall;
        setStreamClient(client);
        setCall(streamCall);
        setLoadingState('live');

        listenerCleanupRef.current?.();
        listenerCleanupRef.current = attachListeners(streamCall);

        const existing = await getComments(livestreamId);
        if (!abandoned) setComments([...existing].reverse());
      } catch (err: unknown) {
        if (abandoned) return;
        setErrorMsg((err as { message?: string })?.message ?? 'Failed to join stream');
        setLoadingState('error');
      }
    };

    run();

    return () => {
      abandoned = true;
      listenerCleanupRef.current?.();
      listenerCleanupRef.current = null;
      callRef.current?.leave().catch(() => undefined);
      callRef.current = null;
      localCall?.leave().catch(() => undefined);
      localClient?.disconnectUser().catch(() => undefined);
      setStreamClient(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Send comment ──────────────────────────────────────────────────────────
  const handleSendComment = async () => {
    if (!commentText.trim() || isSendingComment || !callRef.current) return;
    setIsSending(true);
    try {
      const comment = await addComment(livestreamId, commentText.trim());
      await callRef.current.sendCustomEvent({
        type: EVT_COMMENT,
        payload: comment as unknown as Record<string, unknown>,
      });
      setComments(prev => (prev.some(c => c.id === comment.id) ? prev : [...prev, comment]));
      setCommentText('');
    } catch {
      toast.error('Failed to send comment.');
    } finally {
      setIsSending(false);
    }
  };

  // ── Quick emoji reaction ──────────────────────────────────────────────────
  const handleQuickReaction = async (emoji: string) => {
    if (!callRef.current) return;
    try {
      const comment = await addComment(livestreamId, emoji);
      await callRef.current.sendCustomEvent({
        type: EVT_COMMENT,
        payload: comment as unknown as Record<string, unknown>,
      });
      setComments(prev => (prev.some(c => c.id === comment.id) ? prev : [...prev, comment]));
    } catch {
      /* silently ignore */
    }
  };
  // ── Loading / error / ended states ───────────────────────────────────────
  if (loadingState === 'loading') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-3">
          <Loader2 className="h-10 w-10 animate-spin  text-primary dark:text-white mx-auto" />
          <p className="text-muted-foreground text-sm">Joining stream…</p>
        </div>
      </div>
    );
  }

  if (loadingState === 'ended') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-sm">
          <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center">
            <Radio className="h-8 w-8 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-semibold">Stream Ended</h2>
          <p className="text-muted-foreground text-sm">
            {streamData?.user?.username ? `@${streamData.user.username}` : 'This user'}&apos;s live
            stream has ended.
          </p>
          <Button onClick={() => router.push('/feed')} className="w-full">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Social
          </Button>
        </div>
      </div>
    );
  }

  if (loadingState === 'error') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center space-y-4 max-w-sm">
          <div className="mx-auto w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
            <WifiOff className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="text-xl font-semibold">Couldn&apos;t Join</h2>
          <p className="text-muted-foreground text-sm">{errorMsg}</p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => router.push('/feed')} className="flex-1">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back
            </Button>
            <Button onClick={() => router.refresh()} className="flex-1">
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Live view ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-primary">
      {invitedToStage && call && (
        <StageInvitePrompt
          call={call}
          onClose={() => setInvitedToStage(false)}
          onAccepted={() => setIsOnStage(true)}
        />
      )}

      {streamClient && call && (
        <StreamVideo client={streamClient}>
          <StreamCall call={call}>
            <div className="grid grid-cols-1 lg:grid-cols-4 h-screen">
              {/* ── Left: video area ── */}
              <div className="lg:col-span-3 flex flex-col h-full">
                <ViewerHeader streamData={streamData} onLeaveComplete={handleLeaveComplete} />

                {/* Video — SpeakerLayout when on stage, LivestreamLayout for passive viewers */}
                <div className="flex-1 relative min-h-0 overflow-hidden">
                  {isOnStage ? (
                    <div className="absolute inset-0 overflow-hidden">
                      <SpeakerLayout />
                    </div>
                  ) : (
                    <LivestreamLayout />
                  )}
                  <LiveReactionsOverlay />
                </div>

                {/* Bottom bar */}
                <div className="px-4 py-3 bg-[#111] border-t border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1">
                    {QUICK_REACTIONS.map(emoji => (
                      <button
                        type="button"
                        key={emoji}
                        onClick={() => handleQuickReaction(emoji)}
                        className="text-xl hover:scale-125 active:scale-110 transition-transform duration-100 leading-none p-1 rounded-lg hover:bg-white/10"
                        aria-label={`React with ${emoji}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    {isOnStage && (
                      <>
                        <ToggleAudioPublishingButton />
                        <ToggleVideoPublishingButton />
                      </>
                    )}
                    <ReactionsButton />
                  </div>
                </div>
              </div>

              {/* ── Right: comments sidebar ── */}
              {streamData?.allowComments && (
                <div className="lg:col-span-1 flex flex-col h-full border-l border-white/10 bg-[#111]">
                  <div className="px-4 py-3 border-b border-white/10 flex items-center gap-2 shrink-0">
                    <MessageSquare className="h-4 w-4 text-green-400" />
                    <span className="text-sm font-semibold">Live Chat</span>
                  </div>

                  <div className="flex-1 overflow-y-auto p-3 space-y-3">
                    {comments.length === 0 ? (
                      <p className="text-xs text-gray-600 text-center pt-8">
                        No comments yet. Say something!
                      </p>
                    ) : (
                      comments.map(c => (
                        <div key={c.id} className="text-sm flex gap-2">
                          <span className="font-semibold text-green-400 shrink-0">
                            {c.user.username ?? c.user.firstName}:
                          </span>
                          <span className="text-gray-300 break-words">{c.text}</span>
                        </div>
                      ))
                    )}
                    <div ref={commentsEndRef} />
                  </div>

                  {/* ── Comment input with emoji picker ── */}
                  <div className="p-3 border-t border-white/10 bg-[#1a1a1a] shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <Input
                          ref={inputRef}
                          placeholder="Say something…"
                          value={commentText}
                          onChange={e => setCommentText(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleSendComment()}
                          maxLength={300}
                          className="text-sm bg-[#222] border-none  text-primary dark:text-white pr-9 placeholder:text-gray-600 focus-visible:ring-green-500/40"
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
                        disabled={isSendingComment || !commentText.trim()}
                        className="shrink-0 h-9 w-9"
                      >
                        {isSendingComment ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </StreamCall>
        </StreamVideo>
      )}
    </div>
  );
};

export default LiveViewer;
