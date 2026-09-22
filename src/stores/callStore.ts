import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { Call, CallingState, StreamVideoParticipant } from '@stream-io/video-react-sdk';
import { Call as BackendCall } from '../types/stream';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const BACKEND_CALL_KEY = 'backendCall';

const persistBackendCall = (data: BackendCall | null) => {
  if (typeof window === 'undefined') return;
  if (data) {
    sessionStorage.setItem(BACKEND_CALL_KEY, JSON.stringify(data));
  } else {
    sessionStorage.removeItem(BACKEND_CALL_KEY);
  }
};

export const restoreBackendCall = (): BackendCall | null => {
  if (typeof window === 'undefined') return null;
  try {
    const saved = sessionStorage.getItem(BACKEND_CALL_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    sessionStorage.removeItem(BACKEND_CALL_KEY);
    return null;
  }
};

export const clearCallSession = () => {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(BACKEND_CALL_KEY);
  sessionStorage.removeItem('active_call_id');
  sessionStorage.removeItem('active_call_type');
  sessionStorage.removeItem('is_refreshing');
};

// ─── Store ────────────────────────────────────────────────────────────────────
interface CallStore {
  call: Call | null;
  backendCall?: BackendCall | null;
  callingState: CallingState;
  participants: StreamVideoParticipant[];
  localParticipant: StreamVideoParticipant | null;
  createdBy: string | null;
  createdAt: Date | null;
  startedAt: Date | null;
  endedAt: Date | null;
  setupComplete?: boolean;
  isAudioOnly?: boolean;
  isInCall: boolean;
  isCallEnded: boolean;

  setSetupComplete: (value: boolean) => void;
  setIsAudioOnly: (value: boolean) => void;
  markJoined: (joined?: boolean) => void;
  setCall: (call: Call | null) => void;
  setBackendCall: (data: BackendCall | null) => void;
  updateState: (state: Partial<CallStore>) => void;
  reset: () => void;
}

export const useCallStore = create<CallStore>()(
  devtools((set, get) => ({
    call: null,
    // Restore backendCall from sessionStorage on store init (handles page refresh)
    backendCall: restoreBackendCall(),
    callingState: CallingState.IDLE,
    participants: [],
    localParticipant: null,
    createdBy: null,
    createdAt: null,
    startedAt: null,
    endedAt: null,
    setupComplete: false,
    isAudioOnly: restoreBackendCall()?.custom?.isAudioOnly ?? false,
    isInCall: false,
    isCallEnded: false,

    setIsAudioOnly: (value: boolean) => {
      set({ isAudioOnly: value }, false, 'call/setIsAudioOnly');
    },

    setCall: call => {
      set(
        {
          call,
          callingState: CallingState.IDLE,
          isInCall: false,
          isCallEnded: false,
          setupComplete: false,
        },
        false,
        'call/setCall'
      );
    },

    setBackendCall: data => {
      // Persist to sessionStorage so it survives page refresh
      persistBackendCall(data);
      set({ backendCall: data }, false, 'call/setBackendCall');
    },

    setSetupComplete: (value: boolean) => {
      set({ setupComplete: value }, false, 'call/setSetupComplete');
    },

    markJoined: (joined = true) => {
      set(
        prev => ({
          ...prev,
          callingState: joined ? CallingState.JOINED : CallingState.IDLE,
          isInCall: joined,
          setupComplete: joined || prev.setupComplete,
        }),
        false,
        'call/markJoined'
      );
    },

    updateState: state =>
      set(
        prev => {
          const callingState = state.callingState ?? prev.callingState;
          return {
            ...prev,
            ...state,
            isInCall: callingState === CallingState.JOINED,
            isCallEnded:
              callingState === CallingState.LEFT || Boolean(state.endedAt ?? prev.endedAt),
          };
        },
        false,
        'call/updateState'
      ),

    reset: () => {
      // Clear sessionStorage on intentional reset
      clearCallSession();
      set(
        {
          call: null,
          backendCall: null,
          callingState: CallingState.IDLE,
          participants: [],
          localParticipant: null,
          createdBy: null,
          createdAt: null,
          startedAt: null,
          endedAt: null,
          isInCall: false,
          isCallEnded: false,
          isAudioOnly: false,
          setupComplete: false,
        },
        false,
        'call/reset'
      );
    },
  }))
);

export const useBackendCall = () => {
  return useCallStore(state => state.backendCall);
};
