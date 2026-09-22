/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Play, Heart } from 'lucide-react';

import { Badge } from '../ui/Badge';
import { Post } from '@/types/social';

interface MediaThumbnailProps {
  post: Post;
  onClick: (post: Post) => void;
}

const MediaThumbnail = React.memo<MediaThumbnailProps>(({ post, onClick }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const primaryUrl = post.mediaUrls?.[0] ?? '';
  const primaryType = post.mediaTypes?.[0] ?? 'image';
  const isVideo = primaryType === 'video';

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), {
      threshold: 0.5,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!videoRef.current || !isVideo) return;
    if (isVisible) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [isVisible, isVideo]);

  const handleClick = useCallback(() => onClick(post), [onClick, post]);

  return (
    <div
      ref={containerRef}
      className="relative aspect-square overflow-hidden rounded-md cursor-pointer group"
      onClick={handleClick}
    >
      {/* Media */}
      {isVideo ? (
        <video
          ref={videoRef}
          src={primaryUrl}
          className="w-full h-full object-cover"
          loop
          muted
          playsInline
        />
      ) : (
        <img
          src={primaryUrl}
          alt={post.caption ?? 'Post'}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      )}

      {/* Video indicators */}
      {isVideo && (
        <div className="absolute top-2 right-2">
          <Play className="h-4 w-4  text-primary dark:text-white drop-shadow-lg" fill="white" />
        </div>
      )}

      <div className="absolute top-2 left-2">
        <Badge className="text-xs bg-black/70  text-primary dark:text-white border-0 hover:bg-black/70 flex items-center gap-1">
          <Heart className="h-3 w-3" />
          {post.likesCount ?? 0}
        </Badge>
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-3">
        <span className=" text-primary dark:text-white text-sm font-medium line-clamp-2 leading-tight">
          {post.caption ?? post.location ?? ''}
        </span>
      </div>
    </div>
  );
});

MediaThumbnail.displayName = 'MediaThumbnail';

export default MediaThumbnail;
