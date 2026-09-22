import { useEffect, useRef, useState } from 'react';
import { useCallStore, restoreBackendCall } from '@/stores/callStore';
import { apiClient } from '@/lib/api-client';

export function useRestoreBackendCall(callId: string) {
  const backendCall = useCallStore(s => s.backendCall);
  const setBackendCall = useCallStore(s => s.setBackendCall);
  const setIsAudioOnly = useCallStore(s => s.setIsAudioOnly);
  const hasFetched = useRef(false);
  const [isRestoring, setIsRestoring] = useState(true);
  const [restoreFailed, setRestoreFailed] = useState(false);

  useEffect(() => {
    if (!callId) {
      setIsRestoring(false);
      return;
    }

    // ✅ Store already has the right call — just stop restoring
    if (backendCall && backendCall.id === callId) {
      setIsRestoring(false);
      return;
    }

    // sessionStorage has it — sync to store and done
    const persisted = restoreBackendCall();
    if (persisted && persisted.id === callId) {
      setBackendCall(persisted);
      if (persisted.custom?.isAudioOnly) setIsAudioOnly(true);
      setIsRestoring(false);
      return;
    }

    // Need to fetch from API
    if (hasFetched.current) return;
    hasFetched.current = true;

    apiClient
      .get(`/stream/getCallByID/${callId}`)
      .then(({ data }) => {
        const call = data?.data?.call;
        if (call) {
          setBackendCall(call);
          if (call?.custom?.isAudioOnly) setIsAudioOnly(true);
        } else {
          setRestoreFailed(true);
        }
      })
      .catch(() => setRestoreFailed(true))
      .finally(() => setIsRestoring(false));
  }, [callId, backendCall]); // ✅ backendCall added — effect re-runs when store populates

  return { isRestoring, restoreFailed };
}
