import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api-client';
import { Category } from '@/types/group';

// Separate caches for each category type
let categoriesCache: Category[] | null = null;
let groupCategoriesCache: Category[] | null = null;
let categoriesPromise: Promise<Category[]> | null = null;
let groupCategoriesPromise: Promise<Category[]> | null = null;

const fetchCategoriesFromAPI = async (): Promise<Category[]> => {
  if (categoriesCache) return categoriesCache;
  if (categoriesPromise) return categoriesPromise;

  categoriesPromise = apiClient
    .get('/categories')
    .then(response => {
      categoriesCache = response.data.categories || [];
      categoriesPromise = null;
      return categoriesCache!;
    })
    .catch(error => {
      categoriesPromise = null;
      throw error;
    });

  return categoriesPromise;
};

const fetchGroupCategoriesFromAPI = async (): Promise<Category[]> => {
  if (groupCategoriesCache) return groupCategoriesCache;
  if (groupCategoriesPromise) return groupCategoriesPromise;

  groupCategoriesPromise = apiClient
    .get('/groups/categories')
    .then(response => {
      groupCategoriesCache = response.data.categories || [];
      groupCategoriesPromise = null;
      return groupCategoriesCache!;
    })
    .catch(error => {
      groupCategoriesPromise = null;
      throw error;
    });

  return groupCategoriesPromise;
};

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>(categoriesCache || []);
  const [loading, setLoading] = useState(!categoriesCache);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (categoriesCache) {
      setCategories(categoriesCache);
      setLoading(false);
      return;
    }

    const fetchCategories = async () => {
      try {
        setError(null);
        const data = await fetchCategoriesFromAPI();
        setCategories(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load categories');
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const refetch = async () => {
    try {
      setLoading(true);
      setError(null);
      categoriesCache = null;
      const data = await fetchCategoriesFromAPI();
      setCategories(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  return { categories, loading, error, refetch };
};

export const useGroupCategories = () => {
  const [groupCategories, setGroupCategories] = useState<Category[]>(groupCategoriesCache || []);
  const [loading, setLoading] = useState(!groupCategoriesCache);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (groupCategoriesCache) {
      setGroupCategories(groupCategoriesCache);
      setLoading(false);
      return;
    }

    const fetchCategories = async () => {
      try {
        setError(null);
        const data = await fetchGroupCategoriesFromAPI();
        setGroupCategories(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load group categories');
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const refetch = async () => {
    try {
      setLoading(true);
      setError(null);
      groupCategoriesCache = null;
      const data = await fetchGroupCategoriesFromAPI();
      setGroupCategories(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load group categories');
    } finally {
      setLoading(false);
    }
  };

  return { groupCategories, loading, error, refetch };
};
