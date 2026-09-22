'use client';

import { apiClient } from '@/lib/api-client';
import { AnimatePresence, LazyMotion, domAnimation, motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CategoryFilter } from './components/CategoryButton';
import { GroupCardMemo } from './components/GroupsCardMemo';
import { SearchBar } from './components/SearchBar';
import { Category, Group } from '@/types/group';
import PublicDiscussionsView from './components/PublicDiscussionView';
import { useAuth } from '@/contexts/AuthContext';

const GROUPS_PER_PAGE = 15;

// ─── Pagination Component ──────────────────────────────────────────────────────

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

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
}

function Pagination({ currentPage, totalPages, total, onPageChange }: PaginationProps) {
  // Debug: log what we receive
  console.log('[Pagination] currentPage:', currentPage, 'totalPages:', totalPages, 'total:', total);

  if (!totalPages || totalPages < 2) return null;

  const pages = getPageRange(currentPage, totalPages);
  const startItem = (currentPage - 1) * GROUPS_PER_PAGE + 1;
  const endItem = Math.min(currentPage * GROUPS_PER_PAGE, total);

  return (
    <div className="mt-10 flex flex-col items-center gap-3">
      <p className="text-sm text-gray-400">
        Showing{' '}
        <span className="font-medium text-gray-600">
          {startItem}–{endItem}
        </span>{' '}
        of <span className="font-medium text-gray-600">{total}</span> groups
      </p>

      <nav aria-label="Pagination" className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm font-medium
            text-gray-500 disabled:text-gray-300 disabled:cursor-not-allowed
            hover:text-gray-900 hover:bg-gray-100 transition-colors"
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

        {pages.map((page, idx) =>
          page === 'ellipsis' ? (
            <span
              key={`e-${idx}`}
              className="w-9 h-9 flex items-center justify-center text-gray-400 text-sm select-none"
            >
              ···
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              aria-current={page === currentPage ? 'page' : undefined}
              className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                page === currentPage
                  ? 'bg-emerald-500  text-primary dark:text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              {page}
            </button>
          )
        )}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm font-medium
            text-gray-500 disabled:text-gray-300 disabled:cursor-not-allowed
            hover:text-gray-900 hover:bg-gray-100 transition-colors"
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

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function GroupsPageWrapper() {
  const { user, isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState<'discover' | 'myGroups' | 'discussions'>('discover');
  const [groups, setGroups] = useState<Group[]>([]);
  const [allGroups, setAllGroups] = useState<Group[]>([]); // full list for client-side pagination
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // ─── Fetch ──────────────────────────────────────────────────────────────────
  const fetchData = useCallback(
    async (
      currentSearch: string,
      currentCategory: string,
      tab: 'discover' | 'myGroups' | 'discussions',
      page: number
    ) => {
      setLoading(true);
      try {
        const categoriesPromise = apiClient.get('/groups/categories');

        if (tab === 'discussions') {
          const [catRes] = await Promise.all([
            categoriesPromise,
            apiClient.get('/groups/getPublicDiscussions'),
          ]);
          setCategories(catRes?.data?.categories ?? []);
          setGroups([]);
          setAllGroups([]);
          setTotal(0);
          setTotalPages(0);
          return;
        }

        if (tab === 'discover') {
          const queryParams: Record<string, string> = {
            page: String(page),
            limit: String(GROUPS_PER_PAGE),
            search: currentSearch,
            categoryId: currentCategory === 'all' ? '' : currentCategory,
          };
          if (isAuthenticated && user?.id) queryParams.userId = user.id;

          const [catRes, dataRes] = await Promise.all([
            categoriesPromise,
            apiClient.get('/groups', queryParams),
          ]);

          setCategories(catRes?.data?.categories ?? []);

          // ── Log the full raw response so we can see the shape ──
          console.log('[fetchData] /groups raw response:', JSON.stringify(dataRes?.data, null, 2));

          // Try every possible nesting the backend might return:
          // Shape A: { success, data: { groups, pagination } }
          // Shape B: { groups, pagination }
          // Shape C: { data: [...] } or just [...]
          const body = dataRes?.data;
          const inner = body?.data ?? body; // unwrap one level if needed

          const fetchedGroups: Group[] = inner?.groups ?? (Array.isArray(inner) ? inner : []);
          const pg = inner?.pagination;

          const resolvedTotal: number = pg?.total ?? fetchedGroups.length;
          const resolvedPages: number = pg?.pages ?? Math.ceil(resolvedTotal / GROUPS_PER_PAGE);

          console.log(
            '[fetchData] groups count:',
            fetchedGroups.length,
            '| total:',
            resolvedTotal,
            '| pages:',
            resolvedPages
          );

          setGroups(fetchedGroups);
          setAllGroups([]);
          setTotal(resolvedTotal);
          setTotalPages(resolvedPages);
          setCurrentPage(page);
        } else {
          // myGroups — plain array, paginate client-side
          const queryParams: Record<string, string> = {
            search: currentSearch,
            categoryId: currentCategory === 'all' ? '' : currentCategory,
          };

          const [catRes, dataRes] = await Promise.all([
            categoriesPromise,
            apiClient.get('/groups/my/groups', queryParams),
          ]);

          setCategories(catRes?.data?.categories ?? []);

          console.log(
            '[fetchData] /my/groups raw response:',
            JSON.stringify(dataRes?.data, null, 2)
          );

          const body = dataRes?.data;
          const inner = body?.data ?? body;
          const fullList: Group[] = Array.isArray(inner) ? inner : (inner?.groups ?? []);

          const resolvedTotal = fullList.length;
          const resolvedPages = Math.ceil(resolvedTotal / GROUPS_PER_PAGE);

          console.log('[fetchData] myGroups count:', fullList.length, '| pages:', resolvedPages);

          setAllGroups(fullList);
          setGroups(fullList.slice((page - 1) * GROUPS_PER_PAGE, page * GROUPS_PER_PAGE));
          setTotal(resolvedTotal);
          setTotalPages(resolvedPages);
          setCurrentPage(page);
        }
      } catch (err) {
        console.error('❌ Failed to fetch data:', err);
        setGroups([]);
        setAllGroups([]);
        setTotal(0);
        setTotalPages(0);
      } finally {
        setLoading(false);
      }
    },
    [isAuthenticated, user?.id]
  );

  // ─── Page change ────────────────────────────────────────────────────────────
  const handlePageChange = (page: number) => {
    if (activeTab === 'myGroups') {
      setGroups(allGroups.slice((page - 1) * GROUPS_PER_PAGE, page * GROUPS_PER_PAGE));
      setCurrentPage(page);
    } else {
      fetchData(search, activeCategory, activeTab, page);
    }
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  // ─── Search debounce ────────────────────────────────────────────────────────
  const handleSearch = useCallback((val: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setSearch(val), 400);
  }, []);

  // ─── Refetch on filter change ───────────────────────────────────────────────
  useEffect(() => {
    setCurrentPage(1);
    fetchData(search, activeCategory, activeTab, 1);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [fetchData, search, activeCategory, activeTab]);

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="max-w-6xl mx-auto">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-3xl font-bold text-gray-900 mb-8 text-center"
        >
          Discover & Join Awesome Groups
        </motion.h1>

        {/* Tabs */}
        <div className="flex justify-center mb-6 space-x-4">
          {(['discover', 'discussions', 'myGroups'] as const).map(tab => (
            <button
              key={tab}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === tab
                  ? 'bg-emerald-500 text-primary'
                  : 'bg-white/5 border border-gray-700 text-muted-foreground'
              }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === 'discover'
                ? 'Discover'
                : tab === 'discussions'
                  ? 'Discussions'
                  : 'My Groups'}
            </button>
          ))}
        </div>

        {/* Filters */}
        {activeTab !== 'discussions' && (
          <>
            <SearchBar onSearch={handleSearch} />
            <CategoryFilter
              categories={categories}
              activeCategory={activeCategory}
              setActiveCategory={cat => setActiveCategory(cat)}
            />
          </>
        )}

        {/* Content */}
        <LazyMotion features={domAnimation}>
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
          ) : activeTab === 'discover' || activeTab === 'myGroups' ? (
            groups.length === 0 ? (
              <p className="text-center text-gray-500 py-20">No groups found.</p>
            ) : (
              <>
                <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <AnimatePresence mode="popLayout">
                    {groups.map(group => (
                      <motion.div
                        key={group.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.25 }}
                      >
                        <GroupCardMemo group={group} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  total={total}
                  onPageChange={handlePageChange}
                />
              </>
            )
          ) : (
            <PublicDiscussionsView />
          )}
        </LazyMotion>
      </div>
    </div>
  );
}
