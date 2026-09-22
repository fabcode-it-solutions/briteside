/* eslint-disable @typescript-eslint/no-explicit-any */
import { StickerOverlay } from '@/types/story';
import React, { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';

export type StoryPollData = {
  id: string;
  type: 'poll' | 'quiz' | 'slider' | 'question';
  question: string;
  meta: Record<string, any>;
  myResponse: {
    response?: { value?: number; optionIndex?: number; text?: string };
    value?: number;
    optionIndex?: number;
    text?: string;
    isCorrect?: boolean | null;
    createdAt?: string;
  } | null;
  analytics: {
    total: number;
    average?: number | null;
    min?: number | null;
    max?: number | null;
    options?: { label: string; count: number; percentage: number; isCorrect?: boolean }[];
    answers?: { userId: string; text: string; createdAt: string }[];
    correctCount?: number;
  } | null;
};

// ── Flatten myResponse ────────────────────────────────────────────────────────
function getMyResponseValue(myResponse: StoryPollData['myResponse']): {
  optionIndex: number | null;
  value: number | null;
  text: string | null;
} {
  if (!myResponse) return { optionIndex: null, value: null, text: null };
  const nested = myResponse.response;
  return {
    optionIndex: nested?.optionIndex ?? myResponse.optionIndex ?? null,
    value: nested?.value ?? myResponse.value ?? null,
    text: nested?.text ?? myResponse.text ?? null,
  };
}

interface Props {
  sticker: StickerOverlay;
  scalePx: number;
  isViewer?: boolean;
  storyId?: string;
  pollData?: StoryPollData | null;
  polls?: StoryPollData[] | null;
  isOwner?: boolean;
  stickerIndexAmongType?: number;
}

// ── Countdown hook ────────────────────────────────────────────────────────────
function useCountdown(dateStr: string, timeStr: string) {
  const getMs = () => {
    if (!dateStr) return 0;
    const target = new Date(`${dateStr}T${timeStr || '00:00'}:00`);
    return Math.max(0, target.getTime() - Date.now());
  };
  const [ms, setMs] = useState(getMs);
  useEffect(() => {
    const id = setInterval(() => setMs(getMs()), 1000);
    return () => clearInterval(id);
  }, [dateStr, timeStr]);
  return ms;
}

async function postPollResponse(
  storyId: string,
  rawResponse: { optionIndex?: number; value?: number; text?: string },
  pollData: StoryPollData,
  stickerType: 'poll' | 'quiz' | 'slider' | 'question'
): Promise<void> {
  if (!storyId) throw new Error('postPollResponse: storyId is missing');
  if (!pollData?.id) throw new Error('postPollResponse: pollData.id is missing');

  let response: Record<string, unknown>;

  switch (stickerType) {
    case 'poll':
    case 'quiz':
      if (typeof rawResponse.optionIndex !== 'number')
        throw new Error(`optionIndex required for ${stickerType}`);
      response = { optionIndex: rawResponse.optionIndex };
      break;
    case 'slider':
      if (typeof rawResponse.value !== 'number') throw new Error('value required for slider');
      response = { value: Math.max(0, Math.min(100, rawResponse.value)) };
      break;
    case 'question':
      if (typeof rawResponse.text !== 'string' || !rawResponse.text.trim())
        throw new Error('text required for question');
      response = { text: rawResponse.text.trim() };
      break;
    default:
      response = rawResponse;
  }

  await apiClient.post(`/social/stories/${storyId}/polls/${pollData.id}/respond`, { response });
}

export function resolvePollData(
  sticker: StickerOverlay,
  stickerType: 'poll' | 'quiz' | 'slider' | 'question' | null,
  polls: StoryPollData[] | null | undefined,
  pollDataProp: StoryPollData | null | undefined,
  stickerIndexAmongType = 0
): StoryPollData | null {
  if (!stickerType) return null;

  if (polls && polls.length > 0) {
    if (sticker.id) {
      const byStickerId = polls.find(p => p.meta?.stickerId === sticker.id);
      if (byStickerId) return byStickerId;
    }

    const byType = polls.filter(p => p.type === stickerType);
    if (byType.length === 1) return byType[0];
    if (byType.length > 1) {
      return byType[stickerIndexAmongType] ?? byType[0];
    }
  }

  if (pollDataProp) return pollDataProp;
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────

export default function StickerWidget({
  sticker,
  scalePx,
  isViewer = false,
  storyId,
  pollData: pollDataProp,
  polls,
  isOwner = false,
  stickerIndexAmongType = 0,
}: Props) {
  const stickerTypeMap: Record<string, 'poll' | 'quiz' | 'slider' | 'question'> = {
    Poll: 'poll',
    Quiz: 'quiz',
    Slider: 'slider',
    Question: 'question',
  };
  const stickerType = stickerTypeMap[sticker.name] ?? null;
  const pollData = resolvePollData(
    sticker,
    stickerType,
    polls,
    pollDataProp,
    stickerIndexAmongType
  );

  const d = sticker.data || {};
  const fs = (n: number) => `${(scalePx / 50) * n}px`;
  const pad = (x: number, y: number) => `${(scalePx / 50) * y}px ${(scalePx / 50) * x}px`;
  const gap = (n: number) => `${(scalePx / 50) * n}px`;
  const r = (n: number) => `${(scalePx / 50) * n}px`;

  const base: React.CSSProperties = {
    borderRadius: r(16),
    boxShadow: '0 4px 24px rgba(0,0,0,0.35)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    textAlign: 'center' as const,
    userSelect: 'none' as const,
    whiteSpace: 'nowrap' as const,
    display: 'inline-flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
  };

  const commonProps: CommonProps = {
    sticker,
    base,
    fs,
    pad,
    gap,
    r,
    scalePx,
    isViewer,
    storyId,
    pollData,
    isOwner,
    stickerType: stickerType ?? 'poll',
  };

  if (sticker.name === sticker.emoji) {
    const sz = `${scalePx * 1.2}px`;
    return (
      <div
        style={{
          width: sz,
          height: sz,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          userSelect: 'none',
        }}
      >
        <span
          style={{
            fontSize: `${scalePx * 1.1}px`,
            lineHeight: 1,
            display: 'block',
            filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.45))',
            userSelect: 'none',
          }}
        >
          {sticker.emoji}
        </span>
      </div>
    );
  }

  if (sticker.name === 'Poll') return <PollWidget {...commonProps} />;
  if (sticker.name === 'Question') return <QuestionWidget {...commonProps} />;
  if (sticker.name === 'Quiz') return <QuizWidget {...commonProps} />;
  if (sticker.name === 'Slider') return <SliderWidget {...commonProps} />;
  if (sticker.name === 'Countdown') return <LiveCountdown {...commonProps} />;

  if (sticker.name === 'Location') {
    const lat = d.lat ? parseFloat(d.lat) : null;
    const lon = d.lon ? parseFloat(d.lon) : null;
    const place = d.place || 'Select location';
    const mapsUrl =
      lat && lon
        ? `https://www.google.com/maps?q=${lat},${lon}`
        : `https://www.google.com/maps/search/${encodeURIComponent(place)}`;
    const inner = (
      <>
        <span style={{ fontSize: fs(14) }}>📍</span>
        <div
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1px' }}
        >
          <span
            style={{
              fontSize: fs(11),
              color: '#111',
              maxWidth: `${scalePx * 3}px`,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            {place}
          </span>
          {isViewer && (
            <span style={{ fontSize: fs(8), color: '#666', fontWeight: 500 }}>Tap to view map</span>
          )}
        </div>
      </>
    );
    const s: React.CSSProperties = {
      display: 'flex',
      alignItems: 'center',
      gap: gap(6),
      background: '#fff',
      padding: pad(12, 8),
      borderRadius: r(20),
      boxShadow: '0 4px 20px rgba(0,0,0,0.28)',
      fontWeight: 700,
      textDecoration: 'none',
    };
    if (!isViewer) return <div style={s}>{inner}</div>;
    return (
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{ ...s, cursor: 'pointer' }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.transform = 'scale(1.04)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
        }}
      >
        {inner}
      </a>
    );
  }

  if (sticker.name === 'Hashtag')
    return (
      <div style={{ ...base, background: 'rgba(255,255,255,0.97)', padding: pad(12, 8) }}>
        <span style={{ fontSize: fs(14), fontWeight: 800, color: '#000' }}>
          {d.tag || '#trending'}
        </span>
      </div>
    );
  if (sticker.name === 'Time')
    return (
      <div style={{ ...base, background: 'rgba(0,0,0,0.65)', padding: pad(12, 6) }}>
        <span style={{ fontSize: fs(22), fontWeight: 700, color: '#fff', letterSpacing: '0.05em' }}>
          {d.time || '12:00'}
        </span>
      </div>
    );
  if (sticker.name === 'Date')
    return (
      <div
        style={{
          ...base,
          flexDirection: 'row',
          background: 'rgba(255,255,255,0.97)',
          padding: pad(12, 8),
          gap: gap(5),
        }}
      >
        <span style={{ fontSize: fs(16) }}>📅</span>
        <span style={{ fontSize: fs(12), fontWeight: 700, color: '#000' }}>
          {d.date || new Date().toLocaleDateString()}
        </span>
      </div>
    );
  if (sticker.name === 'Weather') return <WeatherWidget {...commonProps} />;

  if (sticker.name === 'Link') {
    const url = d.url || '#';
    const safeUrl = url.startsWith('http') ? url : `https://${url}`;
    const inner = (
      <>
        <span style={{ fontSize: fs(16) }}>🔗</span>
        <span
          style={{
            fontSize: fs(11),
            fontWeight: 600,
            color: '#3b82f6',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: `${scalePx * 3}px`,
          }}
        >
          {d.label || d.url || 'Tap to visit'}
        </span>
      </>
    );
    const s: React.CSSProperties = {
      ...base,
      flexDirection: 'row',
      background: 'rgba(255,255,255,0.97)',
      padding: pad(12, 8),
      gap: gap(6),
      maxWidth: `${scalePx * 4}px`,
      textDecoration: 'none',
    };
    if (!isViewer) return <div style={s}>{inner}</div>;
    return (
      <a
        href={safeUrl}
        target="_blank"
        rel="noopener noreferrer"
        style={{ ...s, cursor: 'pointer' }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.transform = 'scale(1.04)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
        }}
      >
        {inner}
      </a>
    );
  }

  if (sticker.name === 'Mention')
    return (
      <div style={{ ...base, background: 'rgba(255,255,255,0.97)', padding: pad(12, 8) }}>
        <span style={{ fontSize: fs(13), fontWeight: 700, color: '#000' }}>
          {d.username || '@username'}
        </span>
      </div>
    );

  return (
    <span
      style={{
        fontSize: `${scalePx}px`,
        lineHeight: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.4))',
      }}
    >
      {sticker.emoji}
    </span>
  );
}

type CommonProps = {
  sticker: StickerOverlay;
  base: React.CSSProperties;
  fs: (n: number) => string;
  pad: (x: number, y: number) => string;
  gap: (n: number) => string;
  r: (n: number) => string;
  scalePx: number;
  isViewer?: boolean;
  storyId?: string;
  pollData?: StoryPollData | null;
  isOwner?: boolean;
  stickerType: 'poll' | 'quiz' | 'slider' | 'question';
};

// ── Question widget ───────────────────────────────────────────────────────────
function QuestionWidget({
  sticker,
  base,
  fs,
  pad,
  gap,
  r,
  scalePx,
  isViewer,
  isOwner,
  storyId,
  pollData,
  stickerType,
}: CommonProps) {
  const d = sticker.data || {};
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [myPrevResponse, setMyPrevResponse] = useState<string | null>(null);

  const canInteract = isViewer && !!pollData && !!storyId && !isOwner;

  // ── KEY FIX: restore previous response on every pollData change ──
  // Using JSON.stringify as dependency so effect re-runs when myResponse
  // content changes (e.g. story reopened, same pollData.id but response now set)
  useEffect(() => {
    const { text } = getMyResponseValue(pollData?.myResponse ?? null);
    if (text != null) {
      setMyPrevResponse(text);
      setAnswer(text);
      setSubmitted(true);
    } else {
      setMyPrevResponse(null);
      setAnswer('');
      setSubmitted(false);
    }
  }, [JSON.stringify(pollData?.myResponse)]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async () => {
    if (!answer.trim() || submitting || submitted || !canInteract) return;
    const { text: existing } = getMyResponseValue(pollData!.myResponse);
    if (existing != null) {
      setSubmitted(true);
      return;
    }
    setSubmitting(true);
    try {
      await postPollResponse(storyId!, { text: answer.trim() }, pollData!, stickerType);
      setMyPrevResponse(answer.trim());
      setSubmitted(true);
    } catch (err) {
      console.error('QuestionWidget submit failed:', err);
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const count = pollData?.analytics?.total ?? 0;

  if (isOwner) {
    return (
      <div
        style={{
          ...base,
          background: 'rgba(255,255,255,0.97)',
          padding: pad(16, 12),
          minWidth: `${scalePx * 3.8}px`,
        }}
      >
        <p
          style={{
            fontSize: fs(9),
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#888',
            marginBottom: gap(6),
          }}
        >
          {d.prompt || 'Ask me anything'}
        </p>
        <div
          style={{
            background: '#f0f0f0',
            borderRadius: r(8),
            padding: pad(10, 6),
            fontSize: fs(10),
            color: '#666',
          }}
        >
          {count} {count === 1 ? 'reply' : 'replies'}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        ...base,
        background: 'rgba(255,255,255,0.97)',
        padding: pad(16, 12),
        minWidth: `${scalePx * 3.8}px`,
      }}
    >
      <p
        style={{
          fontSize: fs(9),
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: '#888',
          marginBottom: gap(6),
        }}
      >
        {d.prompt || 'Ask me anything'}
      </p>
      {!pollData ? (
        <div
          style={{
            background: '#f0f0f0',
            borderRadius: r(8),
            padding: pad(10, 6),
            fontSize: fs(10),
            color: '#999',
            fontStyle: 'italic',
          }}
        >
          Responses unavailable
        </div>
      ) : submitted ? (
        <div
          style={{
            background: '#f0fdf4',
            borderRadius: r(8),
            padding: pad(10, 6),
            color: '#16a34a',
            fontSize: fs(10),
            fontWeight: 600,
            whiteSpace: 'normal',
            textAlign: 'center',
          }}
        >
          ✓ {myPrevResponse ? `"${myPrevResponse}"` : 'Reply sent!'}
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: gap(6),
            width: '100%',
            whiteSpace: 'normal',
          }}
        >
          <input
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            placeholder="Type your answer..."
            style={{
              width: '100%',
              background: '#f0f0f0',
              border: 'none',
              borderRadius: r(8),
              padding: `${(scalePx / 50) * 7}px ${(scalePx / 50) * 10}px`,
              fontSize: fs(11),
              color: '#111',
              outline: 'none',
            }}
          />
          <button
            onClick={handleSubmit}
            disabled={!answer.trim() || submitting || !canInteract}
            style={{
              background: '#6366f1',
              color: 'white',
              border: 'none',
              borderRadius: r(8),
              padding: `${(scalePx / 50) * 5}px`,
              fontSize: fs(10),
              fontWeight: 700,
              cursor: !answer.trim() || submitting || !canInteract ? 'not-allowed' : 'pointer',
              opacity: !answer.trim() || submitting || !canInteract ? 0.5 : 1,
            }}
          >
            {submitting ? 'Sending…' : 'Send ↗'}
          </button>
        </div>
      )}
    </div>
  );
}

// ── Quiz widget ───────────────────────────────────────────────────────────────
function QuizWidget({
  sticker,
  base,
  fs,
  pad,
  gap,
  r,
  scalePx,
  isViewer,
  isOwner,
  storyId,
  pollData,
  stickerType,
}: CommonProps) {
  const d = sticker.data || {};
  const count = Math.max(2, Math.min(4, parseInt(d.optionCount || '4', 10)));
  const fb = ['A', 'B', 'C', 'D'];
  const opts = Array.from({ length: count }, (_, i) => d[`option${i + 1}`] || fb[i]);

  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const canInteract = isViewer && !!pollData && !!storyId && !isOwner;

  const correctIdx =
    typeof pollData?.meta?.correctOption === 'number'
      ? pollData.meta.correctOption // ← use this first (always correct)
      : opts.indexOf(d.correct ?? '');
  // ── KEY FIX: restore previous response on every pollData.myResponse change ──
  useEffect(() => {
    if (isOwner) {
      setRevealed(true);
      setSelected(null);
      return;
    }
    const { optionIndex: prevOption } = getMyResponseValue(pollData?.myResponse ?? null);
    if (prevOption !== null) {
      setSelected(prevOption);
      setRevealed(true);
    } else {
      setSelected(null);
      setRevealed(false);
    }
  }, [JSON.stringify(pollData?.myResponse), isOwner]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChoose = async (i: number) => {
    if (!canInteract || revealed || submitting) return;
    setSelected(i);
    setRevealed(true);
    setSubmitting(true);
    try {
      await postPollResponse(storyId!, { optionIndex: i }, pollData!, stickerType);
    } catch (err) {
      console.error('QuizWidget submit failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        ...base,
        background: '#4f46e5',
        padding: pad(16, 12),
        minWidth: `${scalePx * 3.5}px`,
      }}
    >
      <p
        style={{
          fontSize: fs(13),
          fontWeight: 700,
          color: '#fff',
          marginBottom: gap(8),
          whiteSpace: 'normal',
          textAlign: 'center',
          maxWidth: `${scalePx * 3}px`,
        }}
      >
        {d.question || 'Quiz time!'}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: gap(5), width: '100%' }}>
        {opts.map((opt, i) => {
          const isCorrect = revealed && i === correctIdx;
          const isWrong = revealed && i === selected && i !== correctIdx;
          const isClickable = canInteract && !revealed && !submitting;
          return (
            <div
              key={i}
              onClick={() => isClickable && handleChoose(i)}
              style={{
                background: isCorrect
                  ? 'rgba(34,197,94,0.35)'
                  : isWrong
                    ? 'rgba(239,68,68,0.35)'
                    : 'rgba(255,255,255,0.2)',
                border: `1px solid ${isCorrect ? 'rgba(34,197,94,0.6)' : isWrong ? 'rgba(239,68,68,0.6)' : 'transparent'}`,
                borderRadius: r(8),
                padding: pad(8, 4),
                fontSize: fs(11),
                fontWeight: 500,
                color: '#fff',
                textAlign: 'center',
                cursor: isClickable ? 'pointer' : 'default',
                pointerEvents: isClickable ? 'auto' : 'none',
                transition: 'all 0.25s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: gap(4),
                whiteSpace: 'normal',
              }}
            >
              {opt}
              {isCorrect && <span style={{ fontSize: fs(10) }}>✓</span>}
              {isWrong && <span style={{ fontSize: fs(10) }}>✗</span>}
            </div>
          );
        })}
      </div>
      {revealed && !isOwner && (
        <p
          style={{
            fontSize: fs(8),
            color: 'rgba(255,255,255,0.85)',
            marginTop: gap(6),
            textAlign: 'center',
          }}
        >
          {selected === correctIdx ? '🎉 Correct!' : `Correct: ${opts[correctIdx] ?? '?'}`}
        </p>
      )}
      {isOwner && (
        <p
          style={{
            fontSize: fs(8),
            color: 'rgba(255,255,255,0.6)',
            marginTop: gap(6),
            textAlign: 'center',
          }}
        >
          ✓ Answer highlighted
        </p>
      )}
      {revealed && pollData?.analytics && (
        <p
          style={{
            fontSize: fs(7),
            color: 'rgba(255,255,255,0.5)',
            marginTop: gap(2),
            textAlign: 'center',
          }}
        >
          {pollData.analytics.total} responses
          {typeof pollData.analytics.correctCount === 'number'
            ? ` · ${pollData.analytics.correctCount} correct`
            : ''}
        </p>
      )}
      {!pollData && !isOwner && (
        <p
          style={{
            fontSize: fs(8),
            color: 'rgba(255,255,255,0.5)',
            marginTop: gap(6),
            textAlign: 'center',
            fontStyle: 'italic',
          }}
        >
          Results unavailable
        </p>
      )}
    </div>
  );
}

// ── Poll widget ───────────────────────────────────────────────────────────────
function PollWidget({
  sticker,
  base,
  fs,
  pad,
  gap,
  r,
  scalePx,
  isViewer,
  storyId,
  pollData,
  isOwner,
  stickerType,
}: CommonProps) {
  const d = sticker.data || {};
  const count = Math.max(2, parseInt(d.optionCount || '2', 10));
  const options = Array.from({ length: count }, (_, i) => d[`option${i + 1}`] || `Option ${i + 1}`);

  const canInteract = isViewer && !!pollData && !!storyId && !isOwner;

  const [voted, setVoted] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [analytics, setAnalytics] = useState<{
    total: number;
    options: { label: string; count: number; percentage: number }[];
  } | null>(null);

  // ── KEY FIX: restore previous vote on every pollData.myResponse change ──
  // This runs when the story is reopened because pollData is a fresh object
  // from the server with myResponse already populated.
  useEffect(() => {
    const { optionIndex } = getMyResponseValue(pollData?.myResponse ?? null);
    if (optionIndex !== null) {
      setVoted(optionIndex);
      // Restore analytics if available (owner always has it; viewer gets it after voting)
      if (pollData?.analytics) setAnalytics(pollData.analytics as any);
    } else {
      setVoted(null);
      setAnalytics(isOwner && pollData?.analytics ? (pollData.analytics as any) : null);
    }
  }, [JSON.stringify(pollData?.myResponse), isOwner]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleVote = async (i: number) => {
    if (!canInteract || voted !== null || submitting) return;
    setVoted(i);
    setSubmitting(true);
    // Optimistic analytics while waiting for server
    setAnalytics(
      pollData!.analytics
        ? (pollData!.analytics as any)
        : {
            total: 1,
            options: options.map((label, idx) => ({
              label,
              count: idx === i ? 1 : 0,
              percentage: idx === i ? 100 : 0,
            })),
          }
    );
    try {
      await postPollResponse(storyId!, { optionIndex: i }, pollData!, stickerType);
    } catch (err) {
      console.error('PollWidget submit failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const showResults = voted !== null || isOwner;
  const displayAnalytics = analytics ?? {
    total: 0,
    options: options.map(label => ({ label, count: 0, percentage: 0 })),
  };

  if (showResults) {
    const maxPct = Math.max(...displayAnalytics.options.map(o => o.percentage), 1);
    return (
      <div
        style={{
          ...base,
          background: 'rgba(18,18,18,0.92)',
          padding: pad(16, 14),
          minWidth: `${scalePx * 3.8}px`,
          borderRadius: r(20),
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        }}
      >
        <p
          style={{
            fontSize: fs(12),
            fontWeight: 700,
            color: '#fff',
            marginBottom: gap(10),
            maxWidth: `${scalePx * 3.2}px`,
            whiteSpace: 'normal',
            textAlign: 'center',
            lineHeight: 1.3,
          }}
        >
          {d.question || 'Poll'}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: gap(7), width: '100%' }}>
          {displayAnalytics.options.map((opt, i) => {
            const isMyVote = i === voted;
            const isLeading = opt.percentage === maxPct && opt.percentage > 0;
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: gap(8) }}>
                <div
                  style={{
                    flex: 1,
                    position: 'relative',
                    height: `${(scalePx / 50) * 28}px`,
                    borderRadius: r(6),
                    overflow: 'hidden',
                    background: 'rgba(255,255,255,0.10)',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      height: '100%',
                      width: `${opt.percentage}%`,
                      background: isMyVote ? 'rgba(255,255,255,0.90)' : 'rgba(255,255,255,0.38)',
                      borderRadius: r(6),
                      transition: 'width 0.7s cubic-bezier(0.34,1.56,0.64,1)',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      paddingLeft: `${(scalePx / 50) * 10}px`,
                      gap: gap(4),
                    }}
                  >
                    {isMyVote && (
                      <span style={{ fontSize: fs(9), color: '#111', fontWeight: 800 }}>✓</span>
                    )}
                    <span
                      style={{
                        fontSize: fs(11),
                        fontWeight: isLeading ? 800 : 600,
                        color: isMyVote && opt.percentage > 30 ? '#111' : '#fff',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {opt.label}
                    </span>
                  </div>
                </div>
                <span
                  style={{
                    fontSize: fs(11),
                    fontWeight: 800,
                    color: isLeading ? '#fff' : 'rgba(255,255,255,0.55)',
                    minWidth: `${(scalePx / 50) * 28}px`,
                    textAlign: 'right',
                    flexShrink: 0,
                  }}
                >
                  {opt.percentage}%
                </span>
              </div>
            );
          })}
        </div>
        <p
          style={{
            fontSize: fs(8),
            color: 'rgba(255,255,255,0.45)',
            marginTop: gap(8),
            fontWeight: 500,
          }}
        >
          {displayAnalytics.total} {displayAnalytics.total === 1 ? 'vote' : 'votes'}
        </p>
      </div>
    );
  }

  if (!pollData) {
    return (
      <div
        style={{
          ...base,
          background: 'rgba(18,18,18,0.92)',
          padding: pad(16, 14),
          minWidth: `${scalePx * 3.8}px`,
          borderRadius: r(20),
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
        }}
      >
        <p
          style={{
            fontSize: fs(12),
            fontWeight: 700,
            color: '#fff',
            marginBottom: gap(10),
            maxWidth: `${scalePx * 3.2}px`,
            whiteSpace: 'normal',
            textAlign: 'center',
            lineHeight: 1.3,
          }}
        >
          {d.question || 'Poll'}
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: gap(7), width: '100%' }}>
          {options.map((opt, i) => (
            <div
              key={i}
              style={{
                height: `${(scalePx / 50) * 28}px`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: r(6),
                border: '1.5px solid rgba(255,255,255,0.15)',
                background: 'transparent',
                fontSize: fs(11),
                fontWeight: 600,
                color: 'rgba(255,255,255,0.5)',
                opacity: 0.6,
              }}
            >
              {opt}
            </div>
          ))}
        </div>
        <p
          style={{
            fontSize: fs(8),
            color: 'rgba(255,255,255,0.3)',
            marginTop: gap(6),
            fontStyle: 'italic',
          }}
        >
          Voting unavailable
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        ...base,
        background: 'rgba(18,18,18,0.92)',
        padding: pad(16, 14),
        minWidth: `${scalePx * 3.8}px`,
        borderRadius: r(20),
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      }}
    >
      <p
        style={{
          fontSize: fs(12),
          fontWeight: 700,
          color: '#fff',
          marginBottom: gap(10),
          maxWidth: `${scalePx * 3.2}px`,
          whiteSpace: 'normal',
          textAlign: 'center',
          lineHeight: 1.3,
        }}
      >
        {d.question || 'Poll'}
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: gap(7), width: '100%' }}>
        {options.map((opt, i) => (
          <div
            key={i}
            onClick={() => handleVote(i)}
            style={{
              height: `${(scalePx / 50) * 28}px`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: r(6),
              border: '1.5px solid rgba(255,255,255,0.30)',
              background: 'transparent',
              fontSize: fs(11),
              fontWeight: 600,
              color: '#fff',
              cursor: canInteract && voted === null ? 'pointer' : 'default',
              pointerEvents: voted !== null || submitting || !canInteract ? 'none' : 'auto',
              transition: 'background 0.18s',
            }}
            onMouseEnter={e => {
              if (canInteract && voted === null)
                (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.12)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.background = 'transparent';
            }}
          >
            {opt}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Slider track row ──────────────────────────────────────────────────────────
function SliderTrackRow({
  fillPct,
  thumbPct,
  thumbEmoji,
  trackH,
  thumbSize,
  interactive,
  submitting,
  hasInteracted,
  r,
  onInput,
  onRelease,
}: {
  fillPct: number;
  thumbPct: number;
  thumbEmoji: string;
  trackH: number;
  thumbSize: number;
  interactive: boolean;
  submitting: boolean;
  hasInteracted: boolean;
  r: (n: number) => string;
  onInput?: (v: number) => void;
  onRelease?: (v: number) => void;
}) {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: `${thumbSize}px`,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          height: `${trackH}px`,
          borderRadius: r(99),
          background: 'rgba(0,0,0,0.10)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${fillPct}%`,
            background: 'linear-gradient(to right, #f9a8d4, #ec4899)',
            borderRadius: r(99),
            transition: interactive ? 'none' : 'width 0.4s ease',
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: `${thumbPct}%`,
          top: '50%',
          transform: 'translate(-50%, -50%)',
          transition: interactive ? 'none' : 'left 0.4s ease',
          width: `${thumbSize}px`,
          height: `${thumbSize}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      >
        <span
          style={{
            fontSize: `${thumbSize * 0.9}px`,
            lineHeight: 1,
            display: 'inline-block',
            filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.2))',
            transform: interactive && hasInteracted && !submitting ? 'scale(1.2)' : 'scale(1)',
            transition: 'transform 0.12s ease',
          }}
        >
          {submitting ? '💫' : thumbEmoji}
        </span>
      </div>
      {interactive && (
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={hasInteracted ? fillPct : 50}
          onChange={e => {
            onInput?.(Number(e.target.value));
          }}
          onMouseUp={e => {
            onRelease?.(Number((e.target as HTMLInputElement).value));
          }}
          onTouchEnd={e => {
            onRelease?.(Number((e.currentTarget as HTMLInputElement).value));
          }}
          disabled={submitting}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            opacity: 0,
            cursor: submitting ? 'default' : 'pointer',
            margin: 0,
            padding: 0,
            zIndex: 10,
            WebkitAppearance: 'none',
          }}
        />
      )}
    </div>
  );
}

// ── Slider widget ─────────────────────────────────────────────────────────────
function SliderWidget({
  sticker,
  base,
  fs,
  pad,
  gap,
  r,
  scalePx,
  isViewer,
  storyId,
  pollData,
  isOwner,
  stickerType,
}: CommonProps) {
  const d = sticker.data || {};
  const emoji = d.emoji || '❤️';
  const canInteract = isViewer && !!pollData && !!storyId && !isOwner;

  const [value, setValue] = useState(50);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [myPrevValue, setMyPrevValue] = useState<number | null>(null);
  const [analytics, setAnalytics] = useState<{
    total: number;
    average: number | null;
    min: number | null;
    max: number | null;
  } | null>(null);

  // ── KEY FIX: restore previous slider value on every pollData.myResponse change ──
  useEffect(() => {
    const { value: prevValue } = getMyResponseValue(pollData?.myResponse ?? null);
    if (prevValue !== null) {
      setMyPrevValue(prevValue);
      setValue(prevValue);
      setSubmitted(true);
      setHasInteracted(true);
    } else {
      setMyPrevValue(null);
      setValue(50);
      setSubmitted(false);
      setHasInteracted(false);
    }
    if (pollData?.analytics) setAnalytics(pollData.analytics as any);
  }, [JSON.stringify(pollData?.myResponse)]); // eslint-disable-line react-hooks/exhaustive-deps

  const trackH = Math.max(6, (scalePx / 50) * 10);
  const thumbSize = Math.max(20, (scalePx / 50) * 30);
  const cardW = `${Math.max(140, scalePx * 3.6)}px`;
  const px = Math.max(10, (scalePx / 50) * 14);
  const py = Math.max(8, (scalePx / 50) * 10);
  const qGap = Math.max(6, (scalePx / 50) * 8);
  const tp = { trackH, thumbSize, r, thumbEmoji: emoji };

  const cardStyle: React.CSSProperties = {
    ...base,
    background: 'rgba(255,255,255,0.97)',
    padding: `${py}px ${px}px`,
    width: cardW,
    minWidth: 0,
    whiteSpace: 'normal',
  };

  if (isOwner) {
    const avg = analytics?.average ?? 50;
    return (
      <div style={cardStyle}>
        <p
          style={{
            fontSize: fs(11),
            fontWeight: 700,
            color: '#111',
            marginBottom: `${qGap}px`,
            textAlign: 'center',
          }}
        >
          {d.question || 'How much?'}
        </p>
        <SliderTrackRow
          {...tp}
          fillPct={avg}
          thumbPct={avg}
          interactive={false}
          submitting={false}
          hasInteracted
        />
        <p
          style={{
            fontSize: fs(8),
            color: '#999',
            textAlign: 'center',
            marginTop: `${qGap * 0.6}px`,
          }}
        >
          {analytics?.total ?? 0} responses
          {analytics?.average != null ? ` · avg ${analytics.average}%` : ''}
        </p>
      </div>
    );
  }

  if (submitted) {
    const dv = myPrevValue ?? value;
    return (
      <div style={cardStyle}>
        <p
          style={{
            fontSize: fs(11),
            fontWeight: 700,
            color: '#111',
            marginBottom: `${qGap}px`,
            textAlign: 'center',
          }}
        >
          {d.question || 'How much?'}
        </p>
        <SliderTrackRow
          {...tp}
          fillPct={dv}
          thumbPct={dv}
          interactive={false}
          submitting={false}
          hasInteracted
        />
        <p
          style={{
            fontSize: fs(8),
            color: '#ec4899',
            fontWeight: 600,
            textAlign: 'center',
            marginTop: `${qGap * 0.6}px`,
          }}
        ></p>
      </div>
    );
  }

  if (!pollData) {
    return (
      <div style={cardStyle}>
        <p
          style={{
            fontSize: fs(11),
            fontWeight: 700,
            color: '#111',
            marginBottom: `${qGap}px`,
            textAlign: 'center',
          }}
        >
          {d.question || 'How much?'}
        </p>
        <SliderTrackRow
          {...tp}
          fillPct={0}
          thumbPct={2}
          interactive={false}
          submitting={false}
          hasInteracted={false}
        />
        <p
          style={{
            fontSize: fs(8),
            color: '#ccc',
            textAlign: 'center',
            marginTop: `${qGap * 0.5}px`,
            fontStyle: 'italic',
          }}
        >
          Unavailable
        </p>
      </div>
    );
  }

  return (
    <div style={cardStyle}>
      <p
        style={{
          fontSize: fs(11),
          fontWeight: 700,
          color: '#111',
          marginBottom: `${qGap}px`,
          textAlign: 'center',
        }}
      >
        {d.question || 'How much?'}
      </p>
      <SliderTrackRow
        {...tp}
        fillPct={hasInteracted ? value : 0}
        thumbPct={hasInteracted ? value : 2}
        interactive={(canInteract ?? false) && !submitting}
        submitting={submitting}
        hasInteracted={hasInteracted}
        onInput={v => {
          setHasInteracted(true);
          setValue(v);
        }}
        onRelease={async finalValue => {
          if (submitted || submitting || !canInteract) return;
          setSubmitting(true);
          try {
            await postPollResponse(storyId!, { value: finalValue }, pollData!, stickerType);
            setMyPrevValue(finalValue);
            setValue(finalValue);
            setSubmitted(true);
          } catch (err) {
            console.error('SliderWidget submit failed:', err);
            setSubmitted(true);
          } finally {
            setSubmitting(false);
          }
        }}
      />
      {hasInteracted && (
        <p
          style={{
            fontSize: fs(8),
            color: '#ec4899',
            fontWeight: 600,
            textAlign: 'center',
            marginTop: `${qGap * 0.5}px`,
          }}
        >
          {value}%{canInteract ? ' — release to send' : ''}
        </p>
      )}
    </div>
  );
}

// ── Weather widget ─────────────────────────────────────────────────────────────
function WeatherWidget({
  sticker,
  base,
  fs,
  pad,
  gap,
  r,
  scalePx,
  isViewer,
}: Omit<CommonProps, 'storyId' | 'pollData' | 'isOwner' | 'stickerType'>) {
  const d = sticker.data || {};
  const city = d.city || '';
  const lat = d.lat ? parseFloat(d.lat) : null;
  const lon = d.lon ? parseFloat(d.lon) : null;
  const weatherUrl =
    lat && lon
      ? `https://www.google.com/search?q=weather+${encodeURIComponent(city || `${lat},${lon}`)}`
      : city
        ? `https://www.google.com/search?q=weather+${encodeURIComponent(city)}`
        : 'https://weather.com';
  if (!d.temp)
    return (
      <div style={{ ...base, background: 'rgba(255,255,255,0.97)', padding: pad(12, 8) }}>
        <span style={{ fontSize: fs(12), color: '#888' }}>☁️ Loading…</span>
      </div>
    );
  const s: React.CSSProperties = {
    ...base,
    background: 'linear-gradient(135deg,#0c4a6e,#0369a1)',
    padding: pad(14, 12),
    minWidth: `${scalePx * 3.2}px`,
    textDecoration: 'none',
    cursor: isViewer ? 'pointer' : 'default',
    transition: 'transform 0.15s ease',
  };
  const body = (
    <>
      <p
        style={{
          fontSize: fs(9),
          fontWeight: 700,
          color: 'rgba(255,255,255,0.8)',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          marginBottom: gap(4),
        }}
      >
        📍 {d.city || 'Your location'}
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: gap(8), marginBottom: gap(4) }}>
        <span style={{ fontSize: fs(32), fontWeight: 800, color: '#fff', lineHeight: 1 }}>
          {d.temp}
          {d.unit || '°C'}
        </span>
        <span style={{ fontSize: fs(22) }}>{d.emoji || '⛅'}</span>
      </div>
      <p
        style={{
          fontSize: fs(10),
          color: 'rgba(255,255,255,0.75)',
          textTransform: 'capitalize',
          marginBottom: gap(6),
        }}
      >
        {d.description}
      </p>
      <div style={{ display: 'flex', gap: gap(10), flexWrap: 'wrap' as const }}>
        {[
          { icon: '🌡', label: `Feels ${d.feels}${d.unit || '°C'}` },
          { icon: '💧', label: `${d.humidity}%` },
          { icon: '💨', label: `${d.wind} km/h` },
        ].map(({ icon, label }) => (
          <span key={label} style={{ fontSize: fs(8), color: 'rgba(255,255,255,0.7)' }}>
            {icon} {label}
          </span>
        ))}
      </div>
      {isViewer && (
        <p
          style={{
            fontSize: fs(8),
            color: 'rgba(255,255,255,0.5)',
            marginTop: gap(6),
            fontWeight: 500,
          }}
        >
          Tap to see full forecast
        </p>
      )}
    </>
  );
  if (!isViewer) return <div style={s}>{body}</div>;
  return (
    <a
      href={weatherUrl}
      target="_blank"
      rel="noopener noreferrer"
      style={s}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.transform = 'scale(1.04)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
      }}
    >
      {body}
    </a>
  );
}

// ── Countdown ──────────────────────────────────────────────────────────────────
function LiveCountdown({
  sticker,
  base,
  fs,
  pad,
  gap,
  r,
  scalePx,
}: Omit<CommonProps, 'isViewer' | 'storyId' | 'pollData' | 'isOwner' | 'stickerType'>) {
  const d = sticker.data || {};
  const ms = useCountdown(d.date || '', d.time || '00:00');
  const days = Math.floor(ms / (1000 * 60 * 60 * 24));
  const hrs = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  const secs = Math.floor((ms % (1000 * 60)) / 1000);
  const units = [
    { v: days, l: 'DAYS' },
    { v: hrs, l: 'HRS' },
    { v: mins, l: 'MIN' },
    { v: secs, l: 'SEC' },
  ];
  return (
    <div
      style={{
        ...base,
        background: 'linear-gradient(135deg, #a855f7, #ec4899)',
        padding: pad(16, 12),
        minWidth: `${scalePx * 3.5}px`,
      }}
    >
      {d.title && (
        <p
          style={{
            fontSize: fs(9),
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: 'rgba(255,255,255,0.85)',
            marginBottom: gap(8),
          }}
        >
          {d.title}
        </p>
      )}
      <div style={{ display: 'flex', gap: gap(10), justifyContent: 'center' }}>
        {units.map(({ v, l }) => (
          <div
            key={l}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: gap(2) }}
          >
            <span
              style={{
                fontSize: fs(20),
                fontWeight: 800,
                color: '#fff',
                lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {String(v).padStart(2, '0')}
            </span>
            <span
              style={{
                fontSize: fs(7),
                color: 'rgba(255,255,255,0.7)',
                fontWeight: 600,
                letterSpacing: '0.05em',
              }}
            >
              {l}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
