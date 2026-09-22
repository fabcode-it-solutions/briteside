'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Pagination, Autoplay } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';
import { ArrowLeft, ArrowRight, Volume2, VolumeX } from 'lucide-react';

import 'swiper/css';
import 'swiper/css/pagination';

interface PostSwiperProps {
  mediaUrls: string[];
  mediaTypes: string[];
  aspectRatios?: number[];
  alt: string;
  id?: string;
}

const FALLBACK_IMAGE = '/assets/images (1).png';

function getPaddingBottom(ratio: number | undefined): string {
  if (!ratio || ratio <= 0) return '100%';
  const pct = (1 / ratio) * 100;
  const clamped = Math.min(Math.max(pct, 50), 180);
  return `${clamped.toFixed(4)}%`;
}

const PostSwiper: React.FC<PostSwiperProps> = ({ mediaUrls, mediaTypes, aspectRatios, alt }) => {
  const [errorIndexes, setErrorIndexes] = useState<number[]>([]);
  const [isMuted, setIsMuted] = useState(true);
  const [remainingTimes, setRemainingTimes] = useState<{ [key: number]: string }>({});
  const [activeIndex, setActiveIndex] = useState(0);
  // Whether this card is in the viewport
  const [isInView, setIsInView] = useState(false);

  const swiperRef = useRef<SwiperType | null>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const backgroundVideoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  // The outer wrapper — watched by IntersectionObserver
  const containerRef = useRef<HTMLDivElement | null>(null);

  // ── Intersection observer: play only when ≥50% visible ─────────────────
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.isIntersecting), {
      threshold: 0.5,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // ── Play / pause the active video whenever visibility or active slide changes ──
  useEffect(() => {
    videoRefs.current.forEach((video, idx) => {
      const bgVideo = backgroundVideoRefs.current[idx];
      if (!video || mediaTypes[idx] !== 'video') return;

      if (isInView && idx === activeIndex) {
        video.play().catch(() => {});
        bgVideo?.play().catch(() => {});
      } else {
        video.pause();
        bgVideo?.pause();
      }
    });
  }, [isInView, activeIndex, mediaTypes]);

  if (!mediaUrls || mediaUrls.length === 0) return null;

  const sharedRatio = aspectRatios?.[0];
  const paddingBottom = getPaddingBottom(sharedRatio);

  const handleImageError = (index: number) => {
    setErrorIndexes(prev => (prev.includes(index) ? prev : [...prev, index]));
  };

  const handleVideoTimeUpdate = (index: number) => {
    const mainVideo = videoRefs.current[index];
    const bgVideo = backgroundVideoRefs.current[index];
    if (!mainVideo) return;

    const remaining = Math.max(0, Math.floor(mainVideo.duration - mainVideo.currentTime));
    const mins = Math.floor(remaining / 60);
    const secs = (remaining % 60).toString().padStart(2, '0');
    const timeString = `${mins}:${secs}`;

    if (remainingTimes[index] !== timeString) {
      setRemainingTimes(prev => ({ ...prev, [index]: timeString }));
    }

    if (bgVideo && Math.abs(mainVideo.currentTime - bgVideo.currentTime) > 0.5) {
      bgVideo.currentTime = mainVideo.currentTime;
    }
  };

  const handleSlideChange = (swiper: SwiperType) => {
    const nextIndex = swiper.realIndex;
    setActiveIndex(nextIndex);
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMuted(prev => !prev);
  };

  const getObjectFit = (index: number) => {
    const ratio = aspectRatios?.[index];
    return ratio && ratio > 1 ? 'object-cover' : 'object-contain';
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    swiperRef.current?.slidePrev();
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    swiperRef.current?.slideNext();
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full bg-muted overflow-hidden"
      style={{ paddingBottom }}
    >
      <div className="absolute inset-0">
        <Swiper
          modules={[Pagination, Autoplay]}
          spaceBetween={0}
          slidesPerView={1}
          loop
          pagination={{ clickable: true }}
          // Only autoplay non-video slides; video slides manage their own timing
          autoplay={
            mediaTypes.some(t => t === 'video')
              ? false
              : { delay: 5000, disableOnInteraction: false }
          }
          onSwiper={swiper => {
            swiperRef.current = swiper;
          }}
          onSlideChange={handleSlideChange}
          className="w-full h-full"
        >
          {mediaUrls.map((url, index) => {
            const isVideo = mediaTypes[index] === 'video';
            const hasError = errorIndexes.includes(index);
            const objectFit = getObjectFit(index);

            return (
              <SwiperSlide key={index} className="relative w-full h-full">
                {/* Blurred background layer */}
                {isVideo ? (
                  <video
                    ref={el => {
                      backgroundVideoRefs.current[index] = el;
                    }}
                    src={url}
                    className="absolute inset-0 w-full h-full object-cover blur-md scale-110 opacity-60"
                    muted
                    loop
                    playsInline
                    // No autoPlay — controlled via effect
                  />
                ) : (
                  <Image
                    src={hasError ? FALLBACK_IMAGE : url}
                    alt=""
                    fill
                    className="object-cover blur-md scale-110 opacity-60"
                  />
                )}

                {/* Main media layer */}
                {isVideo ? (
                  <div className="relative w-full h-full">
                    <video
                      ref={el => {
                        videoRefs.current[index] = el;
                      }}
                      src={url}
                      className={`relative z-10 w-full h-full ${objectFit}`}
                      loop
                      muted={isMuted}
                      playsInline
                      // No autoPlay — controlled via effect
                      onTimeUpdate={() => handleVideoTimeUpdate(index)}
                    />
                    <div className="absolute bottom-4 right-4 z-20 flex items-center gap-3 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-full  text-primary dark:text-white text-[10px] font-bold tracking-tighter">
                      <span>{remainingTimes[index] || '0:00'}</span>
                      <button onClick={toggleMute} className="transition-transform active:scale-90">
                        {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                      </button>
                    </div>
                  </div>
                ) : (
                  <Image
                    src={hasError ? FALLBACK_IMAGE : url}
                    alt={`${alt} ${index + 1}`}
                    fill
                    className={`relative z-10 ${objectFit}`}
                    sizes="(max-width: 768px) 100vw, 600px"
                    priority={index === 0}
                    onError={() => handleImageError(index)}
                  />
                )}
              </SwiperSlide>
            );
          })}
        </Swiper>

        {mediaUrls.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-30 h-8 w-8 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center shadow transition-colors"
            >
              <ArrowLeft className="h-4 w-4 text-primary" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-30 h-8 w-8 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center shadow transition-colors"
            >
              <ArrowRight className="h-4 w-4 text-primary" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default React.memo(PostSwiper);
