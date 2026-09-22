import { useState, useCallback, useEffect, useMemo } from 'react';
import { useSocialApi } from './useSocialApi';
import { useDebounce } from './useDebounce';
import type { SearchUser } from '@/types/social';

interface UseSearchOptions {
  minLength?: number;
  debounceDelay?: number;
}

export const useSearch = ({ minLength = 2, debounceDelay = 300 }: UseSearchOptions = {}) => {
  const { searchUsers } = useSocialApi();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const debouncedQuery = useDebounce(query, debounceDelay);

  const search = useCallback(
    async (searchQuery: string) => {
      if (searchQuery.length < minLength) {
        setResults([]);
        setHasSearched(false);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const result = await searchUsers(searchQuery);
        console.log(result, 'result');
        setResults(result.users);
        setHasSearched(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Search failed');
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [searchUsers, minLength]
  );

  useEffect(() => {
    search(debouncedQuery);
  }, [debouncedQuery, search]);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
    setHasSearched(false);
    setError(null);
  }, []);

  const isValidQuery = useMemo(() => query.length >= minLength, [query.length, minLength]);

  return {
    query,
    setQuery,
    results,
    loading,
    error,
    hasSearched,
    clearSearch,
    isValidQuery,
  };
};

// 1. Define the type for the search function
// It must accept a query string and return a Promise resolving to an array of results T.
export type SearchFetcher<T> = (query: string) => Promise<T[]>;

interface UseSearchOptions {
  minLength?: number;
  debounceDelay?: number;
}

/**
 * A highly reusable and dynamic custom hook for handling debounced,
 * asynchronous searches of any data type.
 *
 * @template T The type of the search results (e.g., SearchUser, Product, Post).
 * @param fetchFunction The asynchronous function that performs the actual data fetching.
 * @param options Configuration options like minLength and debounceDelay.
 */
export const useDynamicSearch = <T>(
  fetchFunction: SearchFetcher<T>,
  { minLength = 2, debounceDelay = 300 }: UseSearchOptions = {}
) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<T[]>([]); // Results are now of generic type T
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // The debouncing logic remains the same
  const debouncedQuery = useDebounce(query, debounceDelay);

  // 2. The search function now depends on the injected fetchFunction
  const search = useCallback(
    async (searchQuery: string) => {
      if (searchQuery.length < minLength) {
        setResults([]);
        setHasSearched(false);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Execute the injected fetch function
        const result = await fetchFunction(searchQuery);
        setResults(result); // Assumes fetchFunction returns the array T[] directly
        setHasSearched(true);
      } catch (err) {
        // Improved error handling
        setError(err instanceof Error ? err.message : 'Search failed');
        setResults([]);
      } finally {
        setLoading(false);
      }
      // Dependency includes fetchFunction and minLength
    },
    [fetchFunction, minLength]
  );

  // useEffect triggers search whenever the debounced query changes
  useEffect(() => {
    search(debouncedQuery);
  }, [debouncedQuery, search]);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
    setHasSearched(false);
    setError(null);
  }, []);

  const isValidQuery = useMemo(() => query.length >= minLength, [query.length, minLength]);

  return {
    query,
    setQuery,
    results,
    loading,
    error,
    hasSearched,
    clearSearch,
    isValidQuery,
  };
};
