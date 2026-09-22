/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback, useState } from 'react';
import { apiClient } from '@/lib/api-client';

export interface LivestreamUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  image?: string;
}

export interface Livestream {
  id: string;
  userId: string;
  title: string;
  description?: string;
  streamCallId: string;
  streamCallCid: string;
  status: 'idle' | 'live' | 'ended';
  allowComments: boolean;
  viewerCount: number;
  peakViewerCount: number;
  totalReactions: number;
  startedAt?: string;
  endedAt?: string;
  createdAt: string;
  user: LivestreamUser;
}

export interface LivestreamComment {
  id: string;
  livestreamId: string;
  userId: string;
  text: string;
  createdAt: string;
  user: LivestreamUser;
}

export interface ReactionSummary {
  emoji: string;
  total: number;
}

export interface StartStreamResult {
  stream: Livestream;
  callId: string;
  callType: string;
}

/* ---------------- LOGGER ---------------- */

const log = (...args: any[]) => {
  console.log('[Livestream]', ...args);
};

const logError = (...args: any[]) => {
  console.error('[Livestream][ERROR]', ...args);
};

/* ---------------- HOOK ---------------- */

export const useLivestream = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const d = (res: any) => res?.data;

  /* ---------------- generateToken ---------------- */

  const generateToken = useCallback(async (): Promise<{ token: string }> => {
    setLoading(true);
    setError(null);
    log('generateToken: started');

    try {
      const res: any = await apiClient.get('/livestream/token');
      log('generateToken: response', res);

      const token: string = res?.data?.token ?? res?.token ?? res?.data?.data?.token;

      if (!token) {
        logError('generateToken: token missing', res);
        throw new Error(`generateToken: no token. Got: ${JSON.stringify(res)}`);
      }

      log('generateToken: success');
      return { token };
    } catch (err: unknown) {
      logError('generateToken: error', err);
      const msg = (err as { message?: string })?.message ?? 'Failed to generate token';
      setError(msg);
      throw err;
    } finally {
      log('generateToken: finished');
      setLoading(false);
    }
  }, []);

  /* ---------------- startLivestream ---------------- */

  const startLivestream = useCallback(
    async (payload: {
      title: string;
      description?: string;
      allowComments?: boolean;
    }): Promise<StartStreamResult> => {
      setLoading(true);
      setError(null);
      log('startLivestream: payload', payload);

      try {
        const res: any = await apiClient.post('/livestream/start', payload);
        log('startLivestream: response', res);

        const payload_data = res?.data ?? res;
        const { stream, callId, callType } = payload_data;

        if (!stream || !callId || !callType) {
          logError('startLivestream: missing fields', payload_data);
          throw new Error(`startLivestream: missing fields. Got: ${JSON.stringify(res)}`);
        }

        log('startLivestream: success', {
          streamId: stream.id,
          callId,
          callType,
        });

        return { stream, callId, callType };
      } catch (err: unknown) {
        logError('startLivestream: error', err);
        const msg = (err as { message?: string })?.message ?? 'Failed to start stream';
        setError(msg);
        throw err;
      } finally {
        log('startLivestream: finished');
        setLoading(false);
      }
    },
    []
  );

  /* ---------------- endLivestream ---------------- */

  const endLivestream = useCallback(async (livestreamId: string) => {
    setLoading(true);
    setError(null);
    log('endLivestream: id', livestreamId);

    try {
      const res = await apiClient.post(`/livestream/${livestreamId}/end`, {});
      log('endLivestream: response', res);

      return (d(res) as { stream: Livestream }).stream;
    } catch (err) {
      logError('endLivestream: error', err);
      const msg = (err as { message?: string })?.message ?? 'Failed to end stream';
      setError(msg);
      throw err;
    } finally {
      log('endLivestream: finished');
      setLoading(false);
    }
  }, []);

  /* ---------------- getLivestream ---------------- */

  const getLivestream = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    log('getLivestream: id', id);

    try {
      const res = await apiClient.get(`/livestream/${id}`);
      log('getLivestream: response', res);

      return (d(res) as { stream: Livestream }).stream;
    } catch (err) {
      logError('getLivestream: error', err);
      const msg = (err as { message?: string })?.message ?? 'Failed to fetch stream';
      setError(msg);
      throw err;
    } finally {
      log('getLivestream: finished');
      setLoading(false);
    }
  }, []);

  /* ---------------- getActiveLivestreams ---------------- */

  const getActiveLivestreams = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    log('getActiveLivestreams: params', params);

    try {
      const res = await apiClient.get('/livestream/active', {
        page: String((params as any).page ?? 1),
        limit: String((params as any).limit ?? 20),
      });

      log('getActiveLivestreams: response', res);

      return (d(res) as { streams: Livestream[] }).streams ?? [];
    } catch (err) {
      logError('getActiveLivestreams: error', err);
      const msg = (err as { message?: string })?.message ?? 'Failed to fetch active streams';
      setError(msg);
      throw err;
    } finally {
      log('getActiveLivestreams: finished');
      setLoading(false);
    }
  }, []);

  /* ---------------- getFollowingLivestreams ---------------- */

  const getFollowingLivestreams = useCallback(async () => {
    setLoading(true);
    setError(null);
    log('getFollowingLivestreams: started');

    try {
      const res = await apiClient.get('/livestream/following');
      log('getFollowingLivestreams: response', res);

      return (d(res) as { streams: Livestream[] }).streams ?? [];
    } catch (err) {
      logError('getFollowingLivestreams: error', err);
      const msg = (err as { message?: string })?.message ?? 'Failed to fetch following streams';
      setError(msg);
      throw err;
    } finally {
      log('getFollowingLivestreams: finished');
      setLoading(false);
    }
  }, []);

  /* ---------------- join / leave ---------------- */

  const joinLivestream = useCallback(async (id: string) => {
    log('joinLivestream: id', id);
    try {
      const res = await apiClient.post(`/livestream/${id}/join`, {});
      log('joinLivestream: response', res);
    } catch (err) {
      logError('joinLivestream: error', err);
      throw err;
    }
  }, []);

  const leaveLivestream = useCallback(async (id: string) => {
    log('leaveLivestream: id', id);
    try {
      const res = await apiClient.post(`/livestream/${id}/leave`, {});
      log('leaveLivestream: response', res);
    } catch (err) {
      logError('leaveLivestream: error', err);
      throw err;
    }
  }, []);

  /* ---------------- reactions ---------------- */

  const addReaction = useCallback(async (id: string, emoji: string) => {
    log('addReaction:', { id, emoji });
    try {
      const res = await apiClient.post(`/livestream/${id}/react`, { emoji });
      log('addReaction: response', res);
    } catch (err) {
      logError('addReaction: error', err);
      throw err;
    }
  }, []);

  const getReactionSummary = useCallback(async (id: string) => {
    log('getReactionSummary: id', id);
    try {
      const res = await apiClient.get(`/livestream/${id}/reactions`);
      log('getReactionSummary: response', res);
      return (d(res) as { reactions: ReactionSummary[] }).reactions ?? [];
    } catch (err) {
      logError('getReactionSummary: error', err);
      throw err;
    }
  }, []);

  /* ---------------- comments ---------------- */

  const addComment = useCallback(async (id: string, text: string) => {
    log('addComment:', { id, text });
    try {
      const res = await apiClient.post(`/livestream/${id}/comments`, { text });
      log('addComment: response', res);
      return (d(res) as { comment: LivestreamComment }).comment;
    } catch (err) {
      logError('addComment: error', err);
      throw err;
    }
  }, []);

  const getComments = useCallback(async (id: string, page = 1) => {
    log('getComments:', { id, page });
    try {
      const res = await apiClient.get(`/livestream/${id}/comments`, {
        page: String(page),
        limit: '50',
      });
      log('getComments: response', res);
      return (d(res) as { comments: LivestreamComment[] }).comments ?? [];
    } catch (err) {
      logError('getComments: error', err);
      throw err;
    }
  }, []);

  const deleteComment = useCallback(async (commentId: string) => {
    log('deleteComment:', commentId);
    try {
      const res = await apiClient.delete(`/livestream/comments/${commentId}`);
      log('deleteComment: response', res);
    } catch (err) {
      logError('deleteComment: error', err);
      throw err;
    }
  }, []);

  return {
    loading,
    error,
    generateToken,
    startLivestream,
    endLivestream,
    getLivestream,
    getActiveLivestreams,
    getFollowingLivestreams,
    joinLivestream,
    leaveLivestream,
    addReaction,
    getReactionSummary,
    addComment,
    getComments,
    deleteComment,
  };
};
