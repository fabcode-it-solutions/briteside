/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { Card, CardContent } from '@/components/ui/Card';
import { ScrollArea, ScrollBar } from '@/components/ui/SocialArea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { Search, Users } from 'lucide-react';
import { useState } from 'react';

import GroupSearchPopup, {
  GroupSearchFilters,
} from '@/components/events/searchPopup/GroupSearchPopup';
import LocationSelector from '@/components/events/searchPopup/LocationSelector';
import { useAuth } from '@/contexts/AuthContext';
import { useGroupCategories } from '@/hooks/useCategories';
import { useGroupsList, PaginationMeta } from '@/hooks/useGroups';
import { GroupCard } from './GroupCard';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

// ── Skeletons ─────────────────────────────────────────────────────────────────

const GroupCardSkeleton = () => (
  <Card className="overflow-hidden rounded-2xl bg-black  text-primary dark:text-white h-full flex flex-col">
    <div className="relative">
      <div className="w-full aspect-[16/10] bg-muted animate-pulse" />
      <div className="absolute top-3 left-3 h-6 w-24 bg-white/20 rounded-full" />
      <div className="absolute top-3 right-3 h-6 w-16 bg-white/20 rounded-full" />
    </div>
    <CardContent className="p-5 flex flex-col flex-1 space-y-4">
      <div className="h-5 w-3/4 bg-muted animate-pulse rounded" />
      <div className="space-y-2">
        <div className="h-4 w-full bg-muted animate-pulse rounded" />
        <div className="h-4 w-2/3 bg-muted animate-pulse rounded" />
      </div>
      <div className="flex items-center gap-2">
        <div className="h-4 w-4 bg-muted animate-pulse rounded" />
        <div className="h-4 w-32 bg-muted animate-pulse rounded" />
      </div>
      <div className="h-px bg-white/10" />
      <div className="min-h-[56px] space-y-2">
        <div className="h-4 w-24 bg-muted animate-pulse rounded" />
        <div className="h-3 w-40 bg-muted animate-pulse rounded" />
      </div>
      <div className="h-10 w-full bg-muted animate-pulse rounded" />
    </CardContent>
  </Card>
);

const GroupsGridSkeleton = ({ count = 6 }: { count?: number }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-9">
    {Array.from({ length: count }).map((_, i) => (
      <GroupCardSkeleton key={i} />
    ))}
  </div>
);

// ── Category Skeleton ─────────────────────────────────────────────────────────
const CategorySkeleton = () => (
  <div className="flex gap-3 px-4 py-3 justify-center mt-9">
    {Array.from({ length: 7 }).map((_, i) => (
      <div
        key={i}
        className="flex flex-col items-center justify-center gap-1 min-w-[80px] h-[72px] rounded-xl bg-muted animate-pulse"
      />
    ))}
  </div>
);

function getPageRange(current: number, total: number, siblings = 1): (number | 'ellipsis')[] {
  if (total <= siblings * 2 + 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const left = Math.max(current - siblings, 1);
  const right = Math.min(current + siblings, total);
  const showLeft = left > 2;
  const showRight = right < total - 1;

  const pages: (number | 'ellipsis')[] = [1];
  if (showLeft) pages.push('ellipsis');
  else for (let i = 2; i < left; i++) pages.push(i);
  for (let i = left; i <= right; i++) if (i !== 1 && i !== total) pages.push(i);
  if (showRight) pages.push('ellipsis');
  else for (let i = right + 1; i < total; i++) pages.push(i);
  pages.push(total);
  return pages;
}

function GroupPagination({
  pagination,
  onPageChange,
}: {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
}) {
  const { page, pages, total, limit } = pagination;

  if (!pages || pages < 2) return null;

  const range = getPageRange(page, pages);

  return (
    <div className="mt-8 flex flex-col items-center gap-2">
      <nav aria-label="Pagination" className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="flex items-center gap-1 h-9 px-3 rounded-lg text-sm font-medium
            text-muted-foreground disabled:opacity-30 disabled:cursor-not-allowed
            hover:bg-muted hover:text-foreground transition-colors"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M9 11L5 7L9 3"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Previous
        </button>

        {range.map((p, idx) =>
          p === 'ellipsis' ? (
            <span
              key={`e-${idx}`}
              className="w-9 h-9 flex items-center justify-center text-muted-foreground text-sm select-none"
            >
              ···
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              aria-current={p === page ? 'page' : undefined}
              className={cn(
                'w-9 h-9 rounded-lg text-sm font-medium transition-colors',
                p === page
                  ? 'bg-emerald-500 text-black shadow-sm'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {p}
            </button>
          )
        )}

        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === pages}
          className="flex items-center gap-1 h-9 px-3 rounded-lg text-sm font-medium
            text-muted-foreground disabled:opacity-30 disabled:cursor-not-allowed
            hover:bg-muted hover:text-foreground transition-colors"
        >
          Next
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M5 3L9 7L5 11"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </nav>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

const Groups = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'discover' | 'myGroups'>('discover');
  const { user, isAuthenticated } = useAuth();
  const [advancedFilters, setAdvancedFilters] = useState<GroupSearchFilters>({});
  const [locationData, setLocationData] = useState<{
    country?: string;
    state?: string;
    city?: string;
  } | null>(null);

  const handleAdvancedSearch = (filters: GroupSearchFilters) => {
    setAdvancedFilters(filters);
    setSelectedCategory(filters.category ?? 'all');
    setSearchQuery(filters.search ?? '');
  };

  const { groups, loading, refetch, pagination, goToPage } = useGroupsList({
    tab: activeTab,
    search: searchQuery,
    categoryId: selectedCategory,
    userId: user?.id,
    isAuthenticated,
    ...(activeTab === 'discover' ? advancedFilters : {}),
  });

  const { groupCategories: categories, loading: categoriesLoading } = useGroupCategories();

  const handlePageChange = (page: number) => {
    goToPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={v => setActiveTab(v as 'discover' | 'myGroups')}>
        {/* Tab Header */}
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="discover" className="flex gap-2">
            <Search className="h-4 w-4" />
            Discover
          </TabsTrigger>
          <TabsTrigger value="myGroups" className="flex gap-2">
            <Users className="h-4 w-4" />
            My Groups
          </TabsTrigger>
        </TabsList>

        {/* ✅ Category scroll with skeleton */}
        {activeTab === 'discover' && (
          <ScrollArea className="w-full">
            {categoriesLoading ? (
              <CategorySkeleton />
            ) : (
              <div className="flex gap-3 px-4 py-3 justify-center mt-9">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 min-w-[80px] h-[72px] rounded-xl transition-all hover:scale-105',
                    selectedCategory === 'all'
                      ? 'bg-emerald-500 text-black shadow-md'
                      : 'bg-muted text-foreground hover:bg-muted/80'
                  )}
                >
                  <span className="text-2xl leading-none">✨</span>
                  <span className="text-xs font-medium text-center leading-tight">All</span>
                </button>

                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={cn(
                      'flex flex-col items-center justify-center gap-1 min-w-[80px] h-[72px] rounded-xl transition-all hover:scale-105',
                      selectedCategory === category.id
                        ? 'bg-emerald-500 text-black shadow-md'
                        : 'bg-muted text-foreground hover:bg-muted/80'
                    )}
                  >
                    <span className="text-2xl leading-none">{category.emoji}</span>
                    <span className="text-xs font-medium text-center leading-tight">
                      {category.name}
                    </span>
                  </button>
                ))}
              </div>
            )}
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        )}

        {/* Location + Search filters */}
        {activeTab === 'discover' && (
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 max-w-4xl mx-auto mt-6">
            <LocationSelector
              locationType="group"
              showResetButton={true}
              currentLocation={
                locationData
                  ? `${locationData.city}, ${locationData.state}, ${locationData.country}`
                  : 'Select location'
              }
              onLocationChange={loc => {
                setLocationData(loc);
                if (loc) {
                  setAdvancedFilters(prev => ({
                    ...prev,
                    country: loc.country,
                    state: loc.state,
                    city: loc.city,
                  }));
                } else {
                  setAdvancedFilters(prev => {
                    const { country, state, city, ...rest } = prev;
                    return rest;
                  });
                }
              }}
            />
            <GroupSearchPopup categories={categories} onSearch={handleAdvancedSearch} />
          </div>
        )}

        {/* Discover Tab */}
        <TabsContent value="discover">
          {loading ? (
            <GroupsGridSkeleton count={6} />
          ) : groups.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
              <span className="text-5xl">🔍</span>
              <h3 className="text-lg font-semibold">No groups found</h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                Try adjusting your filters, location, or search query to find more groups.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setAdvancedFilters({});
                  setLocationData(null);
                }}
                className="text-sm text-emerald-500 hover:underline font-medium"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-9">
                {groups.map(group => (
                  <GroupCard key={group.id} group={group} refetch={refetch} />
                ))}
              </div>
              <GroupPagination pagination={pagination} onPageChange={handlePageChange} />
            </>
          )}
        </TabsContent>

        {/* My Groups Tab */}
        <TabsContent value="myGroups">
          {!user ? (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
              <div className="w-48 h-48">
                <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="100" cy="100" r="90" fill="#0f1a13" />
                  <circle cx="100" cy="100" r="90" fill="url(#loginGradient)" />
                  <ellipse cx="100" cy="155" rx="60" ry="8" fill="#1a2e1f" />
                  <circle cx="100" cy="85" r="20" fill="#1e3a26" stroke="#22c55e" strokeWidth="2" />
                  <circle cx="92" cy="82" r="3" fill="#4ade80" />
                  <circle cx="108" cy="82" r="3" fill="#4ade80" />
                  <path
                    d="M92 92 Q100 96 108 92"
                    stroke="#4ade80"
                    strokeWidth="2"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path
                    d="M70 135 Q72 110 100 110 Q128 110 130 135"
                    fill="#1e3a26"
                    stroke="#22c55e"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <circle cx="145" cy="60" r="18" fill="#14532d" />
                  <path
                    d="M145 52 V68 M137 60 H153"
                    stroke="#4ade80"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="55" cy="65" r="2" fill="#4ade80" opacity="0.5" />
                  <circle cx="150" cy="130" r="2" fill="#4ade80" opacity="0.4" />
                  <defs>
                    <radialGradient id="loginGradient" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#0d2b14" />
                      <stop offset="100%" stopColor="#050d07" />
                    </radialGradient>
                  </defs>
                </svg>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-semibold">You need to log in to access your groups</h3>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                  Sign in to view and manage your group memberships.
                </p>
                <Button className="mt-2" onClick={() => router.push('/login')}>
                  Login to Continue
                </Button>
              </div>
            </div>
          ) : loading ? (
            <GroupsGridSkeleton count={3} />
          ) : groups.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
              {/* SVG Illustration */}
              <div className="w-48 h-48">
                <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Background circle */}
                  <circle cx="100" cy="100" r="90" fill="#0f1a13" />
                  <circle cx="100" cy="100" r="90" fill="url(#bgGradient)" />

                  {/* Ground / platform */}
                  <ellipse cx="100" cy="155" rx="60" ry="8" fill="#1a2e1f" />

                  {/* Person 1 - left */}
                  <circle
                    cx="68"
                    cy="90"
                    r="14"
                    fill="#1e3a26"
                    stroke="#22c55e"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M48 130 Q50 108 68 108 Q86 108 88 130"
                    fill="#1e3a26"
                    stroke="#22c55e"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  {/* Face details */}
                  <circle cx="63" cy="88" r="2" fill="#4ade80" />
                  <circle cx="73" cy="88" r="2" fill="#4ade80" />
                  <path
                    d="M63 95 Q68 99 73 95"
                    stroke="#4ade80"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    fill="none"
                  />

                  {/* Person 2 - right */}
                  <circle
                    cx="132"
                    cy="90"
                    r="14"
                    fill="#1e3a26"
                    stroke="#22c55e"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M112 130 Q114 108 132 108 Q150 108 152 130"
                    fill="#1e3a26"
                    stroke="#22c55e"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  {/* Face details */}
                  <circle cx="127" cy="88" r="2" fill="#4ade80" />
                  <circle cx="137" cy="88" r="2" fill="#4ade80" />
                  <path
                    d="M127 95 Q132 99 137 95"
                    stroke="#4ade80"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    fill="none"
                  />

                  {/* Person 3 - center back (smaller/behind) */}
                  <circle
                    cx="100"
                    cy="78"
                    r="11"
                    fill="#162b1c"
                    stroke="#16a34a"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M83 115 Q85 97 100 97 Q115 97 117 115"
                    fill="#162b1c"
                    stroke="#16a34a"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />

                  {/* Plus icon floating top right */}
                  <circle cx="148" cy="52" r="14" fill="#14532d" />
                  <path
                    d="M148 46 V58 M142 52 H154"
                    stroke="#4ade80"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* Dotted connection lines between people */}
                  <line
                    x1="82"
                    y1="100"
                    x2="95"
                    y2="95"
                    stroke="#22c55e"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    opacity="0.6"
                  />
                  <line
                    x1="118"
                    y1="100"
                    x2="105"
                    y2="95"
                    stroke="#22c55e"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    opacity="0.6"
                  />

                  {/* Small sparkles */}
                  <circle cx="55" cy="60" r="2" fill="#4ade80" opacity="0.5" />
                  <circle cx="145" cy="130" r="2" fill="#4ade80" opacity="0.4" />
                  <circle cx="160" cy="75" r="1.5" fill="#86efac" opacity="0.6" />
                  <circle cx="40" cy="120" r="1.5" fill="#86efac" opacity="0.5" />

                  <defs>
                    <radialGradient id="bgGradient" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#0d2b14" />
                      <stop offset="100%" stopColor="#050d07" />
                    </radialGradient>
                  </defs>
                </svg>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-semibold">You haven&rsquo;t joined any groups yet</h3>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                  Discover and join groups that match your interests.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('discover')}
                className="mt-1 inline-flex items-center gap-1.5 text-sm text-emerald-500 hover:text-emerald-400 hover:underline font-medium transition-colors"
              >
                Browse groups →
              </button>
            </div>
          ) : (
            <>
              <div>
                <h1 className="text-lg font-semibold mb-4">My Groups</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {groups.map(group => (
                    <GroupCard key={group.id} group={group} refetch={refetch} />
                  ))}
                </div>
              </div>
              <GroupPagination pagination={pagination} onPageChange={handlePageChange} />
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Groups;
