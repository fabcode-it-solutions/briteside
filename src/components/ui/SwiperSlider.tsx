'use client';

import React, { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface MediaItem {
  id: string;
  mediaUrl: string;
  mediaType: 'image' | 'video' | string;
  caption?: string | null;
}

interface MediaSwiperProps {
  items: MediaItem[];
  className?: string;
  aspectRatio?: 'video' | 'cover' | 'square';
  showDots?: boolean;
  showArrows?: boolean;
  overlayContent?: React.ReactNode; // e.g. group title overlay
}

export function MediaSwiper({
  items,
  className,
  aspectRatio = 'cover',
  showDots = true,
  showArrows = true,
  overlayContent,
}: MediaSwiperProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const aspectClass = {
    cover: 'aspect-[3/1]',
    video: 'aspect-video',
    square: 'aspect-square',
  }[aspectRatio];

  if (!items || items.length === 0) return null;

  // Single item — no slider chrome needed
  if (items.length === 1) {
    const item = items[0];
    return (
      <div className={cn('relative overflow-hidden', aspectClass, className)}>
        {item.mediaType === 'video' ? (
          <video
            src={item.mediaUrl}
            autoPlay
            playsInline
            muted
            loop
            className="w-full h-full object-cover"
          />
        ) : (
          <img
            src={item.mediaUrl}
            alt={item.caption ?? ''}
            className="w-full h-full object-cover"
          />
        )}
        {overlayContent && <div className="absolute inset-0 bg-black/40">{overlayContent}</div>}
      </div>
    );
  }

  return (
    <div className={cn('relative overflow-hidden group', aspectClass, className)}>
      {/* Embla viewport */}
      <div className="overflow-hidden h-full" ref={emblaRef}>
        <div className="flex h-full touch-pan-y">
          {items.map(item => (
            <div key={item.id} className="flex-[0_0_100%] min-w-0 relative h-full">
              {item.mediaType === 'video' ? (
                <video
                  src={item.mediaUrl}
                  autoPlay
                  playsInline
                  muted
                  loop
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={item.mediaUrl}
                  alt={item.caption ?? ''}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Overlay (group title etc.) */}
      {overlayContent && (
        <div className="absolute inset-0 bg-black/40 pointer-events-none">{overlayContent}</div>
      )}

      {/* Arrows — visible on hover */}
      {showArrows && (
        <>
          <button
            onClick={scrollPrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-10
              h-8 w-8 rounded-full bg-black/50 backdrop-blur-sm text-primary
              flex items-center justify-center
              opacity-0 group-hover:opacity-100 transition-opacity duration-200
              hover:bg-black/70 disabled:opacity-30"
            disabled={!canScrollPrev}
            aria-label="Previous"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={scrollNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-10
              h-8 w-8 rounded-full bg-black/50 backdrop-blur-sm text-primary
              flex items-center justify-center
              opacity-0 group-hover:opacity-100 transition-opacity duration-200
              hover:bg-black/70 disabled:opacity-30"
            disabled={!canScrollNext}
            aria-label="Next"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}

      {/* Dot indicators */}
      {showDots && items.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex gap-1.5">
          {items.map((_, idx) => (
            <button
              key={idx}
              onClick={() => emblaApi?.scrollTo(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={cn(
                'rounded-full transition-all duration-200',
                idx === selectedIndex
                  ? 'w-4 h-1.5 bg-white'
                  : 'w-1.5 h-1.5 bg-white/50 hover:bg-white/80'
              )}
            />
          ))}
        </div>
      )}

      {/* Video badge */}
      {items[selectedIndex]?.mediaType === 'video' && (
        <div className="absolute top-3 left-3 z-10 flex items-center gap-1 bg-black/50 backdrop-blur-sm  text-primary dark:text-white text-xs px-2 py-1 rounded-full">
          <Play className="h-3 w-3 fill-white" />
          Video
        </div>
      )}

      {/* Slide counter */}
      <div className="absolute top-3 right-3 z-10 bg-black/50 backdrop-blur-sm  text-primary dark:text-white text-xs px-2 py-1 rounded-full">
        {selectedIndex + 1} / {items.length}
      </div>
    </div>
  );
}
