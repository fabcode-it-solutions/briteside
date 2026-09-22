'use client';

import { useCall, useCallStateHooks, CallingState } from '@stream-io/video-react-sdk';
import { useState } from 'react';
import { MicIcon, MicOff, PhoneOff } from 'lucide-react';

interface AudioCallWaitingProps {
  onCancel: () => Promise<void>;
  recipientName?: string; // 👈 add this
  recipientImage?: string; //
}

export default function AudioCallWaiting({
  onCancel,
  recipientName,
  recipientImage,
}: AudioCallWaitingProps) {
  const call = useCall();
  const { useCallCallingState } = useCallStateHooks();
  const callingState = useCallCallingState();
  const { useCallMembers, useParticipants } = useCallStateHooks();
  const callMembers = useCallMembers();
  const participants = useParticipants();
  const [isMuted, setIsMuted] = useState(false);
  console.log(callMembers, 'callmember');

  const remoteMember = callMembers.find(m => m.user_id !== call?.currentUserId);
  const remoteParticipant = participants.find(p => p.userId !== call?.currentUserId);

  const displayName =
    remoteMember?.user?.name || remoteParticipant?.name || recipientName || 'Unknown';
  console.log(displayName, 'displayName');
  const avatarUrl = remoteMember?.user?.image || remoteParticipant?.image || recipientImage || '';

  const isRinging = callingState === CallingState.RINGING || callingState === CallingState.JOINING;
  const statusLabel =
    callingState === CallingState.RINGING
      ? 'Calling…'
      : callingState === CallingState.JOINING
        ? 'Connecting…'
        : 'Audio Call';

  const handleMuteToggle = () => {
    call?.microphone.toggle();
    setIsMuted(prev => !prev);
  };

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-between py-16 px-6">
      {/* Avatar + name + status */}
      <div className="flex flex-col items-center gap-4 mt-12">
        <div className="relative flex items-center justify-center">
          {/* Pulsing rings while ringing */}
          {isRinging && (
            <>
              <span className="absolute h-36 w-36 rounded-full bg-white/10 animate-ping" />
              <span className="absolute h-32 w-32 rounded-full bg-white/10 animate-ping [animation-delay:400ms]" />
            </>
          )}

          <div className="relative z-10 h-24 w-24 rounded-full overflow-hidden border-2 border-white/20 bg-neutral-800">
            {avatarUrl ? (
              <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl font-semibold text-primary">
                {displayName[0]?.toUpperCase()}
              </div>
            )}
          </div>
        </div>

        <div className="text-center space-y-1">
          <h2 className="text-2xl font-semibold  text-primary dark:text-white dark:text-white">
            {displayName}
          </h2>
          <p className="text-sm text-primary/50 animate-pulse dark:text-white/50 ">{statusLabel}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-end justify-center gap-16 w-full pb-4">
        {/* Mute toggle */}
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={handleMuteToggle}
            className="h-16 w-16 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition active:scale-95"
          >
            {isMuted ? (
              <MicOff className="h-6 w-6  text-primary dark:text-white dark:text-white" />
            ) : (
              <MicIcon className="h-6 w-6  text-primary dark:text-white dark:text-white" />
            )}
          </button>
          <span className="text-xs text-primary/40 dark:text-white/40 dark:text-white/40">
            {isMuted ? 'Unmute' : 'Mute'}
          </span>
        </div>

        {/* End call */}
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={onCancel}
            className="h-16 w-16 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center transition active:scale-95 shadow-lg"
          >
            <PhoneOff className="h-6 w-6  text-primary dark:text-white dark:text-white" />
          </button>
          <span className="text-xs text-primary/40 dark:text-white/40">End</span>
        </div>
      </div>
    </div>
  );
}
