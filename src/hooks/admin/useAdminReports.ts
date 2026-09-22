'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AdminApi } from '@/services/admin-api';
import { normalizePagination } from '@/utils/admin-pagination';
import type {
  Report,
  ReportDetail,
  ReportStatistics,
  AdminReportParams,
  UpdateReportStatusBody,
  ResolveReportBody,
  BulkStatusBody,
} from '@/types/admin';

interface UseAdminReportsReturn {
  reports: Report[];
  hasMore: boolean;
  statistics: ReportStatistics | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  fetchReports: (params?: AdminReportParams) => Promise<void>;
  loadMore: () => void;
  bulkUpdateStatus: (data: BulkStatusBody) => Promise<boolean>;
}

export function useAdminReports(initialParams: AdminReportParams = {}): UseAdminReportsReturn {
  const [reports, setReports] = useState<Report[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [statistics, setStatistics] = useState<ReportStatistics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [params, setParams] = useState<AdminReportParams>(initialParams);
  const currentPage = useRef(1);

  const fetchReports = useCallback(
    async (newParams?: AdminReportParams) => {
      try {
        setLoading(true);
        setError(null);
        const queryParams = newParams ?? params;
        if (newParams) setParams(newParams);
        const page = queryParams.page ?? 1;
        const [reportsRes, statsRes] = await Promise.all([
          AdminApi.getReports(queryParams),
          AdminApi.getReportStatistics(),
        ]);
        // API returns { results, page, limit } or { data: { reports, pagination } }
        const reportsData = reportsRes.data ?? reportsRes;
        const reportsList = reportsData.results ?? reportsData.reports ?? [];
        const pag = normalizePagination(reportsData.pagination);
        currentPage.current = page;
        if (page === 1) {
          setReports(reportsList);
        } else {
          setReports(prev => [...prev, ...reportsList]);
        }
        setHasMore(pag ? pag.page < pag.totalPages : false);
        setStatistics(statsRes.data ?? statsRes);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load reports';
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [params]
  );

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      const nextPage = currentPage.current + 1;
      fetchReports({ ...params, page: nextPage });
    }
  }, [loading, hasMore, params, fetchReports]);

  const refetch = useCallback(() => {
    currentPage.current = 1;
    fetchReports({ ...params, page: 1 });
  }, [params, fetchReports]);

  useEffect(() => {
    fetchReports();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const bulkUpdateStatus = useCallback(
    async (data: BulkStatusBody): Promise<boolean> => {
      try {
        await AdminApi.bulkUpdateReportStatus(data);
        await refetch();
        return true;
      } catch {
        return false;
      }
    },
    [refetch]
  );

  return {
    reports,
    hasMore,
    statistics,
    loading,
    error,
    refetch,
    fetchReports,
    loadMore,
    bulkUpdateStatus,
  };
}

interface UseAdminReportDetailReturn {
  report: ReportDetail | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  updateStatus: (data: UpdateReportStatusBody) => Promise<boolean>;
  resolve: (data: ResolveReportBody) => Promise<boolean>;
}

export function useAdminReportDetail(reportId: string): UseAdminReportDetailReturn {
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await AdminApi.getReport(reportId);
      setReport(response.data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load report';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [reportId]);

  useEffect(() => {
    if (reportId) fetchReport();
  }, [reportId, fetchReport]);

  const updateStatus = useCallback(
    async (data: UpdateReportStatusBody): Promise<boolean> => {
      try {
        await AdminApi.updateReportStatus(reportId, data);
        await fetchReport();
        return true;
      } catch {
        return false;
      }
    },
    [reportId, fetchReport]
  );

  const resolve = useCallback(
    async (data: ResolveReportBody): Promise<boolean> => {
      try {
        await AdminApi.resolveReport(reportId, data);
        await fetchReport();
        return true;
      } catch {
        return false;
      }
    },
    [reportId, fetchReport]
  );

  return { report, loading, error, refetch: fetchReport, updateStatus, resolve };
}
