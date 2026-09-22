/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { useState, useRef, useEffect, useCallback } from 'react';

import { cn } from '@/lib/utils';

import { ScrollArea, ScrollBar } from '../ui/SocialArea';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/autoplay';
import { useSocialApi } from '@/hooks/useSocialApi';
import { buildFilterStyle, StickerOverlay, TextOverlay } from '@/types/story';
import StickerWidget, { StoryPollData } from './createStory/StickerWidget';
import PostModal from './PostModal';
import ShareModal from './ShareModal';
import type { Post } from '@/types/social';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// ── Keep these exports — other files (StoryModal, etc.) import from here ─────

interface StoryOverlayMeta {
  textOverlays?: TextOverlay[];
  stickerOverlays?: StickerOverlay[];
  drawingDataUrl?: string | null;
  filter?: {
    index: number;
    brightness: number;
    contrast: number;
    saturation: number;
    warmth: number;
  };
}

function parseStoryMeta(meta?: string | object | null): StoryOverlayMeta {
  if (!meta) return {};
  if (typeof meta === 'object') return meta as StoryOverlayMeta;
  try {
    return JSON.parse(meta) as StoryOverlayMeta;
  } catch {
    return {};
  }
}

const INTERACTIVE_STICKER_NAMES = ['Question', 'Quiz', 'Poll', 'Slider'] as const;

// ── StoryOverlayLayer ─────────────────────────────────────────────────────────
export function StoryOverlayLayer({
  meta: metaJson,
  storyId,
  isViewer = false,
  isOwner = false,
  polls,
}: {
  meta?: string | object | null;
  storyId?: string;
  isViewer?: boolean;
  isOwner?: boolean;
  polls?: StoryPollData[] | null;
}) {
  const meta = parseStoryMeta(metaJson);
  const textOverlays = meta.textOverlays ?? [];
  const stickerOverlays = meta.stickerOverlays ?? [];
  const drawingDataUrl = meta.drawingDataUrl ?? null;
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerW, setContainerW] = useState(0);

  useEffect(() => {
    const update = () => {
      if (containerRef.current) setContainerW(containerRef.current.offsetWidth);
    };
    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  if (textOverlays.length === 0 && stickerOverlays.length === 0 && !drawingDataUrl) return null;

  const toScalePx = (size: number) => Math.max(20, (containerW / 5) * (size / 50));

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 10,
        isolation: 'isolate' as any,
      }}
    >
      {textOverlays.map(overlay => (
        <div
          key={overlay.id}
          style={{
            position: 'absolute',
            left: `${overlay.x}%`,
            top: `${overlay.y}%`,
            width: `${overlay.width}%`,
            height: `${overlay.height}%`,
            transform: 'translate(-50%, -50%)',
            zIndex: 21,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: `${overlay.fontSize}px`,
              color: overlay.color,
              fontFamily: overlay.fontFamily,
              fontWeight: overlay.fontWeight,
              fontStyle: overlay.fontStyle,
              textAlign: overlay.textAlign as any,
              backgroundColor: overlay.bgColor || 'transparent',
              padding: overlay.bgColor ? '4px 12px' : '4px',
              borderRadius: overlay.bgColor ? '6px' : '0',
              textShadow: !overlay.bgColor ? '0 1px 4px rgba(0,0,0,0.7)' : 'none',
              wordBreak: 'break-word' as any,
              overflow: 'hidden',
            }}
          >
            {overlay.text}
          </div>
        </div>
      ))}

      {stickerOverlays.map((sticker, globalIdx) => {
        const isInteractive =
          (isViewer || isOwner) &&
          (INTERACTIVE_STICKER_NAMES as readonly string[]).includes(sticker.name);

        const stickerIndexAmongType = stickerOverlays
          .slice(0, globalIdx)
          .filter(s => s.name === sticker.name).length;

        return (
          <div
            key={sticker.id}
            style={{
              position: 'absolute',
              left: `${sticker.x}%`,
              top: `${sticker.y}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: 22,
              pointerEvents: isInteractive ? 'auto' : 'none',
            }}
          >
            <StickerWidget
              sticker={sticker}
              scalePx={containerW > 0 ? toScalePx(sticker.size) : sticker.size}
              isViewer={isViewer}
              isOwner={isOwner}
              storyId={storyId}
              polls={polls ?? null}
              stickerIndexAmongType={stickerIndexAmongType}
            />
          </div>
        );
      })}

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
            zIndex: 23,
          }}
        />
      )}
    </div>
  );
}

// ── StoryMediaWrapper ─────────────────────────────────────────────────────────
export function StoryMediaWrapper({
  meta: metaJson,
  storyId,
  isViewer = false,
  isOwner = false,
  polls,
  children,
}: {
  meta?: string | object | null;
  storyId?: string;
  isViewer?: boolean;
  isOwner?: boolean;
  polls?: StoryPollData[] | null;
  children: React.ReactNode;
}) {
  const meta = parseStoryMeta(metaJson);
  const filterStyle = meta.filter
    ? buildFilterStyle(
        meta.filter.index,
        meta.filter.brightness,
        meta.filter.contrast,
        meta.filter.saturation,
        meta.filter.warmth
      )
    : undefined;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, filter: filterStyle || undefined }}>
        {children}
      </div>
      <StoryOverlayLayer
        meta={meta}
        storyId={storyId}
        isViewer={isViewer}
        isOwner={isOwner}
        polls={polls}
      />
    </div>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

interface Category {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

interface StoriesRowProps {
  categories?: Category[];
  selectedCategory?: string | null;
  onCategorySelect?: (categoryId: string | null) => void;
  autoPlayInterval?: number;
}

const useElementOnScreen = (options: IntersectionObserverInit) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const callback = useCallback((entries: IntersectionObserverEntry[]) => {
    const [entry] = entries;
    setIsVisible(entry.isIntersecting);
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(callback, options);
    const currentRef = containerRef.current;
    if (currentRef) observer.observe(currentRef);
    return () => {
      if (currentRef) observer.unobserve(currentRef);
    };
  }, [callback, options]);
  return { containerRef, isVisible };
};

// ── StoriesRow ────────────────────────────────────────────────────────────────

export const StoriesRow = ({
  categories,
  selectedCategory,
  onCategorySelect,
  autoPlayInterval = 5000,
}: StoriesRowProps) => {
  const [carouselApi, setCarouselApi] = useState<any>();
  const [current, setCurrent] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [selectedCategoryState, setSelectedCategoryState] = useState<string | null>(
    selectedCategory ?? null
  );
  const [trendingPosts, setTrendingPosts] = useState<Post[]>([]);
  const [spotlightPost, setSpotlightPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  const categoriesList: Category[] = categories ?? [
    { id: 'music', name: 'Music', emoji: '🎵', color: 'pink' },
    { id: 'travel', name: 'Travel', emoji: '✈️', color: 'blue' },
    { id: 'food', name: 'Food', emoji: '🍔', color: 'orange' },
    { id: 'sports', name: 'Sports', emoji: '🏀', color: 'green' },
    { id: 'life', name: 'Lifestyle', emoji: '✨', color: 'purple' },
  ];

  const { getExploreFeed, likePost, unlikePost } = useSocialApi();

  // ── Fetch trending posts ──────────────────────────────────────────────────
  useEffect(() => {
    let mounted = true;
    const fetchTrending = async () => {
      try {
        setIsLoading(true);
        const result = await getExploreFeed({ page: 1, limit: 12, sortBy: 'trending' });
        if (mounted) setTrendingPosts(Array.isArray(result.posts) ? result.posts : []);
      } catch (err) {
        console.error('Failed to load trending posts:', err);
        if (mounted) setTrendingPosts([]);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    fetchTrending();
    return () => {
      mounted = false;
    };
  }, [getExploreFeed]);

  // ── Autoplay control ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!carouselApi) return;
    try {
      if (carouselApi.params?.autoplay) carouselApi.params.autoplay.delay = autoPlayInterval;
      if (isHovering || !!spotlightPost || trendingPosts.length === 0) {
        carouselApi.autoplay?.stop?.();
      } else {
        carouselApi.autoplay?.start?.();
      }
    } catch {}
  }, [carouselApi, isHovering, spotlightPost, autoPlayInterval, trendingPosts.length]);

  // ── Category pills ────────────────────────────────────────────────────────
  const handleCategoryClick = useCallback(
    (categoryId: string) => {
      const cur = selectedCategory ?? selectedCategoryState;
      const next = cur === categoryId ? null : categoryId;
      onCategorySelect ? onCategorySelect(next) : setSelectedCategoryState(next);
    },
    [selectedCategory, selectedCategoryState, onCategorySelect]
  );

  // ── Follow change handler — keeps trendingPosts + spotlightPost in sync ──
  const handleFollowChange = useCallback((userId: string, nowFollowing: boolean) => {
    const patch = (p: Post): Post =>
      p.user.id === userId ? { ...p, isFollowing: nowFollowing } : p;
    setTrendingPosts(prev => prev.map(patch));
    setSpotlightPost(prev => (prev ? patch(prev) : prev));
  }, []);

  // ── Like handler — optimistic update on both list and open modal ──────────
  const handleSpotlightLike = useCallback(
    async (postId: string) => {
      const post = trendingPosts.find(p => p.id === postId);
      if (!post) return;
      const nowLiked = !post.isLiked;

      const applyPatch = (p: Post): Post => ({
        ...p,
        isLiked: nowLiked,
        likesCount: nowLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1),
      });

      setTrendingPosts(prev => prev.map(p => (p.id === postId ? applyPatch(p) : p)));
      setSpotlightPost(prev => (prev?.id === postId ? applyPatch(prev) : prev));

      try {
        if (nowLiked) {
          await likePost(postId);
        } else {
          await unlikePost(postId);
        }
      } catch (err) {
        // Revert on failure
        setTrendingPosts(prev => prev.map(p => (p.id === postId ? post : p)));
        setSpotlightPost(prev => (prev?.id === postId ? post : prev));
        console.error('Failed to toggle like:', err);
      }
    },
    [trendingPosts, likePost, unlikePost]
  );

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="mb-8 space-y-6 animate-pulse">
        <div className="flex justify-center md:px-4">
          <div className="w-full max-w-4xl">
            <div className="flex gap-2 md:gap-3 p-2 md:p-4 pb-2 justify-start md:justify-center overflow-hidden">
              {Array.from({ length: 9 }).map((_, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center gap-1 md:gap-2 min-w-15 md:min-w-18 p-2 md:p-3 rounded-lg bg-muted shrink-0"
                >
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-muted-foreground/20" />
                  <div className="w-12 md:w-14 h-3 rounded bg-muted-foreground/20" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex justify-center items-center gap-6 md:px-4">
          <div className="hidden md:block w-40 h-64 rounded-2xl bg-muted opacity-60 blur-sm" />
          <div className="w-64 md:w-72 h-96 rounded-2xl bg-muted shadow-lg" />
          <div className="hidden md:block w-40 h-64 rounded-2xl bg-muted opacity-60 blur-sm" />
        </div>
      </div>
    );
  }

  return (
    <div className="mb-8 space-y-4 md:space-y-6">
      {/* Category pills */}
      <div className="flex justify-center">
        <div className="w-full">
          <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex gap-2 md:gap-3 p-2 md:p-4 pb-2 justify-start md:justify-center">
              <button
                onClick={() =>
                  onCategorySelect ? onCategorySelect(null) : setSelectedCategoryState(null)
                }
                className={cn(
                  'flex flex-col items-center gap-1 md:gap-2 min-w-[60px] md:min-w-[72px] p-2 md:p-3 rounded-lg transition-all hover:scale-105 flex-shrink-0',
                  (selectedCategory ?? selectedCategoryState) === null
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'bg-muted hover:bg-muted/80'
                )}
              >
                <div className="text-xl md:text-2xl">✨</div>
                <span className="text-[10px] md:text-xs font-medium text-center">All</span>
              </button>
              {categoriesList.map(category => (
                <button
                  key={category.id}
                  onClick={() => handleCategoryClick(category.id)}
                  className={cn(
                    'flex flex-col items-center gap-1 md:gap-2 min-w-[60px] md:min-w-[72px] p-2 md:p-3 rounded-lg transition-all hover:scale-105 flex-shrink-0',
                    (selectedCategory ?? selectedCategoryState) === category.id
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'bg-muted hover:bg-muted/80'
                  )}
                >
                  <div className="text-xl md:text-2xl">{category.emoji}</div>
                  <span className="text-[10px] md:text-xs font-medium text-center whitespace-nowrap overflow-hidden text-ellipsis max-w-full px-1">
                    {category.name}
                  </span>
                </button>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>
      </div>

      {/* Spotlight carousel */}
      {trendingPosts.length === 0 ? (
        <div className="w-full">
          <div className="px-2 md:px-4">
            <h2 className="text-base md:text-lg font-semibold mb-6 md:mb-8">Spotlight</h2>
          </div>
          <div className="flex flex-col items-center justify-center py-16 md:py-20 px-4">
            <div className="text-5xl md:text-6xl mb-4 opacity-80">✨</div>
            <h3 className="text-xl md:text-2xl font-semibold mb-2">Nothing trending yet</h3>
            <p className="text-sm md:text-base text-muted-foreground text-center max-w-md">
              Check back soon for trending content.
            </p>
          </div>
        </div>
      ) : (
        <div className="w-full">
          <div className="px-2 md:px-4">
            <h2 className="text-lg font-semibold mb-3 px-4">Spotlight</h2>
          </div>
          <div
            className="px-2 md:px-4 relative"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            {trendingPosts.length > 1 && (
              <button
                className="stories-prev hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1 z-10 w-10 h-10 items-center justify-center rounded-full border border-white/20 bg-transparent hover:bg-white/10  text-primary dark:text-white transition"
                aria-label="Previous"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <Swiper
              onSwiper={swiper => setCarouselApi(swiper)}
              onSlideChange={swiper => setCurrent(swiper.realIndex)}
              modules={[Navigation, Autoplay]}
              navigation={
                trendingPosts.length > 1
                  ? { nextEl: '.stories-next', prevEl: '.stories-prev' }
                  : false
              }
              autoplay={
                trendingPosts.length > 1
                  ? {
                      delay: autoPlayInterval,
                      disableOnInteraction: false,
                      pauseOnMouseEnter: true,
                    }
                  : false
              }
              loop={trendingPosts.length > 1}
              centeredSlides
              breakpoints={{ 0: { slidesPerView: 1 }, 768: { slidesPerView: 3 } }}
              className="w-full max-w-4xl mx-auto relative"
            >
              {trendingPosts.map((post, index) => {
                const isCurrent = index === current;
                const distance = Math.abs(index - current);
                const isAdjacent =
                  distance === 1 ||
                  (current === 0 && index === trendingPosts.length - 1) ||
                  (current === trendingPosts.length - 1 && index === 0);
                return (
                  <SwiperSlide key={post.id} className="basis-full md:basis-1/3 pl-2 md:pl-4">
                    <SpotlightPostCard
                      post={post}
                      isCurrent={isCurrent}
                      isAdjacent={isAdjacent}
                      onClick={() => setSpotlightPost(post)}
                    />
                  </SwiperSlide>
                );
              })}
            </Swiper>
            {trendingPosts.length > 1 && (
              <button
                className="stories-next hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-1 z-10 w-10 h-10 items-center justify-center rounded-full border border-white/20 bg-transparent hover:bg-white/10  text-primary dark:text-white transition"
                aria-label="Next"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Dot indicators */}
          <div className="flex justify-center gap-2 mt-4">
            {trendingPosts.map((_, index) => (
              <button
                key={index}
                onClick={() => carouselApi?.slideToLoop(index)}
                className={cn(
                  'h-2 rounded-full transition-all duration-300',
                  index === current
                    ? 'w-8 bg-primary'
                    : 'w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50'
                )}
                aria-label={`Go to post ${index + 1}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Post viewer modal — full likes, comments, share support */}
      <PostModal
        post={spotlightPost}
        onClose={() => {
          setSpotlightPost(null);
          setShareModalOpen(false);
        }}
        onLike={handleSpotlightLike}
        onFollowChange={handleFollowChange}
        onShare={() => {
          setShareModalOpen(true);
        }}
      />
      {spotlightPost && (
        <ShareModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          postId={spotlightPost.id}
          postCaption={spotlightPost.caption}
        />
      )}
    </div>
  );
};

// ── SpotlightPostCard ─────────────────────────────────────────────────────────

const SpotlightPostCard = ({
  post,
  isCurrent,
  isAdjacent,
  onClick,
}: {
  post: Post;
  isCurrent: boolean;
  isAdjacent?: boolean;
  onClick: () => void;
}) => {
  const { containerRef } = useElementOnScreen({
    root: null,
    rootMargin: '0px',
    threshold: 0.75,
  });

  const mediaUrl = post.mediaUrls?.[0];
  const mediaType = post.mediaTypes?.[0] ?? 'image';
  const displayName =
    `${post.user.firstName ?? ''} ${post.user.lastName ?? ''}`.trim() || post.user.username;

  return (
    <div
      ref={containerRef}
      onClick={onClick}
      className={cn(
        'relative cursor-pointer rounded-xl overflow-hidden bg-black shadow-lg',
        'transition-all duration-500 ease-in-out',
        'w-full h-[420px] md:h-[480px]',
        isCurrent
          ? 'scale-100 opacity-100 blur-0 z-20'
          : isAdjacent
            ? 'max-md:scale-90 md:scale-75 opacity-60 blur-sm hover:opacity-80 hover:blur-[2px] z-10'
            : 'max-md:scale-75 md:scale-50 opacity-40 blur-md z-0'
      )}
    >
      {/* Media */}
      {mediaUrl ? (
        mediaType === 'video' ? (
          <video src={mediaUrl} className="w-full h-full object-cover" muted loop playsInline />
        ) : (
          <img src={mediaUrl} alt={post.caption ?? ''} className="w-full h-full object-cover" />
        )
      ) : (
        // Text-only post fallback
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/30 to-secondary/30 p-6">
          <p className=" text-primary dark:text-white text-center text-sm font-medium line-clamp-6">
            {post.caption}
          </p>
        </div>
      )}

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70 pointer-events-none z-10" />

      {/* Author header */}
      <div className="absolute top-0 left-0 right-0 p-4 flex items-center gap-2 z-20">
        <Avatar className="h-8 w-8 border-2 border-white shrink-0">
          <AvatarImage src={post.user.image} alt={displayName} />
          <AvatarFallback>{displayName[0]?.toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className=" text-primary dark:text-white font-semibold text-xs md:text-sm truncate">
            {displayName}
          </p>
          <p className="text-primary/70 text-[10px] truncate">@{post.user.username}</p>
        </div>
      </div>

      {/* Caption + engagement footer */}
      <div className="absolute bottom-0 left-0 right-0 p-4 z-20">
        {post.caption && (
          <p className=" text-primary dark:text-white text-xs md:text-sm line-clamp-2 mb-2">
            {post.caption}
          </p>
        )}
        {/* <div className="flex items-center gap-3 text-primary/80 text-xs">
          <span>❤️ {post.likesCount}</span>
          <span>💬 {post.commentsCount}</span>
          <span>🔁 {post.repostsCount}</span>
        </div> */}
      </div>
    </div>
  );
};
