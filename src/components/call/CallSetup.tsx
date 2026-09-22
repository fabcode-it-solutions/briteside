'use client';

import {
  DeviceSettings,
  useCall,
  useCallStateHooks,
  CallingState,
  VideoPreview,
} from '@stream-io/video-react-sdk';
import { useEffect, useState, useCallback, useRef } from 'react';
import { useCallStore } from '@/stores/callStore';
import { CameraIcon, MicIcon, VideoOff } from 'lucide-react';

function CallSetup({ onSetupComplete }: { onSetupComplete: () => void }) {
  const [isJoining, setIsJoining] = useState(false);

  const call = useCall();
  const { useCallCallingState, useMicrophoneState, useCameraState } = useCallStateHooks();
  const callingState = useCallCallingState();

  const { camera, isMute: isCameraDisabled } = useCameraState();
  const { microphone, isMute: isMicDisabled } = useMicrophoneState();

  const isAudioOnly = useCallStore(s => s.isAudioOnly);
  const backendCall = useCallStore(s => s.backendCall);

  const isMountedRef = useRef(true);
  const cameraActionRef = useRef(false);
  const micActionRef = useRef(false);
  const joinActionRef = useRef(false);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Disable camera on mount for audio-only calls
  useEffect(() => {
    if (!call || !isAudioOnly) return;
    camera.disable();
  }, [call, isAudioOnly, camera]);

  const handleCameraToggle = useCallback(async () => {
    if (cameraActionRef.current || isAudioOnly) return;
    cameraActionRef.current = true;
    try {
      await camera.toggle();
    } catch (err) {
      console.error('Camera toggle failed:', err);
    } finally {
      setTimeout(() => (cameraActionRef.current = false), 200);
    }
  }, [camera, isAudioOnly]);

  const handleMicToggle = useCallback(async () => {
    if (micActionRef.current) return;
    micActionRef.current = true;
    try {
      await microphone.toggle();
    } catch (err) {
      console.error('Mic toggle failed:', err);
    } finally {
      setTimeout(() => (micActionRef.current = false), 200);
    }
  }, [microphone]);

  const handleJoin = useCallback(async () => {
    if (joinActionRef.current || !call) return;

    // If already joined (e.g. re-render), just proceed
    if (callingState === CallingState.JOINED) {
      onSetupComplete();
      return;
    }

    joinActionRef.current = true;
    setIsJoining(true);
    try {
      await call.join();
      onSetupComplete();
    } catch (error) {
      console.error('Failed to join call:', error);
      if (isMountedRef.current) setIsJoining(false);
    } finally {
      joinActionRef.current = false;
    }
  }, [call, onSetupComplete, callingState]);

  if (!call) return null;

  // Recipient info (1:1 calls)
  const recipientName = backendCall?.custom?.recipientName as string | undefined;
  const recipientImage = backendCall?.custom?.recipientImage as string | undefined;

  return (
    <div className="min-h-screen bg-[#111214] flex items-center justify-center p-6">
      <div className="w-full max-w-4xl mx-auto flex flex-col md:flex-row gap-0 rounded-2xl overflow-hidden shadow-2xl border border-white/10">
        {/* ── LEFT: Camera preview ──────────────────────────────── */}
        <div className="flex-1 bg-[#1c1e24] flex flex-col min-h-[400px] md:min-h-[500px] relative">
          <div className="flex-1 relative">
            <VideoPreview
              className="absolute inset-0 w-full h-full object-cover"
              DisabledVideoPreview={() => (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1c1e24] gap-3">
                  <div className="h-16 w-16 rounded-full bg-white/8 flex items-center justify-center">
                    <VideoOff className="h-7 w-7 text-white/25" />
                  </div>
                  <p className="text-white/30 text-sm">Camera is off</p>
                </div>
              )}
            />
          </div>

          {/* Bottom mic/cam/settings pill overlay */}
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3 z-10">
            {!isAudioOnly && (
              <button
                onClick={handleCameraToggle}
                className={`h-10 w-10 rounded-full flex items-center justify-center transition backdrop-blur-md border ${
                  isCameraDisabled
                    ? 'bg-white/10 border-white/15 text-white/40'
                    : 'bg-white/20 border-white/25 text-white'
                }`}
                title={isCameraDisabled ? 'Turn camera on' : 'Turn camera off'}
              >
                <CameraIcon className="h-4 w-4" />
              </button>
            )}

            <button
              onClick={handleMicToggle}
              className={`h-10 w-10 rounded-full flex items-center justify-center transition backdrop-blur-md border ${
                isMicDisabled
                  ? 'bg-white/10 border-white/15 text-white/40'
                  : 'bg-white/20 border-white/25 text-white'
              }`}
              title={isMicDisabled ? 'Unmute' : 'Mute'}
            >
              <MicIcon className="h-4 w-4" />
            </button>

            {/* <div className="h-10 w-10 rounded-full flex items-center justify-center bg-white/10 border border-white/15 text-white/60 backdrop-blur-md">
              <DeviceSettings />
            </div> */}
          </div>
        </div>

        {/* ── RIGHT: Call details ───────────────────────────────── */}
        <div className="w-full md:w-72 bg-[#16181e] flex flex-col items-center justify-center gap-6 p-8 border-l border-white/8">
          {/* Recipient avatar */}
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="h-20 w-20 rounded-full overflow-hidden bg-[#2a2d35] border-2 border-white/15 flex items-center justify-center">
              {recipientImage ? (
                <img
                  src={recipientImage}
                  alt={recipientName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-2xl font-bold text-white/60">
                  {recipientName?.[0]?.toUpperCase() ?? '?'}
                </span>
              )}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">{recipientName ?? call.id}</h2>
              <p className="text-sm text-white/45 mt-0.5">Ready to call?</p>
            </div>
          </div>

          <div className="w-full h-px bg-white/8" />

          {/* Device status */}
          <div className="w-full space-y-3 text-sm">
            {!isAudioOnly && (
              <div className="flex items-center justify-between text-white/60">
                <span className="flex items-center gap-2">
                  <CameraIcon className="h-3.5 w-3.5" />
                  Camera
                </span>
                <span className={isCameraDisabled ? 'text-white/30' : 'text-green-400'}>
                  {isCameraDisabled ? 'Off' : 'On'}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between text-white/60">
              <span className="flex items-center gap-2">
                <MicIcon className="h-3.5 w-3.5" />
                Microphone
              </span>
              <span className={isMicDisabled ? 'text-white/30' : 'text-green-400'}>
                {isMicDisabled ? 'Off' : 'On'}
              </span>
            </div>
          </div>

          {/* Join button */}
          <button
            onClick={handleJoin}
            disabled={isJoining}
            className="w-full h-11 rounded-full bg-primary hover:bg-primary-600 disabled:opacity-60 text-white font-semibold text-sm transition-all active:scale-95 shadow-lg shadow-primary-600/25"
          >
            {isJoining ? 'Connecting…' : 'Start call'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CallSetup;
