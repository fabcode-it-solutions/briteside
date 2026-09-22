'use client';

import { useState, useEffect, useCallback } from 'react';
import { AdminApi } from '@/services/admin-api';
import { apiClient } from '@/lib/api-client';
import type { Category, CreateCategoryBody, UpdateCategoryBody } from '@/types/admin';

interface UseAdminCategoriesReturn {
  categories: Category[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
  createCategory: (data: CreateCategoryBody) => Promise<boolean>;
  updateCategory: (categoryId: string, data: UpdateCategoryBody) => Promise<boolean>;
  deleteCategory: (categoryId: string) => Promise<boolean>;
}

export function useAdminCategories(): UseAdminCategoriesReturn {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiClient.get('/categories');
      setCategories(response.data?.categories ?? []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load categories';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const createCategory = useCallback(
    async (data: CreateCategoryBody): Promise<boolean> => {
      try {
        await AdminApi.createCategory(data);
        await fetchCategories();
        return true;
      } catch {
        return false;
      }
    },
    [fetchCategories]
  );

  const updateCategory = useCallback(
    async (categoryId: string, data: UpdateCategoryBody): Promise<boolean> => {
      try {
        await AdminApi.updateCategory(categoryId, data);
        await fetchCategories();
        return true;
      } catch {
        return false;
      }
    },
    [fetchCategories]
  );

  const deleteCategory = useCallback(
    async (categoryId: string): Promise<boolean> => {
      try {
        await AdminApi.deleteCategory(categoryId);
        await fetchCategories();
        return true;
      } catch {
        return false;
      }
    },
    [fetchCategories]
  );

  return {
    categories,
    loading,
    error,
    refetch: fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  };
}
