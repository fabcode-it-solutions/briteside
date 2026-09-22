import { useEffect } from 'react';
import { useCall, useCallStateHooks, CallingState } from '@stream-io/video-react-sdk';
import { useCallStore } from '@/stores/callStore';

export function CallStateSync() {
  const call = useCall();
  const store = useCallStore();
  const stateHooks = useCallStateHooks();

  const callingState = stateHooks.useCallCallingState();
  const participants = stateHooks.useParticipants();
  const localParticipant = stateHooks.useLocalParticipant();
  const createdBy = stateHooks.useCallCreatedBy();
  const startedAt = stateHooks.useCallStartedAt();
  const endedAt = stateHooks.useCallEndedAt();

  useEffect(() => {
    // write the SDK call instance into the app store
    store.setCall(call || null);

    // DEV debug: detect when two distinct JS objects represent the same logical call id
    try {
      if (process.env.NODE_ENV !== 'production') {
        const stored = store.call;
        if (stored && call && stored.id === call.id && stored !== call) {
          // Different instances for same id — likely a duplicate/new instance was created
          // This helps debug the "new call instance loses camera/mic state" issue
          // eslint-disable-next-line no-console
          console.debug('[CallStateSync] detected differing call instances for id', call.id, {
            stored,
            call,
          });
        }
      }
    } catch (e) {
      // ignore
    }
  }, [call]);

  useEffect(() => {
    store.updateState({
      callingState,
      participants,
      localParticipant,
      createdBy: createdBy?.id ?? null,
      startedAt: startedAt ?? null,
      endedAt: endedAt ?? null,
    });

    // REMOVE the markJoined block entirely — it was bypassing the lobby
    // setupComplete is now owned by CallContent via onSetupComplete()

    if (callingState === CallingState.LEFT || callingState === CallingState.IDLE) {
      store.setSetupComplete(false);
    }
  }, [callingState, participants, localParticipant, createdBy, startedAt, endedAt]);

  return null;
}
