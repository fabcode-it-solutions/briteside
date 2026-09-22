'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';

export interface DiscussionReport {
  id: string;
  reason: string;
  description: string | null;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
  reporter: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    image: string | null;
  };
  discussion: {
    id: string;
    title: string;
    groupId: string;
    userId: string;
    createdAt: string;
  };
}

/** @deprecated use DiscussionReport */
export type ReportedDiscussion = DiscussionReport;

interface UseReportedDiscussionsReturn {
  reports: DiscussionReport[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  deleteDiscussion: (discussionId: string) => Promise<void>;
  resolveReport: (reportId: string, reason: string) => Promise<void>;
  loadMore: () => void;
}

export function useReportedDiscussions(
  groupId: string | undefined,
  status: string = 'pending'
): UseReportedDiscussionsReturn {
  const [reports, setReports] = useState<DiscussionReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const limit = 20;

  const fetchReports = useCallback(
    async (pageNum: number, replace = false) => {
      if (!groupId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await apiClient.get(`/groups/${groupId}/reported-discussions`, {
          status,
          page: String(pageNum),
          limit: String(limit),
        });
        const data: DiscussionReport[] = res?.data?.reports || [];
        const total: number = res?.data?.total ?? data.length;
        setReports(prev => (replace ? data : [...prev, ...data]));
        setHasMore(pageNum * limit < total);
      } catch (err) {
        console.error('Failed to load reported discussions', err);
        setError('Failed to load reported discussions');
      } finally {
        setLoading(false);
      }
    },
    [groupId, status]
  );

  useEffect(() => {
    setPage(1);
    fetchReports(1, true);
  }, [fetchReports]);

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchReports(next, false);
  };

  const deleteDiscussion = async (discussionId: string) => {
    await apiClient.delete(`/groups/${groupId}/reported-discussions/${discussionId}`);
    setReports(prev => prev.filter(r => r.discussion.id !== discussionId));
  };

  const resolveReport = async (reportId: string, reason: string) => {
    await apiClient.post(`/groups/${groupId}/reported-discussions/${reportId}/resolve`, {
      reason,
    });
    setReports(prev => prev.filter(r => r.id !== reportId));
  };

  return { reports, loading, error, hasMore, deleteDiscussion, resolveReport, loadMore };
}
