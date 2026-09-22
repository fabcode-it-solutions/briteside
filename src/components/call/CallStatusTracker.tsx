'use client';

import { useEffect, useRef } from 'react';
import { useCallStateHooks, CallingState } from '@stream-io/video-react-sdk';
import { apiClient } from '@/lib/api-client';

interface CallStatusTrackerProps {
  callId: string;
  eventChatRoomId?: string;
  messageId?: string;
}

/**
 * Component to track call lifecycle and update status in the backend/chat
 * Uses Stream Video SDK hooks to monitor call state changes
 */
export const CallStatusTracker: React.FC<CallStatusTrackerProps> = ({
  callId,
  eventChatRoomId,
  messageId,
}) => {
  const { useCallCallingState, useCallEndedAt } = useCallStateHooks();
  const callingState = useCallCallingState();
  const callEndedAt = useCallEndedAt();
  const hasUpdatedRef = useRef(false);

  useEffect(() => {
    // When call ends, update the status
    if (
      !hasUpdatedRef.current &&
      (callingState === CallingState.LEFT || callEndedAt) &&
      eventChatRoomId &&
      messageId
    ) {
      hasUpdatedRef.current = true;

      // Update call status in backend
      apiClient
        .put(`/stream/calls/${callId}/status`, {
          status: 'ended',
          endedAt: callEndedAt || new Date().toISOString(),
        })
        .then(() => {})
        .catch(err => {
          console.error('❌ Failed to update call status:', err);
        });

      // Emit socket event to update chat message (if backend supports it)
      // The backend should emit: io.to(chatRoomId).emit('chat:call_status_update', {...})
    }
  }, [callingState, callEndedAt, callId, eventChatRoomId, messageId]);

  // This component doesn't render anything
  return null;
};
