'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Eye, Trash2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { StoryMediaWrapper } from '@/components/social/StoriesRow';

interface StoryUser {
  id: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  image?: string;
}

interface TransformedStory {
  url: string;
  type: 'image' | 'video';
  viewsCount?: number;
  __storyId?: string;
  user?: StoryUser;
  isViewed?: boolean;
  userId?: string;
  caption?: string;
  meta?: string | object | null;
  header?: { heading?: string };
}

interface CurrentUser {
  id: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  image?: string;
}

interface StoryModalProps {
  open: boolean;
  onClose: () => void;
  storyItems: unknown[];
  currentUser: CurrentUser | null;
  handleDelete: () => void;
  handleStoryStart: (story: TransformedStory, index?: number) => void;
  activeStoryIdx: number;
}
const STORY_DURATION = 7000;
export default function StoryModal({
  open,
  onClose,
  storyItems,
  currentUser,
  handleDelete,
  handleStoryStart,
  activeStoryIdx,
}: StoryModalProps) {
  const router = useRouter();
  const stories = storyItems as TransformedStory[];

  const [currentIdx, setCurrentIdx] = useState(activeStoryIdx);
  const [progress, setProgress] = useState(0); // 0-100
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const elapsedRef = useRef<number>(0);

  const story = stories[currentIdx] as TransformedStory | undefined;
  const user = story?.user;
  const displayName = user
    ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || ''
    : '';
  useEffect(() => {
    if (open) {
      setCurrentIdx(activeStoryIdx);
      setProgress(0);
      elapsedRef.current = 0;
    }
  }, [activeStoryIdx, open]);
  useEffect(() => {
    if (!open || !story) return;
    handleStoryStart(story, currentIdx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIdx, open]);

  const clearTimer = useCallback(() => {
    if (progressRef.current) {
      clearInterval(progressRef.current);
      progressRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    clearTimer();
    startTimeRef.current = Date.now() - elapsedRef.current;

    progressRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const pct = Math.min(100, (elapsed / STORY_DURATION) * 100);
      setProgress(pct);
      elapsedRef.current = elapsed;

      if (pct >= 100) {
        clearTimer();
        setCurrentIdx(prev => {
          if (prev + 1 >= stories.length) {
            onClose();
            return prev;
          }
          elapsedRef.current = 0;
          setProgress(0);
          return prev + 1;
        });
      }
    }, 50);
  }, [clearTimer, stories.length, onClose]);

  useEffect(() => {
    if (!open) {
      clearTimer();
      return;
    }
    if (paused) {
      clearTimer();
      return;
    }
    if (story?.type === 'video') return;
    startTimer();
    return clearTimer;
  }, [open, paused, currentIdx, story?.type, startTimer, clearTimer]);
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || story?.type !== 'video') return;

    const onTimeUpdate = () => {
      if (vid.duration) {
        setProgress((vid.currentTime / vid.duration) * 100);
      }
    };
    const onEnded = () => {
      if (currentIdx + 1 >= stories.length) {
        onClose();
      } else {
        setCurrentIdx(prev => prev + 1);
        setProgress(0);
        elapsedRef.current = 0;
      }
    };
    const onCanPlay = () => {
      if (!paused) vid.play().catch(() => {});
    };

    vid.addEventListener('timeupdate', onTimeUpdate);
    vid.addEventListener('ended', onEnded);
    vid.addEventListener('canplay', onCanPlay);
    return () => {
      vid.removeEventListener('timeupdate', onTimeUpdate);
      vid.removeEventListener('ended', onEnded);
      vid.removeEventListener('canplay', onCanPlay);
    };
  }, [currentIdx, story?.type, paused, stories.length, onClose]);
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (paused) vid.pause();
    else vid.play().catch(() => {});
  }, [paused]);

  const goTo = useCallback(
    (idx: number) => {
      if (idx < 0) {
        onClose();
        return;
      }
      if (idx >= stories.length) {
        onClose();
        return;
      }
      clearTimer();
      setCurrentIdx(idx);
      setProgress(0);
      elapsedRef.current = 0;
    },
    [stories.length, onClose, clearTimer]
  );
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goTo(currentIdx + 1);
      if (e.key === 'ArrowLeft') goTo(currentIdx - 1);
      if (e.key === 'Escape') onClose();
      if (e.key === ' ') setPaused(p => !p);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, currentIdx, goTo, onClose]);
  useEffect(() => {
    if (!open) clearTimer();
  }, [open, clearTimer]);

  if (!open || !story) return null;

  const isOwner = story.user?.id === currentUser?.id;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.88)' }}
    >
      <div className="absolute inset-0" onClick={onClose} />
      <div
        className="relative flex-shrink-0"
        style={{
          height: 'min(90vh, 720px)',
          aspectRatio: '9/16',
          borderRadius: '20px',
          overflow: 'hidden',
          background: '#000',
          boxShadow: '0 32px 80px rgba(0,0,0,0.7)',
          zIndex: 1,
        }}
        onClick={e => e.stopPropagation()}
        onPointerDown={() => setPaused(true)}
        onPointerUp={() => setPaused(false)}
        onPointerLeave={() => setPaused(false)}
      >
        {/* ── Progress bars ───────────────────────────────────────── */}
        <div
          style={{
            position: 'absolute',
            top: 10,
            left: 10,
            right: 10,
            display: 'flex',
            gap: 4,
            zIndex: 30,
          }}
        >
          {stories.map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 3,
                borderRadius: 99,
                background: 'rgba(255,255,255,0.35)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  borderRadius: 99,
                  background: '#fff',
                  width: i < currentIdx ? '100%' : i === currentIdx ? `${progress}%` : '0%',
                  transition: i === currentIdx ? 'none' : undefined,
                }}
              />
            </div>
          ))}
        </div>
        {user && (
          <div
            style={{
              position: 'absolute',
              top: 22,
              left: 12,
              right: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              zIndex: 30,
            }}
          >
            <button
              onClick={e => {
                e.stopPropagation();
                router.push(`/profile/${user.id}`);
              }}
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                border: '2px solid rgba(255,255,255,0.8)',
                overflow: 'hidden',
                background: '#333',
                cursor: 'pointer',
                flexShrink: 0,
              }}
            >
              {user.image ? (
                <Image
                  src={user.image}
                  alt={displayName}
                  width={36}
                  height={36}
                  style={{ objectFit: 'cover', width: '100%', height: '100%' }}
                />
              ) : (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    background: 'linear-gradient(135deg,#8b5cf6,#ec4899)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    fontWeight: 700,
                    fontSize: 13,
                  }}
                >
                  {(user.firstName?.[0] || user.username?.[0] || '?').toUpperCase()}
                </div>
              )}
            </button>

            <div style={{ flex: 1, minWidth: 0 }}>
              <p
                style={{
                  color: '#fff',
                  fontWeight: 600,
                  fontSize: 13,
                  textShadow: '0 1px 4px rgba(0,0,0,0.6)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {displayName}
              </p>
              {story.header?.heading && (
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 1 }}>
                  {story.header.heading}
                </p>
              )}
            </div>

            {paused && (
              <div
                style={{
                  background: 'rgba(0,0,0,0.5)',
                  borderRadius: 20,
                  padding: '2px 10px',
                  color: '#fff',
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                ⏸ Hold
              </div>
            )}
          </div>
        )}
        <StoryMediaWrapper meta={story.meta}>
          {story.type === 'video' ? (
            <video
              ref={videoRef}
              key={`video-${currentIdx}`}
              src={story.url}
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              autoPlay
              muted
              playsInline
            />
          ) : (
            <img
              key={`img-${currentIdx}`}
              src={story.url}
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          )}
        </StoryMediaWrapper>
        {story.caption && (
          <div
            style={{
              position: 'absolute',
              bottom: isOwner ? 56 : 16,
              left: 12,
              right: 12,
              zIndex: 30,
              background: 'rgba(0,0,0,0.45)',
              borderRadius: 10,
              padding: '6px 12px',
              backdropFilter: 'blur(6px)',
            }}
          >
            <p style={{ color: '#fff', fontSize: 13, textAlign: 'center', lineHeight: 1.5 }}>
              {story.caption}
            </p>
          </div>
        )}
        {isOwner && (
          <div
            style={{
              position: 'absolute',
              bottom: 14,
              left: 12,
              right: 12,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              zIndex: 30,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(0,0,0,0.45)',
                borderRadius: 20,
                padding: '4px 12px',
                backdropFilter: 'blur(6px)',
              }}
            >
              <Eye size={15} color="#fff" />
              <span style={{ color: '#fff', fontSize: 12, fontWeight: 600 }}>
                {story.viewsCount ?? 0}
              </span>
            </div>

            <button
              onClick={e => {
                e.stopPropagation();
                handleDelete();
              }}
              style={{
                background: 'rgba(0,0,0,0.45)',
                border: 'none',
                borderRadius: '50%',
                width: 34,
                height: 34,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                backdropFilter: 'blur(6px)',
              }}
              title="Delete story"
            >
              <Trash2 size={15} color="#ff6b6b" />
            </button>
          </div>
        )}
        <div
          style={{ position: 'absolute', inset: 0, display: 'flex', zIndex: 20 }}
          onPointerDown={e => e.stopPropagation()}
        >
          <div
            style={{ flex: 1, cursor: currentIdx > 0 ? 'pointer' : 'default' }}
            onClick={e => {
              e.stopPropagation();
              goTo(currentIdx - 1);
            }}
          />
          <div
            style={{ flex: 1, cursor: 'pointer' }}
            onClick={e => {
              e.stopPropagation();
              goTo(currentIdx + 1);
            }}
          />
        </div>
      </div>
      {currentIdx > 0 && (
        <button
          onClick={e => {
            e.stopPropagation();
            goTo(currentIdx - 1);
          }}
          style={{
            position: 'absolute',
            left: 'calc(50% - min(45vh,360px) - 52px)',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'rgba(255,255,255,0.12)',
            border: 'none',
            borderRadius: '50%',
            width: 40,
            height: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 2,
            backdropFilter: 'blur(6px)',
          }}
        >
          <ChevronLeft size={22} color="#fff" />
        </button>
      )}

      {currentIdx < stories.length - 1 && (
        <button
          onClick={e => {
            e.stopPropagation();
            goTo(currentIdx + 1);
          }}
          style={{
            position: 'absolute',
            right: 'calc(50% - min(45vh,360px) - 52px)',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'rgba(255,255,255,0.12)',
            border: 'none',
            borderRadius: '50%',
            width: 40,
            height: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 2,
            backdropFilter: 'blur(6px)',
          }}
        >
          <ChevronRight size={22} color="#fff" />
        </button>
      )}

      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 20,
          right: 20,
          background: 'rgba(255,255,255,0.12)',
          border: 'none',
          borderRadius: '50%',
          width: 38,
          height: 38,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 60,
          backdropFilter: 'blur(6px)',
        }}
      >
        <X size={18} color="#fff" />
      </button>
    </div>
  );
}
