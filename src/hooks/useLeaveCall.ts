// components/video/CallRoom/useLeaveCall.ts
import { useRouter } from 'next/navigation';
import { useUserStore } from '@/stores/userStore';
import { useCall, useCallStateHooks } from '@stream-io/video-react-sdk';
import { useBackendCall } from '@/stores/callStore';
import { apiClient } from '@/lib/api-client';

export default function useLeaveCall() {
  const router = useRouter();
  const user = useUserStore(state => state.user);
  const backendCall = useBackendCall();

  const call = useCall();
  const { useCallCreatedBy } = useCallStateHooks();
  const callAdmin = useCallCreatedBy();

  const leaveCall = async () => {
    // Check if user is the call creator
    const isCreator = user && callAdmin && user.id === callAdmin.id;

    // Determine if this is an event call or social call
    const isEventCall = backendCall?.custom?.isEventCall === true;
    const eventChatRoomId = backendCall?.custom?.eventChatRoomId as string;
    const eventId = backendCall?.custom?.eventId as string;

    // If creator is ending the call, update the message
    if (isCreator && backendCall?.custom?.messageId) {
      try {
        const messageId = backendCall.custom.messageId as string;

        // Use different endpoints for event calls vs social calls
        if (isEventCall && eventChatRoomId) {
          // Event call - update via event chat endpoint
          await apiClient.patch(`/chat-rooms/messages/${messageId}`, {
            content: '📹 Event call ended',
            metadata: {
              callId: backendCall.id,
              callRoute: `/call/${backendCall.cid}`,
              streamCallId: backendCall.cid,
              callStatus: 'ended',
              endedBy: user.id,
              endedAt: new Date().toISOString(),
              isEventCall: true,
            },
          });
        } else {
          // Social call - update via social chat endpoint
          await apiClient.patch(`/socialChat/conversations/messages/${messageId}`, {
            content: '🎥 Call ended',
            metadata: {
              callId: backendCall.id,
              callRoute: `/call/${backendCall.cid}`,
              streamCallId: backendCall.cid,
              callStatus: 'ended',
              endedBy: user.id,
              endedAt: new Date().toISOString(),
            },
          });
        }
      } catch (error) {
        console.error('Failed to update call message:', error);
        // Continue with leaving even if update fails
      }
    }

    // End the call if creator (do this before navigation)
    if (isCreator && call) {
      await call.endCall();
    }

    // Navigate to appropriate location based on call type
    if (isEventCall && eventId) {
      router.push(`/events/${eventId}`);
    } else {
      router.push('/messages');
    }
  };

  return { leaveCall };
}
