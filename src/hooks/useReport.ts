import { useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import type { ReportType, ReportReason } from '@/types/reports';

export type CreateReportData = {
  type: ReportType;
  targetUserId?: string;
  postId?: string;
  groupId?: string;
  eventId?: string;
  conversationId?: string;
  reason: ReportReason | string;
  description?: string;
  metadata?: Record<string, unknown>;
  discussionId?: string;
};

export const useReport = () => {
  const submitReport = useCallback(async (data: CreateReportData) => {
    const response = await apiClient.post('/reports', data);
    return response;
  }, []);

  return {
    submitReport,
  };
};
