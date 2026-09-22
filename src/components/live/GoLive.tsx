'use client';

/**
 * GoLive — pre-live setup page.
 *
 * Changes:
 *  - Camera preview starts automatically on mount via getUserMedia
 *  - Camera / mic toggles control the live preview stream in real time
 *  - Description field removed
 *  - Clicking "Go Live" immediately starts the broadcast (opens /go-live/[id] in new tab)
 *  - This tab returns to /social after starting
 *  - Preview stream is stopped on unmount so the camera light turns off
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/contexts/ToastContext';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Input } from '../ui/Input';
import { Switch } from '../ui/Switch';
import { Label } from '../ui/Label';
import {
  ArrowLeft,
  MessageSquare,
  Radio,
  Camera,
  CameraOff,
  Mic,
  MicOff,
  AlertCircle,
} from 'lucide-react';
import { useLivestream } from '@/hooks/useLivestream';

const GoLive = () => {
  const router = useRouter();
  const toast = useToast();
  const { startLivestream } = useLivestream();

  // ── Form state ────────────────────────────────────────────────────────────
  const [title, setTitle] = useState('');
  const [allowComments, setAllowComments] = useState(true);
  const [isStarting, setIsStarting] = useState(false);

  // ── Camera / mic toggle state ─────────────────────────────────────────────
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);

  // ── Preview stream state ──────────────────────────────────────────────────
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [previewReady, setPreviewReady] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  // Keep a ref to the raw MediaStream so we can mute/unmute tracks and stop on unmount
  const streamRef = useRef<MediaStream | null>(null);

  // ── Start camera preview on mount ────────────────────────────────────────
  const startPreview = useCallback(async () => {
    setPermissionError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true; // mute local playback to avoid feedback
        setPreviewReady(true);
      }
    } catch (err: unknown) {
      const name = (err as { name?: string })?.name;
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setPermissionError('Camera access denied. Please allow camera permissions and refresh.');
      } else if (name === 'NotFoundError') {
        setPermissionError('No camera found. Please connect a camera and refresh.');
      } else {
        setPermissionError('Could not access camera. Please check your device settings.');
      }
    }
  }, []);

  useEffect(() => {
    startPreview();
    // Stop all tracks when the component unmounts so the camera indicator turns off
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    };
  }, [startPreview]);

  // ── Toggle camera track in real time ─────────────────────────────────────
  const handleToggleCamera = () => {
    const next = !cameraOn;
    setCameraOn(next);
    streamRef.current?.getVideoTracks().forEach(t => {
      t.enabled = next;
    });
  };

  // ── Toggle mic track in real time ─────────────────────────────────────────
  const handleToggleMic = () => {
    const next = !micOn;
    setMicOn(next);
    streamRef.current?.getAudioTracks().forEach(t => {
      t.enabled = next;
    });
  };

  // ── Go Live ───────────────────────────────────────────────────────────────
  const handleGoLive = async () => {
    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }
    setIsStarting(true);
    try {
      const { stream } = await startLivestream({
        title: title.trim(),
        allowComments,
      });

      // Stop the preview — the broadcast tab will take over the camera
      streamRef.current?.getTracks().forEach(t => t.stop());
      streamRef.current = null;

      // Open the broadcaster page in a new tab
      window.open(`/go-live/${stream.id}`, '_blank');

      toast.success("You're Live! 🔴 Your followers have been notified.");
      router.push('/feed');
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? 'Failed to start stream';
      toast.error(msg);
      setIsStarting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              // Stop preview before navigating away
              streamRef.current?.getTracks().forEach(t => t.stop());
              router.back();
            }}
            className="p-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">Go Live</h1>
        </div>

        <div className="space-y-5">
          {/* ── Camera preview ── */}
          <Card className="overflow-hidden">
            <div className="aspect-video bg-black flex items-center justify-center relative">
              {/* Live <video> element — always rendered so the ref is available */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                  previewReady && cameraOn ? 'opacity-100' : 'opacity-0'
                }`}
              />

              {/* Camera-off overlay */}
              {previewReady && !cameraOn && (
                <div className="absolute inset-0 bg-black flex items-center justify-center">
                  <div className="text-center space-y-2">
                    <CameraOff className="h-10 w-10 text-muted-foreground mx-auto" />
                    <p className="text-muted-foreground text-sm">Camera is off</p>
                  </div>
                </div>
              )}

              {/* Permission / device error */}
              {permissionError && (
                <div className="absolute inset-0 bg-black/80 flex items-center justify-center p-6">
                  <div className="text-center space-y-3 max-w-xs">
                    <AlertCircle className="h-10 w-10 text-destructive mx-auto" />
                    <p className="text-sm text-muted-foreground">{permissionError}</p>
                    <Button size="sm" variant="outline" onClick={startPreview}>
                      Try Again
                    </Button>
                  </div>
                </div>
              )}

              {/* Loading shimmer while waiting for permission */}
              {!previewReady && !permissionError && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                    <p className="text-muted-foreground text-xs">Starting camera…</p>
                  </div>
                </div>
              )}

              {/* Camera / mic control bar — always visible over the preview */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 z-10">
                <Button
                  variant={cameraOn ? 'secondary' : 'destructive'}
                  size="icon"
                  className="rounded-full h-10 w-10 shadow-lg"
                  onClick={handleToggleCamera}
                  aria-label={cameraOn ? 'Turn camera off' : 'Turn camera on'}
                >
                  {cameraOn ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4" />}
                </Button>
                <Button
                  variant={micOn ? 'secondary' : 'destructive'}
                  size="icon"
                  className="rounded-full h-10 w-10 shadow-lg"
                  onClick={handleToggleMic}
                  aria-label={micOn ? 'Mute mic' : 'Unmute mic'}
                >
                  {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                </Button>
              </div>

              {/* LIVE pill — shown once preview is running */}
              {previewReady && (
                <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-2.5 py-1 rounded-full">
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-[11px] font-bold  text-primary dark:text-white tracking-wide">
                    PREVIEW
                  </span>
                </div>
              )}
            </div>
          </Card>

          {/* ── Stream details (no description) ── */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Stream Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  placeholder="What's your stream about?"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  maxLength={100}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="comments" className="flex items-center gap-2 cursor-pointer">
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  Allow comments
                </Label>
                <Switch id="comments" checked={allowComments} onCheckedChange={setAllowComments} />
              </div>
            </CardContent>
          </Card>

          <p className="text-xs text-muted-foreground text-center px-2">
            Your broadcast will open in a new tab. Make sure pop-ups are allowed for this site.
          </p>

          <Button
            onClick={handleGoLive}
            size="lg"
            className="w-full gap-2 bg-primary hover:bg-primary/90 dark:text-white  text-primary"
            disabled={isStarting || !!permissionError}
          >
            <Radio className="h-5 w-5" />
            {isStarting ? 'Starting…' : 'Go Live'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default GoLive;
