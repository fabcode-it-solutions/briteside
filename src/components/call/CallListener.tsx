'use client';

import {
  useCalls,
  CallingState,
  StreamCall,
  RingingCall,
  StreamTheme,
  useStreamVideoClient,
} from '@stream-io/video-react-sdk';
import CustomRingingUI from './CustomRingingUi';
import { useUserStore } from '@/stores/userStore';

export default function CallListener() {
  const user = useUserStore(state => state.user);

  // This hook MUST ALWAYS run — never conditionally
  const client = useStreamVideoClient();

  // This hook MUST ALWAYS run — never inside conditions
  const calls = useCalls();

  // If client or user not ready → no calls yet
  if (!user || !client) return null;

  const incomingCall = calls.find(
    call => !call.isCreatedByMe && call.state.callingState === CallingState.RINGING
  );

  const outgoingCall = calls.find(
    call => call.isCreatedByMe && call.state.callingState === CallingState.RINGING
  );

  if (incomingCall) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50">
        <StreamCall call={incomingCall}>
          <CustomRingingUI />
        </StreamCall>
      </div>
    );
  }

  if (outgoingCall) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50">
        <StreamTheme>
          <StreamCall call={outgoingCall}>
            <RingingCall />
          </StreamCall>
        </StreamTheme>
      </div>
    );
  }

  return null;
}
