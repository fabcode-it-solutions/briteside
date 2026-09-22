'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { ScrollArea, ScrollBar } from '../ui/SocialArea';
import { cn } from '@/lib/utils';
import {
  Search,
  SlidersHorizontal,
  Star,
  DollarSign,
  X,
  Heart,
  Globe,
  Loader2,
} from 'lucide-react';
import { TalentCard } from '../home/TalentCard';
import { Popover, PopoverContent, PopoverTrigger } from '@radix-ui/react-popover';
import { Label } from '../ui/Label';
import { Slider } from '../ui/Slider';
import { Badge } from '../ui/Badge';
import { Checkbox } from '../ui/Checkbox';
import { TalentProfile, TalentListResult, useTalentSession } from '@/hooks/useTalentSession';

// ─── Constants ────────────────────────────────────────────────────────────────

const LIMIT = 10;

const languageOptions = [
  'English',
  'Spanish',
  'French',
  'German',
  'Mandarin',
  'Japanese',
  'Korean',
  'Portuguese',
  'Italian',
  'Arabic',
];

const categoryData = [
  { id: 'Business', name: 'Business', emoji: '💼' },
  { id: 'Technology', name: 'Technology', emoji: '💻' },
  { id: 'Fitness', name: 'Fitness', emoji: '💪' },
  { id: 'Art', name: 'Art', emoji: '🎨' },
  { id: 'Food', name: 'Food', emoji: '🍔' },
  { id: 'Fashion', name: 'Fashion', emoji: '👗' },
  { id: 'Music', name: 'Music', emoji: '🎵' },
  { id: 'Athletes', name: 'Athletes', emoji: '🏃' },
  { id: 'Actors', name: 'Actors', emoji: '🎭' },
  { id: 'Comedy', name: 'Comedy', emoji: '😂' },
  { id: 'Influencer', name: 'Influencer', emoji: '📱' },
  { id: 'Education', name: 'Education', emoji: '📚' },
  { id: 'Sports', name: 'Sports', emoji: '⚽' },
];

const RATING_OPTIONS = [
  { label: 'Any', value: 0 },
  { label: '4+', value: 4 },
  { label: '4.5+', value: 4.5 },
  { label: '4.8+', value: 4.8 },
];

// ─── Component ────────────────────────────────────────────────────────────────

const DiscoverTalent = () => {
  // ── Filter state ────────────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 600]);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // ── Data state ───────────────────────────────────────────────────────────────
  const [talentUsers, setTalentUsers] = useState<TalentProfile[]>([]);
  const [pagination, setPagination] = useState<Omit<TalentListResult, 'profiles'>>({
    total: 0,
    page: 1,
    limit: LIMIT,
    totalPages: 1,
  });
  const [pageLoading, setPageLoading] = useState(true); // initial load
  const [moreLoading, setMoreLoading] = useState(false); // load more
  const [hasMore, setHasMore] = useState(false);

  // ── Favorites (persisted via API) ────────────────────────────────────────────
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const { listTalent, toggleFavorite: apiToggleFavorite, getMyFavoriteIds } = useTalentSession();

  // Debounce search — 400ms
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    };
  }, [searchQuery]);

  // ── Load favorite IDs on mount (if logged in, will return ids; else empty) ──
  useEffect(() => {
    getMyFavoriteIds()
      .then(ids => setFavorites(new Set(ids)))
      .catch(() => {}); // not logged in — silently ignore
  }, []);

  // ── Main fetch — re-runs whenever any filter changes ─────────────────────────
  const fetchTalent = useCallback(
    async (page: number, append: boolean) => {
      if (append) setMoreLoading(true);
      else setPageLoading(true);

      try {
        const result = await listTalent({
          category: selectedCategory ?? undefined,
          minRating: minRating > 0 ? minRating : undefined,
          language: selectedLanguages.length === 1 ? selectedLanguages[0] : undefined,
          search: debouncedSearch || undefined,
          minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
          maxPrice: priceRange[1] < 600 ? priceRange[1] : undefined,
          favoritesOnly: showFavoritesOnly,
          page,
          limit: LIMIT,
        });

        setTalentUsers(prev => (append ? [...prev, ...result.profiles] : result.profiles));
        setPagination({
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        });
        setHasMore(result.page < result.totalPages);
      } catch (err) {
        console.error('Failed to load talent:', err);
      } finally {
        setPageLoading(false);
        setMoreLoading(false);
      }
    },
    [
      selectedCategory,
      minRating,
      selectedLanguages,
      debouncedSearch,
      priceRange,
      showFavoritesOnly,
      listTalent,
    ]
  );

  // Reset to page 1 whenever filters change
  useEffect(() => {
    fetchTalent(1, false);
  }, [fetchTalent]);

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const handleLoadMore = () => {
    fetchTalent(pagination.page + 1, true);
  };

  const handleCategorySelect = (categoryId: string | null) => {
    setSelectedCategory(categoryId);
  };

  const toggleLanguage = (language: string) => {
    setSelectedLanguages(prev =>
      prev.includes(language) ? prev.filter(l => l !== language) : [...prev, language]
    );
  };

  const clearFilters = () => {
    setPriceRange([0, 600]);
    setMinRating(0);
    setSelectedLanguages([]);
    setShowFavoritesOnly(false);
  };

  const handleToggleFavorite = async (talentProfileId: string) => {
    // Optimistic update
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(talentProfileId)) next.delete(talentProfileId);
      else next.add(talentProfileId);
      return next;
    });

    // Update talent card isFavorited in list optimistically
    setTalentUsers(prev =>
      prev.map(t => (t.id === talentProfileId ? { ...t, isFavorited: !t.isFavorited } : t))
    );

    try {
      await apiToggleFavorite(talentProfileId);
      // If showing favorites only and we just removed one, re-fetch
      if (showFavoritesOnly) fetchTalent(1, false);
    } catch {
      // Rollback on error
      setFavorites(prev => {
        const next = new Set(prev);
        if (next.has(talentProfileId)) next.delete(talentProfileId);
        else next.add(talentProfileId);
        return next;
      });
      setTalentUsers(prev =>
        prev.map(t => (t.id === talentProfileId ? { ...t, isFavorited: !t.isFavorited } : t))
      );
    }
  };

  // ── Derived ──────────────────────────────────────────────────────────────────

  const activeFilterCount =
    (priceRange[0] > 0 || priceRange[1] < 600 ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (selectedLanguages.length > 0 ? 1 : 0);

  const hasActiveFilters =
    activeFilterCount > 0 || showFavoritesOnly || !!selectedCategory || !!debouncedSearch;

  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Discover Talent</h1>
        <p className="text-muted-foreground">Connect with experts and book 1:1 sessions</p>
      </div>

      <div className="space-y-6">
        {/* ── Category Filter Bar ─────────────────────────────────────────── */}
        <div className="flex justify-center">
          <div className="w-full max-w-4xl">
            <ScrollArea className="w-full whitespace-nowrap">
              <div className="flex gap-2 md:gap-3 px-4 md:p-4 py-2 md:justify-center">
                <button
                  onClick={() => handleCategorySelect(null)}
                  className={cn(
                    'flex flex-col items-center gap-1 md:gap-2 min-w-[56px] md:min-w-[72px] p-2 md:p-3 rounded-lg transition-all hover:scale-105',
                    selectedCategory === null
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'bg-muted hover:bg-muted/80'
                  )}
                >
                  <div className="text-lg md:text-2xl">✨</div>
                  <span className="text-[10px] md:text-xs font-medium text-center">All</span>
                </button>

                {categoryData.map(category => (
                  <button
                    key={category.id}
                    onClick={() => handleCategorySelect(category.id)}
                    className={cn(
                      'flex flex-col items-center gap-1 md:gap-2 min-w-[56px] md:min-w-[72px] p-2 md:p-3 rounded-lg transition-all hover:scale-105',
                      selectedCategory === category.id
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : 'bg-muted hover:bg-muted/80'
                    )}
                  >
                    <div className="text-lg md:text-2xl">{category.emoji}</div>
                    <span className="text-[10px] md:text-xs font-medium text-center">
                      {category.name}
                    </span>
                  </button>
                ))}
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </div>
        </div>

        {/* ── Search + Filter Row ─────────────────────────────────────────── */}
        <div className="flex gap-2">
          {/* Search — sends to backend after 400ms debounce */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, specialty, or category..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10 text-xs md:text-sm"
            />
            {searchQuery && (
              <button
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => {
                  setSearchQuery('');
                  setDebouncedSearch('');
                }}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filters popover */}
          <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="relative gap-2">
                <SlidersHorizontal className="h-4 w-4" />
                <span className="hidden sm:inline">Filters</span>
                {activeFilterCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-80 p-4 z-50 bg-background border shadow-lg rounded-lg"
              align="end"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Filters</h3>
                  {activeFilterCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="gap-1 text-xs h-7"
                    >
                      <X className="h-3 w-3" />
                      Clear all
                    </Button>
                  )}
                </div>

                {/* Price Range */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <Label className="text-sm font-medium">Price Range</Label>
                  </div>
                  <Slider
                    min={0}
                    max={600}
                    step={10}
                    value={priceRange}
                    onValueChange={v => setPriceRange(v as [number, number])}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>${priceRange[0]}</span>
                    <span>
                      ${priceRange[1]}
                      {priceRange[1] === 600 ? '+' : ''}/session
                    </span>
                  </div>
                </div>

                {/* Minimum Rating */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-muted-foreground" />
                    <Label className="text-sm font-medium">Minimum Rating</Label>
                  </div>
                  <div className="flex gap-2">
                    {RATING_OPTIONS.map(opt => (
                      <Button
                        key={opt.value}
                        variant={minRating === opt.value ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setMinRating(opt.value)}
                        className="flex-1 text-xs px-2"
                      >
                        {opt.label}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Languages */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <Label className="text-sm font-medium">Language</Label>
                    {selectedLanguages.length > 0 && (
                      <Badge variant="secondary" className="text-xs h-5">
                        {selectedLanguages.length}
                      </Badge>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-1">
                    {languageOptions.map(language => (
                      <div key={language} className="flex items-center space-x-2">
                        <Checkbox
                          id={`lang-${language}`}
                          checked={selectedLanguages.includes(language)}
                          onCheckedChange={() => toggleLanguage(language)}
                        />
                        <label
                          htmlFor={`lang-${language}`}
                          className="text-sm leading-none cursor-pointer"
                        >
                          {language}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <Button className="w-full" onClick={() => setIsFilterOpen(false)}>
                  Apply Filters
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          {/* Favorites toggle */}
          <Button
            variant={showFavoritesOnly ? 'default' : 'outline'}
            className="relative gap-2"
            onClick={() => setShowFavoritesOnly(v => !v)}
          >
            <Heart className={cn('h-4 w-4', showFavoritesOnly && 'fill-current')} />
            <span className="hidden sm:inline">Favorites</span>
            {favorites.size > 0 && (
              <Badge
                variant={showFavoritesOnly ? 'secondary' : 'default'}
                className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
              >
                {favorites.size}
              </Badge>
            )}
          </Button>
        </div>

        {/* Active filter summary */}
        {hasActiveFilters && !pageLoading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>
              {pagination.total} result{pagination.total !== 1 ? 's' : ''}
            </span>
            {debouncedSearch && (
              <Badge variant="secondary" className="gap-1">
                &rdquo;{debouncedSearch}&rdquo;
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setDebouncedSearch('');
                  }}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {selectedCategory && (
              <Badge variant="secondary" className="gap-1">
                {categoryData.find(c => c.id === selectedCategory)?.emoji} {selectedCategory}
                <button onClick={() => setSelectedCategory(null)}>
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
            {showFavoritesOnly && (
              <Badge variant="secondary" className="gap-1">
                ❤️ Saved
                <button onClick={() => setShowFavoritesOnly(false)}>
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            )}
          </div>
        )}

        {/* ── Talent Grid ────────────────────────────────────────────────── */}
        <div className="space-y-4">
          {pageLoading ? (
            // Skeleton loading
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="p-6">
                  <div className="flex gap-4 animate-pulse">
                    <div className="h-20 w-20 rounded-full bg-muted shrink-0" />
                    <div className="flex-1 space-y-3">
                      <div className="h-4 bg-muted rounded w-1/3" />
                      <div className="h-3 bg-muted rounded w-1/4" />
                      <div className="h-3 bg-muted rounded w-2/3" />
                      <div className="flex gap-2">
                        <div className="h-8 bg-muted rounded w-24" />
                        <div className="h-8 bg-muted rounded w-32" />
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : talentUsers.length > 0 ? (
            <>
              {talentUsers.map(talent => (
                <TalentCard
                  key={talent.id}
                  talent={{
                    id: talent.id,
                    userId: talent.user.id,
                    name: `${talent.user.firstName} ${talent.user.lastName}`,
                    username: talent.user.username,
                    avatar: talent.user.profileImage ?? '',
                    isVerified: talent.isVerified,
                    category: talent.category,
                    title: talent.title,
                    location: talent.location ?? '',
                    rating: parseFloat(talent.rating ?? '0'),
                    reviewCount: talent.reviewCount,
                    price: Math.min(...Object.values(talent.rates as Record<string, number>)),
                    availability: talent.isActive ? 'Available' : 'Unavailable',
                    description: talent.bio ?? '',
                    introVideo: talent.introVideoUrl,
                    languages: talent.languages as string[],
                  }}
                  isFavorite={talent.isFavorited ?? favorites.has(talent.id)}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}

              {/* Load More */}
              {hasMore && (
                <div className="flex justify-center pt-4">
                  <Button
                    variant="outline"
                    onClick={handleLoadMore}
                    disabled={moreLoading}
                    className="gap-2 min-w-[160px]"
                  >
                    {moreLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      `Load More (${pagination.total - talentUsers.length} remaining)`
                    )}
                  </Button>
                </div>
              )}

              {/* Total count */}
              {!hasMore && talentUsers.length > 0 && (
                <p className="text-center text-xs text-muted-foreground pt-2">
                  Showing all {pagination.total} talent{pagination.total !== 1 ? 's' : ''}
                </p>
              )}
            </>
          ) : (
            <Card className="p-10 text-center">
              <div className="text-4xl mb-4">🔍</div>
              <p className="font-medium mb-1">No talent found</p>
              <p className="text-sm text-muted-foreground mb-4">
                Try adjusting your filters or search term
              </p>
              {hasActiveFilters && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery('');
                    setDebouncedSearch('');
                    setSelectedCategory(null);
                    clearFilters();
                  }}
                >
                  Clear all filters
                </Button>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default DiscoverTalent;
