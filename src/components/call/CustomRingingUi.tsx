'use client';

import { useRouter } from 'next/navigation';
import { Avatar, useCall, useCallStateHooks, CallingState } from '@stream-io/video-react-sdk';
import { useUserStore } from '@/stores/userStore';
import { LucideMic, LucideMicOff, PhoneOff, Phone } from 'lucide-react';
import { useCallStore } from '@/stores/callStore';
import CustomCancelCallButton from './EndCallButton';

export default function CustomRingingUI() {
  const router = useRouter();
  const call = useCall();

  const { useCallCallingState, useCallMembers, useMicrophoneState } = useCallStateHooks();

  const callingState = useCallCallingState();
  const callMembers = useCallMembers();
  const { microphone, isMute: micMuted } = useMicrophoneState();
  const user = useUserStore(state => state.user);
  const { markJoined, setCall, backendCall } = useCallStore();

  if (!call) return null;

  const caller = callMembers.find(m => m.user_id !== user?.id) ?? callMembers[0];
  const isAudioOnly = !!backendCall?.custom?.isAudioOnly;

  const handleDecline = async () => {
    await call.leave({ reject: true, reason: 'decline' });
  };

  const handleAccept = async () => {
    if (callingState === CallingState.JOINED) {
      router.push(`/call/${call.id}`);
      return;
    }
    try {
      await call.join();
      try {
        setCall(call);
      } catch (e) {
        /* best-effort */
      }
      markJoined(true);
      router.push(`/call/${call.id}`);
    } catch (e) {
      console.error('Failed to accept/join call', e);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-xl">
      <div className="w-[90%] max-w-sm rounded-3xl bg-white/10 backdrop-blur-2xl p-8 shadow-2xl border border-white/20  text-primary dark:text-white dark:text-white text-center space-y-6">
        {/* Avatar */}
        <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-white/20">
          <Avatar
            imageSrc={caller?.user?.image || '/default-avatar.jpg'}
            className="h-28 w-28 text-4xl"
            name={caller?.user?.name || 'Unknown'}
          />
        </div>

        {/* Caller info */}
        <div>
          <h2 className="text-2xl font-semibold">{caller?.user?.name ?? 'Unknown User'}</h2>
          <p className="text-sm text-primary dark:text-white/60 mt-1">
            Incoming {isAudioOnly ? 'audio' : 'video'} call…
          </p>
        </div>

        {/* Mic toggle */}
        <button
          onClick={() => microphone.toggle()}
          className={`px-4 py-2 rounded-xl text-sm backdrop-blur-xl border transition ${
            micMuted
              ? 'border-white/20 bg-white/10 text-primary dark:text-white/60 dark:text-white/60'
              : 'border-green-400 bg-green-500/20 text-green-300 dark:text-white'
          }`}
        >
          {micMuted ? (
            <>
              <LucideMicOff className="inline mr-2 w-4 h-4" />
              Mic Off
            </>
          ) : (
            <>
              <LucideMic className="inline mr-2 w-4 h-4" />
              Mic On
            </>
          )}
        </button>

        {/* Accept / Decline */}
        <div className="flex items-center justify-center gap-12 pt-2">
          <div className="flex flex-col items-center gap-2">
            <CustomCancelCallButton />
            <span className="text-xs text-primary dark:text-white/50 dark:text-white/50">
              Decline
            </span>
          </div>

          <div className="flex flex-col items-center gap-2">
            <button
              onClick={handleAccept}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500 hover:bg-green-600 shadow-lg transition active:scale-95"
            >
              <Phone className="w-6 h-6" />
            </button>
            <span className="text-xs text-primary dark:text-white/50">Accept</span>
          </div>
        </div>
      </div>
    </div>
  );
}
