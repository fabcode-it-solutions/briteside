import { useState, useCallback, useEffect } from 'react';
import { apiClient } from '@/lib/api-client';
import { useDebounce } from '@/hooks/useDebounce';

// ── Types matching the backend SearchService response ────────────────────────

export interface UniversalSearchUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  image?: string | null;
  bio?: string | null;
}

export interface UniversalSearchEvent {
  id: string;
  title: string;
  slug: string;
  coverImages?: string[] | null;
  startDate: string;
  eventType: string;
  eventMode: string;
  isFree: boolean;
}

export interface UniversalSearchGroup {
  id: string;
  name: string;
  slug: string;
  coverImageUrl?: string | null;
  memberCount: number;
  city?: string | null;
  country?: string | null;
  isPublic: boolean;
}

export interface UniversalSearchTalent {
  id: string;
  title: string;
  category: string;
  rating: string | null;
  reviewCount: number;
  location?: string | null;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    profileImage?: string | null;
  };
}

export interface UniversalSearchResults {
  users: UniversalSearchUser[];
  events: UniversalSearchEvent[];
  groups: UniversalSearchGroup[];
  talents: UniversalSearchTalent[];
  meta: {
    query?: string;
    totals: { users: number; events: number; groups: number; talents: number };
  };
}

const EMPTY: UniversalSearchResults = {
  users: [],
  events: [],
  groups: [],
  talents: [],
  meta: { totals: { users: 0, events: 0, groups: 0, talents: 0 } },
};

// ── Hook ─────────────────────────────────────────────────────────────────────

interface UseUniversalSearchOptions {
  minLength?: number;
  debounceDelay?: number;
  limit?: number;
}

export const useUniversalSearch = ({
  minLength = 2,
  debounceDelay = 350,
  limit = 5,
}: UseUniversalSearchOptions = {}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<UniversalSearchResults>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const debouncedQuery = useDebounce(query, debounceDelay);

  const search = useCallback(
    async (q: string) => {
      if (q.length < minLength) {
        setResults(EMPTY);
        setHasSearched(false);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const [searchResponse, talentResponse] = await Promise.all([
          apiClient.get('/search', { q, limit: String(limit) }),
          apiClient
            .get('/talent', { search: q, limit: String(limit) })
            .catch(() => ({ data: { profiles: [] } })),
        ]);
        const searchData = searchResponse.data as Omit<UniversalSearchResults, 'talents'>;
        const talentProfiles: UniversalSearchTalent[] = talentResponse.data?.profiles ?? [];
        setResults({
          ...searchData,
          talents: talentProfiles,
          meta: {
            ...searchData.meta,
            totals: {
              ...searchData.meta.totals,
              talents: talentProfiles.length,
            },
          },
        });
        setHasSearched(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Search failed');
        setResults(EMPTY);
      } finally {
        setLoading(false);
      }
    },
    [minLength, limit]
  );

  useEffect(() => {
    search(debouncedQuery);
  }, [debouncedQuery, search]);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults(EMPTY);
    setHasSearched(false);
    setError(null);
  }, []);

  const totalCount =
    results.meta.totals.users +
    results.meta.totals.events +
    results.meta.totals.groups +
    results.meta.totals.talents;

  return {
    query,
    setQuery,
    results,
    loading,
    error,
    hasSearched,
    clearSearch,
    totalCount,
  };
};
