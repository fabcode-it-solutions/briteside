/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useUpload } from '@/hooks/useUpload';
import { useToast } from '@/contexts/ToastContext';
import { buildFilterStyle, StickerOverlay, TextOverlay } from '@/types/story';
import StoryCanvas from './Storycanvas';
import { Download } from 'lucide-react';
import { apiClient } from '@/lib/api-client';

interface StoryShareStepProps {
  file: File;
  mediaSrc: string;
  mediaType: 'image' | 'video';
  textOverlays: TextOverlay[];
  stickerOverlays: StickerOverlay[];
  selectedFilter: number;
  brightness: number;
  contrastVal: number;
  saturation: number;
  warmth: number;
  drawingDataUrl: string | null;
  onBack: () => void;
}

const POLL_STICKER_NAMES = ['Poll', 'Quiz', 'Slider', 'Question'] as const;
type PollStickerName = (typeof POLL_STICKER_NAMES)[number];

function stickerNameToPollType(name: string): string {
  const map: Record<string, string> = {
    Poll: 'poll',
    Quiz: 'quiz',
    Slider: 'slider',
    Question: 'question',
  };
  return map[name] ?? 'poll';
}

function buildPollMeta(
  stickerName: string,
  data: Record<string, string>,
  stickerId: string
): Record<string, unknown> {
  if (stickerName === 'Poll') {
    const count = Math.max(2, parseInt(data.optionCount || '2', 10));
    const options = Array.from(
      { length: count },
      (_, i) => data[`option${i + 1}`] || `Option ${i + 1}`
    );
    return { options, stickerId };
  }
  if (stickerName === 'Quiz') {
    const count = Math.max(2, Math.min(4, parseInt(data.optionCount || '4', 10)));
    const fb = ['A', 'B', 'C', 'D'];
    const options = Array.from({ length: count }, (_, i) => data[`option${i + 1}`] || fb[i]);
    const correctIndex = options.indexOf(data.correct ?? '');
    return { options, correctOption: correctIndex >= 0 ? correctIndex : 0, stickerId };
  }
  if (stickerName === 'Slider') return { emoji: data.emoji || '❤️', stickerId };
  if (stickerName === 'Question') return { stickerId };
  return { stickerId };
}

function getPollQuestion(stickerName: string, data: Record<string, string>): string {
  if (stickerName === 'Poll' || stickerName === 'Quiz') return data.question || 'Untitled';
  if (stickerName === 'Slider') return data.question || 'How much?';
  if (stickerName === 'Question') return data.prompt || 'Ask me anything';
  return 'Untitled';
}

async function createStoryPollFromSticker(
  storyId: string,
  sticker: StickerOverlay
): Promise<string | null> {
  const type = stickerNameToPollType(sticker.name);
  const question = getPollQuestion(sticker.name, sticker.data ?? {});
  const meta = buildPollMeta(sticker.name, sticker.data ?? {}, sticker.id); // ← pass sticker.id
  const res = await apiClient.post(`/social/stories/${storyId}/polls`, { type, question, meta });
  return res?.data?.poll?.id ?? null;
}

export default function StoryShareStep({
  file,
  mediaSrc,
  mediaType,
  textOverlays,
  stickerOverlays,
  selectedFilter,
  brightness,
  contrastVal,
  saturation,
  warmth,
  drawingDataUrl,
  onBack,
}: StoryShareStepProps) {
  const router = useRouter();
  const { createStory } = useSocialApi();
  const { uploadFile } = useUpload();
  const { success: showSuccess, error: showError } = useToast();

  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [caption, setCaption] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'followers'>('public');
  const [hideViewCount, setHideViewCount] = useState(false);
  const [disableComments, setDisableComments] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const filterStyle = buildFilterStyle(selectedFilter, brightness, contrastVal, saturation, warmth);
  const pollStickers = stickerOverlays.filter(s =>
    (POLL_STICKER_NAMES as readonly string[]).includes(s.name)
  );

  // ── Download handler ─────────────────────────────────────────────────────
  const handleDownload = useCallback(async () => {
    setDownloading(true);
    try {
      if (mediaType === 'video') {
        const response = await fetch(mediaSrc);
        const blob = await response.blob();
        const ext = blob.type.includes('mp4') ? 'mp4' : blob.type.split('/')[1] || 'mp4';
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `story.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
        return;
      }
      const CANVAS_W = 1080;
      const CANVAS_H = 1920;
      const offscreen = document.createElement('canvas');
      offscreen.width = CANVAS_W;
      offscreen.height = CANVAS_H;
      const ctx = offscreen.getContext('2d');
      if (!ctx) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej(new Error('Image load failed'));
        img.src = mediaSrc;
      });
      if (filterStyle) ctx.filter = filterStyle;
      ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
      ctx.filter = 'none';
      if (drawingDataUrl) {
        const drawImg = new Image();
        await new Promise<void>(res => {
          drawImg.onload = () => res();
          drawImg.src = drawingDataUrl;
        });
        ctx.drawImage(drawImg, 0, 0, CANVAS_W, CANVAS_H);
      }
      for (const overlay of textOverlays) {
        const x = (overlay.x / 100) * CANVAS_W;
        const y = (overlay.y / 100) * CANVAS_H;
        const w = (overlay.width / 100) * CANVAS_W;
        const h = (overlay.height / 100) * CANVAS_H;
        ctx.save();
        ctx.font = `${overlay.fontStyle === 'italic' ? 'italic ' : ''}${overlay.fontWeight === 'bold' ? 'bold ' : ''}${overlay.fontSize * 2}px ${overlay.fontFamily}`;
        ctx.textAlign = overlay.textAlign as CanvasTextAlign;
        ctx.textBaseline = 'middle';
        if (overlay.bgColor) {
          ctx.fillStyle = overlay.bgColor;
          ctx.beginPath();
          ctx.roundRect(x - w / 2, y - h / 2, w, h, 8);
          ctx.fill();
        } else {
          ctx.shadowColor = 'rgba(0,0,0,0.7)';
          ctx.shadowBlur = 8;
          ctx.shadowOffsetY = 2;
        }
        ctx.fillStyle = overlay.color;
        const textX =
          overlay.textAlign === 'left'
            ? x - w / 2 + 12
            : overlay.textAlign === 'right'
              ? x + w / 2 - 12
              : x;
        ctx.fillText(overlay.text, textX, y, w);
        ctx.restore();
      }
      for (const sticker of stickerOverlays) {
        const x = (sticker.x / 100) * CANVAS_W;
        const y = (sticker.y / 100) * CANVAS_H;
        const sizePx = (CANVAS_W / 5) * (sticker.size / 50);
        ctx.save();
        ctx.font = `${sizePx * 1.1}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (
          sticker.name === sticker.emoji ||
          ![
            'Poll',
            'Question',
            'Countdown',
            'Quiz',
            'Slider',
            'Location',
            'Hashtag',
            'Time',
            'Date',
            'Weather',
            'Link',
            'Mention',
          ].includes(sticker.name)
        ) {
          ctx.fillText(sticker.emoji, x, y);
        } else {
          ctx.font = `${sizePx * 0.8}px serif`;
          ctx.fillText(sticker.emoji, x, y);
        }
        ctx.restore();
      }
      offscreen.toBlob(blob => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'story.png';
        a.click();
        URL.revokeObjectURL(url);
      }, 'image/png');
    } catch (err) {
      console.error('Download failed:', err);
      const a = document.createElement('a');
      a.href = mediaSrc;
      a.download = file.name || 'story';
      a.click();
    } finally {
      setDownloading(false);
    }
  }, [mediaSrc, mediaType, filterStyle, drawingDataUrl, textOverlays, stickerOverlays, file.name]);

  // ── Share / publish handler ──────────────────────────────────────────────
  const handleShare = async () => {
    setSubmitting(true);
    try {
      const result = await uploadFile(file, 'social');
      const uploadedUrl = result?.url;
      if (!uploadedUrl) throw new Error('Upload failed to return a URL');
      const overlayMeta = {
        textOverlays,
        stickerOverlays,
        drawingDataUrl,
        filter: { index: selectedFilter, brightness, contrast: contrastVal, saturation, warmth },
        hideViewCount,
        disableComments,
      };
      const story = await createStory({
        mediaUrl: uploadedUrl,
        mediaType,
        caption: caption.trim() || undefined,
        visibility,
        hideViewCount,
        disableComments,
        meta: JSON.stringify(overlayMeta),
      });
      if (pollStickers.length > 0 && story?.id) {
        for (const pollSticker of pollStickers) {
          try {
            await createStoryPollFromSticker(story.id, pollSticker);
          } catch (pollErr) {
            console.error(`Failed to create poll for sticker ${pollSticker.name}:`, pollErr);
          }
        }
      }
      showSuccess('Story Posted! 🎉', 'Your story will be visible for 24 hours.');
      router.push('/feed');
    } catch (err) {
      console.error('Create story failed:', err);
      showError('Failed to Post Story', err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-4 py-3 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        {/* Back */}
        <button
          onClick={onBack}
          disabled={submitting}
          className="p-2 hover:bg-muted rounded-lg transition-colors disabled:opacity-40"
          aria-label="Back"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        {/* Title */}
        <span className="font-semibold">Share Story</span>

        {/* Right actions — Download + Share */}
        <div className="flex items-center gap-2">
          {/* Download button */}
          <button
            onClick={handleDownload}
            disabled={downloading || submitting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-muted/60 transition-colors text-sm font-medium disabled:opacity-50"
            aria-label="Download story"
          >
            {downloading ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                <span className="hidden sm:inline">Saving…</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Download</span>
              </>
            )}
          </button>

          {/* Share button */}
          <button
            onClick={handleShare}
            disabled={submitting}
            className="flex items-center gap-2 px-4 py-1.5 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60 min-w-[72px] justify-center"
          >
            {submitting ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                <span>Posting…</span>
              </>
            ) : (
              'Share'
            )}
          </button>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Preview */}
        <div className="flex-1 flex flex-col items-center justify-center bg-muted/20 p-4">
          <div ref={previewRef} className="relative">
            <StoryCanvas
              mediaSrc={mediaSrc}
              mediaType={mediaType}
              filterStyle={filterStyle}
              textOverlays={textOverlays}
              stickerOverlays={stickerOverlays}
              onTextOverlaysChange={() => {}}
              onStickerOverlaysChange={() => {}}
              drawCanvasRef={drawCanvasRef}
              activeTool="none"
              drawColor=""
              drawSize={0}
              readonly
            />
            {drawingDataUrl && (
              <img
                src={drawingDataUrl}
                alt=""
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'fill',
                  pointerEvents: 'none',
                  borderRadius: 'inherit',
                }}
              />
            )}
          </div>
        </div>

        {/* Settings panel */}
        <div className="w-full md:w-80 border-t md:border-t-0 md:border-l bg-background p-5 space-y-6 overflow-y-auto">
          {/* Caption */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">
              Caption <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <textarea
              value={caption}
              onChange={e => setCaption(e.target.value)}
              placeholder="Write a caption..."
              rows={3}
              maxLength={200}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <p className="text-xs text-muted-foreground text-right mt-1">{caption.length}/200</p>
          </div>

          {/* Visibility */}
          <div>
            <label className="text-sm font-medium mb-2 block">Who can see your story?</label>
            <div className="space-y-2">
              {[
                {
                  value: 'public' as const,
                  icon: '🌐',
                  title: 'Everyone',
                  desc: 'Visible to all users',
                },
                {
                  value: 'followers' as const,
                  icon: '👥',
                  title: 'Followers Only',
                  desc: 'Only your followers can see',
                },
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setVisibility(opt.value)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-colors text-left ${visibility === opt.value ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50'}`}
                >
                  <span className="text-xl">{opt.icon}</span>
                  <div>
                    <p className="text-sm font-medium">{opt.title}</p>
                    <p className="text-xs text-muted-foreground">{opt.desc}</p>
                  </div>
                  {visibility === opt.value && (
                    <span className="ml-auto  text-primary dark:text-white text-sm">✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-3 border-t border-border pt-4">
            {[
              { label: '👁 Hide view count', checked: hideViewCount, setter: setHideViewCount },
              {
                label: '💬 Turn off commenting',
                checked: disableComments,
                setter: setDisableComments,
              },
            ].map(({ label, checked, setter }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-sm">{label}</span>
                <button
                  onClick={() => setter(!checked)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-muted'}`}
                >
                  <span
                    className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${checked ? 'left-5' : 'left-0.5'}`}
                  />
                </button>
              </div>
            ))}
          </div>

          {/* Poll sticker notice */}
          {pollStickers.length > 0 && (
            <div className="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 px-4 py-3 text-sm rounded-lg">
              <p className="font-semibold text-indigo-900 dark:text-indigo-300 mb-1">
                {pollStickers.map(s => s.emoji).join(' ')}{' '}
                {pollStickers.map(s => s.name).join(', ')} included
              </p>
              <p className="text-indigo-700 dark:text-indigo-400 text-xs">
                Viewers will be able to respond. You&rsquo;ll see results in your story analytics.
              </p>
            </div>
          )}

          {/* Overlays summary */}
          {(textOverlays.length > 0 || stickerOverlays.length > 0 || drawingDataUrl) && (
            <div className="bg-primary/5 border border-primary/15 rounded-xl p-3 space-y-1.5">
              <p className="text-xs font-semibold text-foreground">Added to your story:</p>
              <div className="flex flex-wrap gap-1.5 items-center">
                {drawingDataUrl && (
                  <span className="text-[10px] bg-muted rounded px-1.5 py-0.5 text-muted-foreground">
                    ✏️ Drawing
                  </span>
                )}
                {stickerOverlays.map(s => (
                  <span key={s.id} className="text-base" title={s.name}>
                    {s.emoji}
                  </span>
                ))}
                {textOverlays.map(t => (
                  <span
                    key={t.id}
                    className="text-[10px] bg-muted rounded px-1.5 py-0.5 text-muted-foreground truncate max-w-[80px]"
                  >
                    {t.text}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Footer note */}
          <div className="bg-muted/40 border border-border rounded-xl p-4 text-center">
            <p className="text-xs text-muted-foreground leading-relaxed">
              🕐 Your story will be visible for{' '}
              <span className="font-semibold text-foreground">24 hours</span>. You can delete it
              anytime.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
