'use client';

import { useState } from 'react';
import {
  LivestreamLayout,
  SpeakerLayout,
  useCall,
  useCallStateHooks,
  OwnCapability,
  ToggleAudioPublishingButton,
  ToggleVideoPublishingButton,
  RecordCallConfirmationButton,
  CallParticipantsList,
  ReactionsButton,
  ScreenShareButton,
  Reaction,
  defaultEmojiReactionMap,
} from '@stream-io/video-react-sdk';
import '@stream-io/video-react-sdk/dist/css/styles.css';
import { Users, X } from 'lucide-react';

// ── LiveReactionsOverlay — absolutely positioned floating emoji overlay ────────
const LiveReactionsOverlay = () => {
  const { useParticipants } = useCallStateHooks();
  const participants = useParticipants();
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {participants.map(p => (
        <Reaction
          key={p.sessionId}
          participant={p}
          hideAfterTimeoutInMs={5000}
          emojiReactionMap={defaultEmojiReactionMap}
        />
      ))}
    </div>
  );
};

export const LivestreamView = () => {
  const call = useCall();
  const {
    useIsCallLive,
    useIsCallRecordingInProgress,
    useHasPermissions,
    useParticipants,
    useLocalParticipant,
  } = useCallStateHooks();

  const isLive = useIsCallLive();
  const isRecording = useIsCallRecordingInProgress();
  const participants = useParticipants();
  const localParticipant = useLocalParticipant();

  // Guests = non-host participants who are actively publishing tracks.
  // Guard localParticipant — if undefined on first render, ?.userId = undefined
  // and every participant satisfies p.userId !== undefined (including the host),
  // causing SpeakerLayout to flash on load with no actual guests.
  const hasOnStageGuests =
    !!localParticipant &&
    participants.some(p => p.userId !== localParticipant.userId && p.publishedTracks.length > 0);

  // ── Host detection via SDK capability ───────────────────────────────────
  // Docs best practice: "Use useOwnCapabilities hook to check permissions
  // before showing UI controls." END_CALL is host-only on livestream calls.
  const isHost = useHasPermissions(OwnCapability.END_CALL);

  const [showParticipants, setShowParticipants] = useState(false);

  return (
    <div className="relative flex h-full w-full flex-col gap-3">
      {/* ── Participant panel — rendered only when isHost is true ── */}
      {isHost && showParticipants && (
        <div
          className="
            absolute left-0 top-0 z-20
            flex h-full w-72 flex-col
            rounded-xl border border-white/10
            bg-[#161616]/95 backdrop-blur-md shadow-2xl
          "
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <span className="flex items-center gap-2 text-sm font-semibold text-primary">
              <Users className="h-4 w-4 text-blue-400" />
              Viewers
            </span>
            <button
              onClick={() => setShowParticipants(false)}
              className="rounded-md p-1 text-gray-400 transition-colors hover:bg-white/10 hover:text-primary"
              aria-label="Close panel"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/*
            CallParticipantsList — from docs (ui-components/participants):
            "displays call participants with device mute statuses, blocked users,
             search, mute all (for owners), and per-user actions based on permissions."
            onClose is wired to the toggle so the SDK's built-in close gesture also works.
          */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            <CallParticipantsList onClose={() => setShowParticipants(false)} />
          </div>
        </div>
      )}

      {/* ── Main video area ── */}
      <div className="relative min-h-0 flex-1">
        {/*
          LivestreamLayout handles out-of-the-box:
          ✅ LIVE badge, viewer count, duration, fullscreen, screen-share PiP
        */}
        {hasOnStageGuests ? (
          <div className="absolute inset-0 h-full w-full overflow-hidden">
            <SpeakerLayout participantsBarPosition="bottom" enableDragToScroll={true} />
          </div>
        ) : (
          <LivestreamLayout
            muted={false}
            enableFullScreen={true}
            showParticipantCount={true}
            humanizeParticipantCount={true}
            showDuration={true}
            showLiveBadge={true}
            showMuteButton={true}
            showSpeakerName={false}
            floatingParticipantProps={{ position: 'top-right' }}
          />
        )}
        {/* LiveReactionsOverlay shows floating emoji reactions from all participants */}
        <LiveReactionsOverlay />
      </div>

      {/* ── Host-only control bar ─────────────────────────────────────────── */}
      {isHost && (
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#1a1a1a] px-5 py-3">
          {/* Go Live / Stop Live */}
          <button
            onClick={() => (isLive ? call?.stopLive() : call?.goLive())}
            className={`
              rounded-lg px-5 py-2 text-sm font-semibold transition-all
              ${
                isLive
                  ? 'border border-white/20 bg-white/10  text-primary dark:text-white hover:bg-white/15'
                  : 'bg-green-500  text-primary dark:text-white shadow-lg shadow-green-600/30 hover:bg-green-600'
              }
            `}
          >
            {isLive ? 'Stop Live' : 'Go Live'}
          </button>

          {/* SDK device controls */}
          <div className="flex items-center gap-3">
            {/*
              RecordCallConfirmationButton — from docs (ui-components/call/call-controls):
              "shows a confirmation dialog to let the participant cancel or confirm
               ending the recording that is in progress." Chosen over RecordCallButton
              to prevent accidental recording loss.
              Handles recording_started / recording_stopped event lifecycle internally.
            */}
            <div className="flex flex-col items-center gap-1">
              <RecordCallConfirmationButton caption="Record" />
              {isRecording && (
                <span className="flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-semibold text-red-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
                  REC
                </span>
              )}
            </div>

            {/*
              ToggleAudioPublishingButton — from docs:
              "mute/unmute the microphone + select an audio input device during a call"
            */}
            <ToggleAudioPublishingButton caption="Mic" />

            {/*
              ToggleVideoPublishingButton — from docs:
              "mute/unmute the camera + select a video input device during a call"
            */}
            <ToggleVideoPublishingButton caption="Camera" />
            <ScreenShareButton caption="Share" />
          </div>

          {/* Viewers panel toggle */}
          {/* <button
            onClick={() => setShowParticipants(p => !p)}
            className={`
              flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all
              ${
                showParticipants
                  ? 'border border-blue-500/40 bg-blue-600/30 text-blue-300'
                  : 'border border-white/10 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-primary'
              }
            `}
          >
            <Users className="h-4 w-4" />
            Viewers
          </button> */}
        </div>
      )}
    </div>
  );
};
