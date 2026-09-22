/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import {
  Trash2,
  Reply,
  ExternalLink,
  Image as ImageIcon,
  Video,
  Play,
  Pause,
  Mic,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { SocialMessage } from '@/types/socialChat';
import { DeleteConfirmationDialog } from './ConfirmationPopup';
import { useToast } from '@/contexts/ToastContext';

interface LinkPreviewData {
  title: string | null;
  description: string | null;
  image: string | null;
  siteName: string | null;
  favicon: string | null;
  url: string;
}

function LinkPreview({ url, isOwn }: { url: string; isOwn: boolean }) {
  const [data, setData] = useState<LinkPreviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/link-preview?url=${encodeURIComponent(url)}`)
      .then(r => r.json())
      .then(d => {
        if (!d.error) setData(d);
      })
      .finally(() => setLoading(false));
  }, [url]);

  if (loading) {
    return (
      <a href={url} target="_blank" rel="noreferrer" className="text-sm underline break-words">
        {url}
      </a>
    );
  }

  if (!data) {
    return (
      <a href={url} target="_blank" rel="noreferrer" className="text-sm underline break-words">
        {url}
      </a>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="block w-64 rounded-xl overflow-hidden -mx-2 -my-1 cursor-pointer"
    >
      {/* {data.image && (
        <img
          src={data.image}
          alt={data.title || ''}
          className="w-full h-40 object-cover block"
          onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />
      )} */}
      <div className="relative">
        {/* URL overlay */}
        <div className="w-fit absolute top-1 left-1 right-1 z-10 bg-black/50 backdrop-blur-sm rounded px-2 py-0.5">
          <p className="text-[10px]  text-primary dark:text-white truncate">{url}</p>
        </div>

        {data.image && (
          <img
            src={data.image}
            alt={data.title || ''}
            className="w-full h-40 object-cover block"
            onError={e => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        )}
      </div>
      <div className="px-2 py-1.5">
        <div className="flex items-center gap-1 mb-0.5">
          {data.favicon && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.favicon} alt="" className="w-3.5 h-3.5 rounded-sm flex-shrink-0" />
          )}
          <span
            className={`text-[10px] font-medium truncate ${
              isOwn ? 'text-primary-foreground/60' : 'text-muted-foreground'
            }`}
          >
            {data.siteName}
          </span>
        </div>
        {data.title && (
          <p
            className={`text-xs font-semibold leading-tight line-clamp-1 ${
              isOwn ? 'text-primary-foreground' : 'text-foreground'
            }`}
          >
            {data.title}
          </p>
        )}
      </div>
    </a>
  );
}

const URL_REGEX = /https?:\/\/[^\s]+/;

interface SocialChatMessageProps {
  message: SocialMessage;
  currentUserId: string;
  onReply?: (messageId: string) => void;
  onDelete?: (messageId: string) => void;
}

export const SocialChatMessage: React.FC<SocialChatMessageProps> = ({
  message,
  currentUserId,
  onReply,
  onDelete,
}) => {
  const isOwn = message.senderId === currentUserId;
  const router = useRouter();
  const isCallMessage = message.metadata?.callId && message.metadata?.callRoute;
  const isSharedPost = !!(
    message.metadata?.sharedPost ||
    message.metadata?.postId ||
    (message.content && message.content.includes('Check out this post on Gokiro'))
  );

  const timeAgo = formatDistanceToNow(new Date(message.createdAt), {
    addSuffix: true,
  });
  const [showActions, setShowActions] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // ── Inline voice note player state ──
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState<number>(
    typeof message.metadata?.duration === 'number' ? message.metadata.duration : 0
  );
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  const toggleVoicePlay = () => {
    const url = message.content;
    if (!url) return;
    if (!audioRef.current) {
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.ontimeupdate = () => setCurrentTime(audio.currentTime);
      audio.onloadedmetadata = () => {
        if (audio.duration && isFinite(audio.duration)) setAudioDuration(audio.duration);
      };
      audio.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
      };
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const seekVoice = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !audioDuration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    audioRef.current.currentTime = ratio * audioDuration;
  };

  const formatVoiceTime = (s: number) => {
    const m = Math.floor(s / 60);
    return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  };

  const voiceProgress = audioDuration > 0 ? (currentTime / audioDuration) * 100 : 0;
  const toast = useToast();
  const joinCallHandler = (message: SocialMessage) => {
    router.push(message.metadata?.callRoute as string);
  };

  const viewSharedPost = () => {
    const postId = message.metadata?.postId || message.metadata?.sharedPost?.id;
    if (postId) {
      router.push(`/feed/post/${postId}`);
    }
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!onDelete) return;

    setIsDeleting(true);
    try {
      await onDelete(message.id);
      toast.success('Message deleted successfully');
    } catch (error) {
      console.error('Failed to delete message:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const renderSharedPost = () => {
    if (!isSharedPost || !message.metadata?.sharedPost) return null;

    const sharedPost = message.metadata.sharedPost;
    const postImage = sharedPost.mediaUrls[0];
    const postCaption = sharedPost.caption;
    const postType = sharedPost.mediaTypes[0];
    const postUser = sharedPost.user;

    return (
      <div
        className="mt-2 border border-border rounded-xl overflow-hidden bg-card cursor-pointer hover:bg-accent/5 transition-all duration-200 shadow-sm max-w-sm"
        onClick={viewSharedPost}
      >
        {/* Header with user info */}
        <div className="flex items-center gap-2.5 px-3 py-2.5 bg-muted/40 border-b border-border/50">
          {postUser.image ? (
            <img
              src={postUser.image}
              alt={`${postUser.firstName} ${postUser.lastName}`}
              className="w-8 h-8 rounded-full object-cover flex-shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-semibold text-primary">
                {postUser.firstName[0]}
                {postUser.lastName[0]}
              </span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground">
              {postUser.firstName} {postUser.lastName}
            </p>
            <p className="text-xs text-muted-foreground">@{postUser.username}</p>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            {postType === 'video' ? (
              <Video className="w-3.5 h-3.5" />
            ) : (
              <ImageIcon className="w-3.5 h-3.5" />
            )}
          </div>
        </div>

        {postImage && !imageError ? (
          <div className="relative w-full bg-muted" style={{ aspectRatio: '1/1' }}>
            {postType === 'video' ? (
              <video
                src={postImage}
                className="w-full h-full object-cover"
                muted
                playsInline
                preload="metadata"
                onError={() => {
                  console.error('Video failed to load:', postImage);
                  setImageError(true);
                }}
              />
            ) : (
              <img
                src={postImage}
                alt="Shared post"
                className="w-full h-full object-contain"
                loading="lazy"
                onError={e => {
                  console.error('Image failed to load:', postImage);
                  setImageError(true);
                }}
              />
            )}

            {postType === 'video' && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-black/50 backdrop-blur-sm rounded-full p-3">
                  <svg className="w-6 h-6 text-primary" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
            )}
          </div>
        ) : postImage && imageError ? (
          <div
            className="relative w-full bg-muted flex items-center justify-center"
            style={{ aspectRatio: '1/1' }}
          >
            <div className="text-center p-6">
              <ImageIcon className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Image unavailable</p>
            </div>
          </div>
        ) : null}

        <div className="px-3 py-2 bg-muted/40 border-t border-border/50">
          <div className="flex items-center gap-1 text-xs  text-primary dark:text-white font-medium">
            <span>View Post</span>
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    );
  };

  const renderCallJoinButton = () => {
    if (!isCallMessage) return null;

    const isCallEnded = message.metadata?.callStatus === 'ended';
    const isAudioOnly = !!message.metadata?.isAudioOnly;

    const callIcon = isAudioOnly ? (
      <svg
        className="w-4 h-4 text-muted-foreground"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M3 5a2 2 0 012-2h2.28a1 1 0 01.948.684l1.2 3.6a1 1 0 01-.272 1.06l-1.27 1.27a16.06 16.06 0 006.586 6.586l1.27-1.27a1 1 0 011.06-.272l3.6 1.2a1 1 0 01.684.948V19a2 2 0 01-2 2h-1C9.163 21 3 14.837 3 7V5z"
        />
      </svg>
    ) : (
      <svg
        className="w-4 h-4 text-muted-foreground"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
        />
      </svg>
    );
    const callLabel = isAudioOnly ? 'Audio Call' : 'Video Call';

    if (isCallEnded) {
      return (
        <div className="mt-2 p-3 bg-muted border border-input rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            {callIcon}
            <span className="text-sm font-medium text-muted-foreground">{callLabel}</span>
          </div>
          <div className="w-full px-4 py-2 bg-muted text-muted-foreground rounded-lg text-sm font-medium text-center cursor-not-allowed">
            Call Ended
          </div>
        </div>
      );
    }

    return (
      <div className="mt-2 p-3 bg-primary/10 border border-primary/30 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          {React.cloneElement(callIcon, { className: 'w-4 h-4 text-primary-forground' })}
          <span className="text-sm font-medium text-primary-forground">{callLabel}</span>
        </div>
        <button
          onClick={() => joinCallHandler(message)}
          className="w-full px-4 py-2 bg-primary brightness-110 text-primary-foreground rounded-lg hover:brightness-120 transition-colors text-sm font-medium"
        >
          Join Call
        </button>
      </div>
    );
  };

  const renderStoryReply = () => {
    const storyUrl = message.metadata?.storyUrl as string | undefined;
    const storyType = message.metadata?.storyType as string | undefined;
    const isStoryExpired = false;

    return (
      <div className="mb-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-1 h-4 bg-primary rounded-full"></div>
          <span className="text-xs font-medium text-muted-foreground">Replied to your story</span>
        </div>

        <div className="bg-muted rounded-lg p-3 border-l-4 border-primary">
          {!isStoryExpired && storyUrl ? (
            <div className="flex items-center gap-3">
              {storyType === 'video' ? (
                <video src={storyUrl} className="w-12 h-12 object-cover rounded-lg" muted />
              ) : (
                <img src={storyUrl} alt="Story" className="w-12 h-12 object-cover rounded-lg" />
              )}
              <div>
                <p className="text-xs text-muted-foreground font-medium">Your story</p>
                <p className="text-xs text-muted-foreground">
                  {storyType === 'video' ? 'Video' : 'Photo'}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-muted-foreground"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Your story</p>
                <p className="text-xs text-muted-foreground italic">No longer available</p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (isSharedPost) {
      return null;
    }

    switch (message.messageType) {
      case 'image':
        return (
          <div className="w-full max-w-[85vw] sm:max-w-xs overflow-hidden rounded-lg">
            <img
              src={message.content || ''}
              alt={message.metadata?.fileName || 'image'}
              className="w-full h-auto object-contain max-h-[60vh]"
            />
          </div>
        );
      case 'video':
        return (
          <div className="w-full max-w-[85vw] sm:max-w-xs overflow-hidden rounded-lg">
            <video
              src={message.content || ''}
              controls
              className="w-full h-auto object-contain max-h-[60vh]"
            />
          </div>
        );
      case 'file':
        // Voice note — render inline player instead of opening a new tab
        if (message.metadata?.isVoiceNote) {
          return (
            // <div className="flex items-center gap-2 min-w-[200px] max-w-[260px] py-1">
            //   <button
            //     onClick={toggleVoicePlay}
            //     className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
            //       isOwn
            //         ? 'bg-primary-foreground/20 hover:bg-primary-foreground/30 text-primary-foreground'
            //         : 'bg-primary/10 hover:bg-primary/20 text-primary'
            //     }`}
            //   >
            //     {isPlaying
            //       ? <Pause className="h-3.5 w-3.5" />
            //       : <Play className="h-3.5 w-3.5 translate-x-px" />}
            //   </button>
            //   <div className="flex-1 min-w-0">
            //     <div
            //       className="relative h-1.5 rounded-full overflow-hidden cursor-pointer mb-1"
            //       style={{ background: isOwn ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.12)' }}
            //       onClick={seekVoice}
            //     >
            //       <div
            //         className="absolute left-0 top-0 h-full rounded-full transition-all duration-100"
            //         style={{
            //           width: `${voiceProgress}%`,
            //           background: isOwn ? 'rgba(255,255,255,0.85)' : 'var(--primary)',
            //         }}
            //       />
            //     </div>
            //     <span className={`text-[10px] font-mono ${
            //       isOwn ? 'text-primary-foreground/60' : 'text-muted-foreground'
            //     }`}>
            //       {formatVoiceTime(isPlaying || currentTime > 0 ? currentTime : audioDuration)}
            //     </span>
            //   </div>
            //   <Mic className={`h-3 w-3 flex-shrink-0 ${
            //     isOwn ? 'text-primary-foreground/50' : 'text-muted-foreground/50'
            //   }`} />
            // </div>

            <div className="flex items-center gap-2 min-w-[200px] max-w-[260px] py-1">
              {/* Play Button */}
              <button
                onClick={toggleVoicePlay}
                className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                  isOwn
                    ? 'bg-primary-foreground/20 hover:bg-primary-foreground/30 text-primary-foreground'
                    : 'bg-primary/10 hover:bg-primary/20 text-primary'
                }`}
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5 translate-x-px" />
                )}
              </button>

              {/* Progress + Timer */}
              <div className="flex-1 flex flex-col justify-center min-w-0">
                {/* Progress bar */}
                <div
                  className="relative h-1.5 rounded-full overflow-hidden cursor-pointer"
                  style={{ background: isOwn ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.12)' }}
                  onClick={seekVoice}
                >
                  <div
                    className="absolute left-0 top-0 h-full rounded-full transition-all duration-100"
                    style={{
                      width: `${voiceProgress}%`,
                      background: isOwn ? 'rgba(255,255,255,0.85)' : 'var(--primary)',
                    }}
                  />
                </div>

                {/* Timer */}
                <div className="flex justify-between items-center mt-1">
                  <span
                    className={`text-[10px] font-mono ${
                      isOwn ? 'text-primary-foreground/60' : 'text-muted-foreground'
                    }`}
                  >
                    {formatVoiceTime(currentTime)}
                  </span>

                  <span
                    className={`text-[10px] font-mono ${
                      isOwn ? 'text-primary-foreground/60' : 'text-muted-foreground'
                    }`}
                  >
                    {formatVoiceTime(audioDuration)}
                  </span>
                </div>
              </div>

              {/* Mic Icon */}
              <Mic
                className={`h-3 w-3 flex-shrink-0 ${
                  isOwn ? 'text-primary-foreground/50' : 'text-muted-foreground/50'
                }`}
              />
            </div>
          );
        }
        return (
          <a
            href={message.content || '#'}
            target="_blank"
            rel="noreferrer"
            className="text-sm underline break-words max-w-[85vw] sm:max-w-xs"
          >
            {message.metadata?.fileName || 'Download file'}
          </a>
        );
      case 'location': {
        const lat = message.metadata?.latitude as number | undefined;
        const lng = message.metadata?.longitude as number | undefined;
        if (!lat || !lng) return <p className="text-sm">📍 Location unavailable</p>;
        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
        const staticMapUrl = `https://maps.googleapis.com/maps/api/staticmap?center=${lat},${lng}&zoom=15&size=280x160&markers=color:red%7C${lat},${lng}&key=${apiKey}`;
        const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
        return (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="block w-64 rounded-xl overflow-hidden -mx-2 -my-1 cursor-pointer"
          >
            <img src={staticMapUrl} alt="Location" className="w-full h-40 object-cover block" />
            {message.metadata?.address && (
              <p className="text-xs px-2 py-1.5 truncate opacity-70">
                📍 {message.metadata.address as string}
              </p>
            )}
          </a>
        );
      }
      default: {
        const text = message.content || '';
        const urlMatch = text.match(URL_REGEX);
        if (urlMatch) {
          const url = urlMatch[0];
          const before = text.slice(0, urlMatch.index).trim();
          const after = text.slice((urlMatch.index ?? 0) + url.length).trim();
          return (
            <div>
              {before && <p className="text-sm whitespace-pre-wrap break-words mb-1">{before}</p>}
              <LinkPreview url={url} isOwn={isOwn} />
              {after && <p className="text-sm whitespace-pre-wrap break-words mt-1">{after}</p>}
            </div>
          );
        }
        return <p className="text-sm whitespace-pre-wrap break-words">{text}</p>;
      }
    }
  };

  return (
    <>
      <div
        className={`flex ${isOwn ? 'justify-end' : 'justify-start'} group mb-4`}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
      >
        <div className={`max-w-[90vw] sm:max-w-xs lg:max-w-md ${isOwn ? 'order-2' : 'order-1'}`}>
          {message.replyTo && (
            <div className="mb-2 pl-3 border-l-2 border-input bg-muted rounded p-2">
              <div className="text-xs text-muted-foreground mb-1">
                Replying to {message.replyTo.sender?.firstName || 'Unknown'}
              </div>
              <div className="text-sm text-foreground truncate">
                {message.replyTo.content || ''}
              </div>
            </div>
          )}

          {message.metadata &&
          typeof message.metadata === 'object' &&
          'replyToStory' in message.metadata &&
          message.metadata.replyToStory
            ? renderStoryReply()
            : null}

          {isSharedPost ? (
            <>
              {renderSharedPost()}
              <div
                className={`text-xs mt-1.5 ${isOwn ? 'text-right text-muted-foreground' : 'text-muted-foreground'}`}
              >
                {timeAgo}
              </div>
            </>
          ) : (
            <div
              className={`px-4 py-2 overflow-hidden ${
                isOwn
                  ? 'rounded-tl-2xl rounded-tr-2xl rounded-br-none rounded-bl-2xl bg-primary text-primary-foreground'
                  : 'rounded-tr-2xl rounded-tl-2xl rounded-br-2xl rounded-bl-none bg-muted text-foreground'
              }`}
            >
              {renderContent()}
              {renderCallJoinButton()}
              <div
                className={`text-xs mt-1 ${isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}
              >
                {timeAgo}
              </div>
            </div>
          )}
        </div>

        {showActions && (
          <div className={`flex items-center space-x-1 mx-2 ${isOwn ? 'order-1' : 'order-2'}`}>
            {onReply && (
              <button
                onClick={() => onReply(message.id)}
                className="p-1 text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors"
                title="Reply"
              >
                <Reply className="w-4 h-4" />
              </button>
            )}
            {isOwn && onDelete && (
              <button
                onClick={handleDeleteClick}
                className="p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
        title="Delete Message?"
        description="Are you sure you want to delete this message? This action cannot be undone."
        confirmText="Delete Message"
        isLoading={isDeleting}
      />
    </>
  );
};

export default SocialChatMessage;
