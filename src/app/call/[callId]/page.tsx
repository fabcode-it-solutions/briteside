'use client';

import AudioCallWaiting from '@/components/call/AudioCallAwaiting';
import CallRoom from '@/components/call/CallRoom';
import CallSetup from '@/components/call/CallSetup';
import { CallStateSync } from '@/components/call/CallStateSync';
import { CallStatusTracker } from '@/components/call/CallStatusTracker';
import LoadingSpinner from '@/components/social/LoadingSpinner';
import { useRestoreBackendCall } from '@/hooks/useRestoreBackendCall';
import { useCallStore, clearCallSession } from '@/stores/callStore';
import { useUserStore } from '@/stores/userStore';
import {
  StreamCall,
  useCall,
  useCallStateHooks,
  useStreamVideoClient,
  CallingState,
} from '@stream-io/video-react-sdk';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

// ─── SSR-safe sessionStorage helpers ─────────────────────────────────────────
const getSessionItem = (key: string): string | null => {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem(key);
};
const setSessionItem = (key: string, value: string) => {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(key, value);
};
const removeSessionItem = (key: string) => {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(key);
};

// ─── Call Content ─────────────────────────────────────────────────────────────
function CallContent({ onIntentionalLeave }: { onIntentionalLeave: () => void }) {
  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const isAudioOnly = useCallStore(state => state.isAudioOnly);
  const backendCall = useCallStore(state => state.backendCall);
  const call = useCall();
  const { useCallCallingState } = useCallStateHooks();
  const callingState = useCallCallingState();
  const router = useRouter();

  const resolvedAudioOnly = isAudioOnly || !!backendCall?.custom?.isAudioOnly;
  const hasJoined = useRef(false);
  const rejoinAttempted = useRef(false);

  // ─── Rejoin after refresh ─────────────────────────────────────────────────
  useEffect(() => {
    if (!call || rejoinAttempted.current || hasJoined.current) return;
    if (resolvedAudioOnly) return;

    const persistedCallId = getSessionItem('active_call_id');
    const wasInThisCall = persistedCallId === call.id;

    // Only auto-rejoin on actual page refresh, not fresh call navigation
    const isRefresh = getSessionItem('is_refreshing') === 'true';
    if (!wasInThisCall || !isRefresh) return;

    if (callingState === CallingState.JOINED) {
      rejoinAttempted.current = true;
      setIsSetupComplete(true);
      return;
    }

    if (callingState !== CallingState.IDLE && callingState !== CallingState.RINGING) return;

    rejoinAttempted.current = true;
    hasJoined.current = true;

    call
      .join()
      .then(() => setIsSetupComplete(true))
      .catch(err => {
        console.error('Rejoin failed:', err);
        hasJoined.current = false;
        rejoinAttempted.current = false;
        clearCallSession();
        router.back();
      });
  }, [call, callingState, resolvedAudioOnly]);

  // ─── Audio-only auto-join ─────────────────────────────────────────────────
  useEffect(() => {
    if (!resolvedAudioOnly || !call) return;
    if (rejoinAttempted.current) return;

    if (callingState === CallingState.JOINED) {
      setIsSetupComplete(true);
      return;
    }

    if (hasJoined.current) return;

    if (callingState === CallingState.IDLE || callingState === CallingState.RINGING) {
      hasJoined.current = true;
      call.join().catch(console.error);
    }
  }, [resolvedAudioOnly, call, callingState]);

  const handleLeave = async () => {
    onIntentionalLeave();
    try {
      await call?.leave({ reject: true, reason: 'cancelled' });
    } catch (e) {
      console.error(e);
    } finally {
      router.back();
    }
  };

  if (!backendCall) return null;

  if (resolvedAudioOnly) {
    if (!isSetupComplete) {
      return (
        <AudioCallWaiting
          recipientName={backendCall?.custom?.recipientName as string}
          recipientImage={backendCall?.custom?.recipientImage as string}
          onCancel={handleLeave}
        />
      );
    }
  }

  if (!isSetupComplete) {
    return <CallSetup onSetupComplete={() => setIsSetupComplete(true)} />;
  }

  return (
    <div className="relative">
      <CallRoom />
    </div>
  );
}

// ─── Call Page ────────────────────────────────────────────────────────────────
function CallPage() {
  const { callId } = useParams();
  const { loading } = useUserStore();
  const videoClient = useStreamVideoClient();
  const storeCall = useCallStore(s => s.call);
  const setCall = useCallStore(s => s.setCall);
  const backendCall = useCallStore(s => s.backendCall);
  const setIsAudioOnly = useCallStore(s => s.setIsAudioOnly);
  const { isRestoring, restoreFailed } = useRestoreBackendCall(callId as string);

  const wasInThisCall = getSessionItem('active_call_id') === callId;
  const callType = getSessionItem('active_call_type') ?? 'default';

  // ─── Track page refresh vs fresh navigation ───────────────────────────────
  useEffect(() => {
    const handleBeforeUnload = () => {
      setSessionItem('is_refreshing', 'true');
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      // Clear refresh flag on normal navigation away
      removeSessionItem('is_refreshing');
    };
  }, []);

  // ─── Reconstruct Stream call object ──────────────────────────────────────
  useEffect(() => {
    if (!videoClient || !callId) return;
    if (storeCall && storeCall.id === callId) return;

    const reconstructed = videoClient.call(callType, callId as string);
    setCall(reconstructed);
  }, [videoClient, callId, callType, storeCall]);

  const call = storeCall && storeCall.id === callId ? storeCall : null;

  useEffect(() => {
    if (backendCall?.custom?.isAudioOnly) setIsAudioOnly(true);
  }, [backendCall, setIsAudioOnly]);

  useEffect(() => {
    if (!call) return;
    setSessionItem('active_call_id', call.id);
    setSessionItem('active_call_type', call.type);
  }, [call?.id]);

  const handleIntentionalLeave = () => {
    clearCallSession();
    removeSessionItem('is_refreshing');
  };

  // 1. Wait for user store
  if (loading) return <LoadingSpinner />;

  // 2. Wait for backendCall restore
  if (isRestoring) return <LoadingSpinner />;

  // 3. Not found
  if (restoreFailed && !backendCall && !wasInThisCall) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-2xl font-semibold">Call not found</p>
      </div>
    );
  }

  // 4. Still waiting for Stream client
  if (!call || !backendCall) return <LoadingSpinner />;

  return (
    <StreamCall call={call}>
      <CallContent onIntentionalLeave={handleIntentionalLeave} />
      <CallStateSync />
      {backendCall?.custom?.isEventCall === true && (
        <CallStatusTracker
          callId={backendCall.id}
          eventChatRoomId={backendCall.custom?.eventChatRoomId as string}
          messageId={backendCall.custom?.messageId as string}
        />
      )}
    </StreamCall>
  );
}

export default CallPage;
