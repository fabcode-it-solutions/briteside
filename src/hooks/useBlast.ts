import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/api-client';
import type { Blast, BlastStats, SendEmailPayload, SendSmsPayload } from '@/types/blast.types';

export function useBlast(eventId: string) {
  const [stats, setStats] = useState<BlastStats | null>(null);
  const [blasts, setBlasts] = useState<Blast[]>([]);
  const [loadingStats, setLoadingStats] = useState(false);
  const [loadingBlasts, setLoadingBlasts] = useState(false);
  const [sending, setSending] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const res = await apiClient.get(`/events/${eventId}/blasts/stats`);
      setStats(res.data.stats);
    } catch {
      // toast shown by apiClient
    } finally {
      setLoadingStats(false);
    }
  }, [eventId]);

  const fetchBlasts = useCallback(
    async (page = 1) => {
      setLoadingBlasts(true);
      try {
        const res = await apiClient.get(`/events/${eventId}/blasts`, {
          page: String(page),
          limit: '20',
        });
        setBlasts(res.data.blasts);
      } catch {
        // toast shown by apiClient
      } finally {
        setLoadingBlasts(false);
      }
    },
    [eventId]
  );

  const sendSms = useCallback(
    async (payload: SendSmsPayload) => {
      setSending(true);
      try {
        const res = await apiClient.post(`/events/${eventId}/blasts/sms`, payload);
        await Promise.all([fetchStats(), fetchBlasts()]);
        return res.data.blast as Blast;
      } finally {
        setSending(false);
      }
    },
    [eventId, fetchStats, fetchBlasts]
  );

  const sendEmail = useCallback(
    async (payload: SendEmailPayload) => {
      setSending(true);
      try {
        const res = await apiClient.post(`/events/${eventId}/blasts/email`, payload);
        await Promise.all([fetchStats(), fetchBlasts()]);
        return res.data.blast as Blast;
      } finally {
        setSending(false);
      }
    },
    [eventId, fetchStats, fetchBlasts]
  );

  return {
    stats,
    blasts,
    loadingStats,
    loadingBlasts,
    sending,
    fetchStats,
    fetchBlasts,
    sendSms,
    sendEmail,
  };
}
