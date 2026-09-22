import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import type {
  Call,
  InitiateCallInput,
  CallCreateInput,
  CallStatusUpdate,
  CallEvent,
  CallToken,
  ListCallsFilters,
  StreamAPIResponse,
} from '@/types/stream';

export const useStreamCall = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getData = <T>(res: { data?: T | { data?: T } }): T => {
    const d = res.data;
    if (d && typeof d === 'object' && 'data' in d) {
      return (d as { data?: T }).data as T;
    }
    return d as T;
  };

  const generateToken = useCallback(async (): Promise<CallToken> => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get('/stream/generateToken');
      const data = getData<{ token: string }>(res);

      return { token: data.token } as CallToken;
    } catch (err) {
      const msg = (err as { message?: string })?.message ?? 'Failed to generate token';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const initiateCall = useCallback(async (input: InitiateCallInput): Promise<Call> => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.post('/stream/calls/initiate', input);
      const data = getData<{ call: Call }>(res);
      return data.call;
    } catch (err) {
      const msg = (err as { message?: string })?.message ?? 'Failed to initiate call';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createCall = useCallback(async (input: CallCreateInput): Promise<Call> => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.post('/stream/calls/create', input);
      const data = getData<{ call: Call }>(res);
      return data.call;
    } catch (err) {
      const msg = (err as { message?: string })?.message ?? 'Failed to create call';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateCallStatus = useCallback(
    async (callId: string, payload: CallStatusUpdate): Promise<Call> => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiClient.put(`/stream/calls/${callId}/status`, payload);
        const data = getData<{ call: Call }>(res);
        return data.call;
      } catch (err) {
        const msg = (err as { message?: string })?.message ?? 'Failed to update call status';
        setError(msg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const logCallEvent = useCallback(async (callId: string, event: CallEvent): Promise<Call> => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.post(`/stream/calls/${callId}/events`, event);
      const data = getData<{ call: Call }>(res);
      return data.call;
    } catch (err) {
      const msg = (err as { message?: string })?.message ?? 'Failed to log call event';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getCall = useCallback(async (callId: string): Promise<Call | null> => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get(`/stream/calls/${callId}`);
      const data = getData<{ call: Call }>(res);
      return data?.call ?? null;
    } catch (err) {
      const msg = (err as { message?: string })?.message ?? 'Failed to get call';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const listCalls = useCallback(async (filters?: ListCallsFilters): Promise<Call[]> => {
    setLoading(true);
    setError(null);
    try {
      let url = '/stream/calls';
      if (filters?.created_by_user_id) {
        const params = new URLSearchParams();
        params.append('created_by_user_id', filters.created_by_user_id);
        url = `${url}?${params.toString()}`;
      }
      const res = await apiClient.get(url);
      const data = getData<Call[] | { calls: Call[] } | { data: Call[] }>(res);
      if (Array.isArray(data)) return data as Call[];
      if ((data as { calls?: Call[] })?.calls) return (data as { calls: Call[] }).calls as Call[];
      if ((data as { data?: Call[] })?.data && Array.isArray((data as { data: Call[] }).data))
        return (data as { data: Call[] }).data as Call[];
      return [] as Call[];
    } catch (err) {
      const msg = (err as { message?: string })?.message ?? 'Failed to list calls';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    generateToken,
    initiateCall,
    createCall,
    updateCallStatus,
    logCallEvent,
    getCall,
    listCalls,
  };
};
