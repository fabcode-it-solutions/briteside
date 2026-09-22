import type { Pagination } from '@/types/admin';

interface RawPaginationData {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  pages?: number;
  hasMore?: boolean;
}

export function normalizePagination(raw: unknown): Pagination | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as RawPaginationData;

  const page = data.page ?? 1;
  const limit = data.limit ?? 10;
  const total = data.total ?? 0;
  const totalPages =
    data.totalPages ?? data.pages ?? (total > 0 && limit > 0 ? Math.ceil(total / limit) : 1);

  return { page, limit, total, totalPages, hasMore: data.hasMore };
}
