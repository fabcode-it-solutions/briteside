'use client';

import { useEffect } from 'react';
import { StreamVideoClient } from '@stream-io/video-react-sdk';
import { useToast } from '@/contexts/ToastContext';

export function useStreamVideoEvents(client?: StreamVideoClient) {
  const toast = useToast();

  useEffect(() => {
    if (!client) return;

    // ---- CONNECTION ERRORS ----
    const unsubConnError = client.on('connection.error', () => {
      toast.error('Connection Error', 'Failed to connect to Stream');
    });

    // ---- CALL ACCEPTED ----
    const unsubAccepted = client.on('call.accepted', event => {
      const isCallCreatedByMe = event.call.created_by.id === client.state.connectedUser?.id;
      const acceptedByUserName = event.user.name || event.user.id;

      if (isCallCreatedByMe) {
        toast.success('Call Accepted', `${acceptedByUserName} accepted your call`);
      }
    });

    // ---- CALL REJECTED ----
    const unsubRejected = client.on('call.rejected', event => {
      const isCallCreatedByMe = event.call.created_by.id === client.state.connectedUser?.id;
      const rejectedByUserName = event.user.name || event.user.id;
      const isBusy = isCallCreatedByMe && event.reason === 'busy';

      if (isBusy) {
        toast.warning('User Busy', `${rejectedByUserName} is currently in another call`);
      } else if (isCallCreatedByMe && event.reason === 'decline') {
        toast.warning('Call Declined', `${rejectedByUserName} declined your call`);
      } else if (isCallCreatedByMe && event.reason === 'timeout') {
        toast.info('Call Timeout', `${rejectedByUserName} didn't answer in time`);
      } else if (event.reason === 'cancel') {
        toast.info('Call Cancelled', 'Call was cancelled');
      }
    });

    // ---- CALL MISSED ----
    const unsubMissed = client.on('call.missed', event => {
      const callerName = event.user.name || event.user.id;
      toast.info('Missed Call', `You missed a call from ${callerName}`);
    });

    // ---- PARTICIPANT LEFT CALL ----
    const unsubParticipantLeft = client.on('call.session_participant_left', event => {
      const participantName = event.participant.user.name || event.participant.user.id;
      const isCurrentUser = event.participant.user.id === client.state.connectedUser?.id;

      if (!isCurrentUser) {
        toast.info('User Left', `${participantName} left the call`);
      }
    });

    return () => {
      unsubConnError();
      unsubAccepted();
      unsubRejected();
      unsubMissed();
      unsubParticipantLeft();
    };
  }, [client, toast]);
}
