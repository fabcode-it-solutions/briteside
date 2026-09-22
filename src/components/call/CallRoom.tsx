/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { memo, useState, useCallback } from 'react';
import {
  useCallStateHooks,
  CallingState,
  ParticipantView,
  useCall,
} from '@stream-io/video-react-sdk';

import LobbyPreview from './LobbyPreview';
import useLeaveCall from '@/hooks/useLeaveCall';
import { useRouter } from 'next/navigation';
import { useCallStore } from '@/stores/callStore';
import {
  Users,
  X,
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Monitor,
  MonitorOff,
  BarChart2,
} from 'lucide-react';

const TRACK_AUDIO = 'audio' as any;
const TRACK_VIDEO = 'video' as any;

function getInitial(name?: string) {
  return (name ?? '?')[0].toUpperCase();
}

function getInitials(name: string) {
  const parts = name.trim().split(' ').filter(Boolean);
  return parts.length >= 2
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : (parts[0]?.[0]?.toUpperCase() ?? '?');
}

function NameBadge({
  name,
  micMuted,
  camOff,
}: {
  name: string;
  micMuted: boolean;
  camOff: boolean;
}) {
  return (
    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full z-10">
      <span className="text-xs text-white font-medium">{name}</span>
      {micMuted && <MicOff className="w-3 h-3 text-red-400" />}
      {camOff && <VideoOff className="w-3 h-3 text-red-400" />}
    </div>
  );
}

function ParticipantTile({
  participant,
  localMicMuted,
  localCamOff,
  className = '',
}: {
  participant: any;
  localMicMuted: boolean;
  localCamOff: boolean;
  className?: string;
}) {
  const isLocal = participant.isLocalParticipant;
  const micMuted = isLocal ? localMicMuted : !participant.publishedTracks?.includes(TRACK_AUDIO);
  const camOff = isLocal ? localCamOff : !participant.publishedTracks?.includes(TRACK_VIDEO);
  const name = participant.name || participant.userId || 'Unknown';
  const image = participant.image as string | undefined;
  const initials = getInitials(name);

  return (
    <div className={`relative rounded-2xl overflow-hidden bg-[#1c1e24] ${className}`}>
      {camOff ? (
        // Camera off: show profile image or initials
        <div className="absolute inset-0 flex items-center justify-center bg-[#1c1e24]">
          {image ? (
            <img
              src={image}
              alt={name}
              className="h-24 w-24 rounded-full object-cover border-2 border-white/10"
            />
          ) : (
            <div className="h-24 w-24 rounded-full bg-[#2a2d38] border border-white/10 flex items-center justify-center">
              <span className="text-3xl font-bold text-white/70">{initials}</span>
            </div>
          )}
        </div>
      ) : (
        // Camera on: show live video
        <ParticipantView
          participant={participant}
          className="absolute inset-0 w-full h-full object-cover"
          mirror={isLocal}
          ParticipantViewUI={() => null}
        />
      )}
      <NameBadge name={name} micMuted={micMuted} camOff={camOff} />
    </div>
  );
}

function StripTile({ participant }: { participant: any }) {
  const hasAudio = participant.publishedTracks?.includes(TRACK_AUDIO);
  const hasVideo = participant.publishedTracks?.includes(TRACK_VIDEO);
  const name = participant.name || participant.userId || 'Unknown';
  const image = participant.image as string | undefined;
  const initials = getInitials(name);

  return (
    <div className="relative flex-shrink-0 w-36 h-24 rounded-xl overflow-hidden bg-[#1e2028] border border-white/8">
      {hasVideo ? (
        <ParticipantView
          participant={participant}
          className="absolute inset-0 w-full h-full object-cover"
          mirror={participant.isLocalParticipant}
          ParticipantViewUI={() => null}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-[#1e2028]">
          {image ? (
            <img src={image} alt={name} className="h-10 w-10 rounded-full object-cover" />
          ) : (
            <div className="h-10 w-10 rounded-full bg-[#2a2d38] flex items-center justify-center">
              <span className="text-sm font-bold text-white/70">{initials}</span>
            </div>
          )}
        </div>
      )}
      <div className="absolute bottom-1 left-1.5 right-1.5 flex items-center justify-between z-10">
        <span className="text-[10px] text-white/85 truncate max-w-[72px] drop-shadow-md">
          {name}
        </span>
        <div className="flex items-center gap-0.5 text-white/50">
          {!hasAudio && <MicOff className="w-2.5 h-2.5" />}
          {!hasVideo && <VideoOff className="w-2.5 h-2.5" />}
        </div>
      </div>
    </div>
  );
}

function CtrlBtn({
  icon,
  label,
  onClick,
  active = false,
  danger = false,
  disabled = false,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  active?: boolean;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex flex-col items-center gap-1 group ${disabled ? 'opacity-40 pointer-events-none' : ''}`}
    >
      <div
        className={`h-11 w-11 rounded-full flex items-center justify-center transition-all active:scale-95 ${
          danger
            ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/25'
            : active
              ? 'bg-white/20 text-white'
              : 'bg-[#2a2d38] hover:bg-[#33374a] text-white/80 hover:text-white'
        }`}
      >
        {icon}
      </div>
      <span className="text-[10px] text-white/40 group-hover:text-white/60 transition">
        {label}
      </span>
    </button>
  );
}

function DuoLayout({
  participants,
  localMicMuted,
  localCamOff,
}: {
  participants: any[];
  localMicMuted: boolean;
  localCamOff: boolean;
}) {
  return (
    <div className="flex flex-1 gap-2 px-3 pb-2 min-h-0">
      {participants.map(p => (
        <ParticipantTile
          key={p.sessionId}
          participant={p}
          localMicMuted={localMicMuted}
          localCamOff={localCamOff}
          className="flex-1 min-w-0"
        />
      ))}
    </div>
  );
}

function SpeakerLayout({
  mainParticipant,
  stripParticipants,
  localMicMuted,
  localCamOff,
  localName,
}: {
  mainParticipant: any;
  stripParticipants: any[];
  localMicMuted: boolean;
  localCamOff: boolean;
  localName: string;
}) {
  return (
    <>
      {stripParticipants.length > 0 && (
        <div className="flex items-center justify-center gap-2 px-4 pt-3 pb-2 flex-shrink-0">
          {stripParticipants.map(p => (
            <StripTile key={p.sessionId} participant={p} />
          ))}
        </div>
      )}
      <div className="flex flex-1 px-3 pb-2 min-h-0">
        {mainParticipant ? (
          <ParticipantTile
            participant={mainParticipant}
            localMicMuted={localMicMuted}
            localCamOff={localCamOff}
            className="flex-1"
          />
        ) : (
          <div className="flex-1 rounded-2xl bg-[#1c1e24] flex items-center justify-center">
            <div className="h-20 w-20 rounded-full bg-blue-500 flex items-center justify-center text-white text-3xl font-bold">
              {getInitial(localName)}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function CallRoom() {
  const [showParticipants, setShowParticipants] = useState(false);
  const router = useRouter();

  const {
    useCallCallingState,
    useParticipants,
    useDominantSpeaker,
    useLocalParticipant,
    useMicrophoneState,
    useCameraState,
    useScreenShareState,
  } = useCallStateHooks();

  const callingState = useCallCallingState();
  const participants = useParticipants();
  const dominantSpeaker = useDominantSpeaker();
  const localParticipant = useLocalParticipant();
  const { leaveCall } = useLeaveCall();
  const isAudioOnly = useCallStore(s => s.isAudioOnly);

  const { microphone, isMute: isMicMuted } = useMicrophoneState();
  const { camera, isMute: isCamOff } = useCameraState();
  const { screenShare, isMute: isScreenOff } = useScreenShareState();

  const handleScreenShare = useCallback(async () => {
    try {
      if (isScreenOff) await screenShare.enable();
      else await screenShare.disable();
    } catch (err) {
      console.error('Screen share failed:', err);
    }
  }, [screenShare, isScreenOff]);

  if (callingState !== CallingState.JOINED) {
    return <LobbyPreview router={router} />;
  }

  const isSharingActive = !isScreenOff;
  const isDuo = participants.length === 2;

  const mainParticipant = isDuo
    ? null
    : (dominantSpeaker ??
      participants.find(p => !p.isLocalParticipant) ??
      localParticipant ??
      null);

  const stripParticipants = isDuo
    ? []
    : participants.filter(p => p.sessionId !== mainParticipant?.sessionId).slice(0, 8);

  const localName = localParticipant?.name || localParticipant?.userId || 'You';

  return (
    <div className="h-screen w-full bg-[#16181e] flex flex-col overflow-hidden select-none">
      <div className="flex flex-col flex-1 min-h-0">
        <div className="flex flex-1 min-h-0">
          <div className="flex flex-col flex-1 min-h-0">
            {isDuo ? (
              <DuoLayout
                participants={participants}
                localMicMuted={isMicMuted}
                localCamOff={isCamOff}
              />
            ) : (
              <SpeakerLayout
                mainParticipant={mainParticipant}
                stripParticipants={stripParticipants}
                localMicMuted={isMicMuted}
                localCamOff={isCamOff}
                localName={localName}
              />
            )}
          </div>

          {showParticipants && (
            <div className="w-72 bg-[#1e2028] border-l border-white/8 flex flex-col overflow-hidden flex-shrink-0">
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/8">
                <span className="text-sm font-semibold text-white/80">
                  Participants ({participants.length})
                </span>
                <button
                  onClick={() => setShowParticipants(false)}
                  className="text-white/30 hover:text-white/70 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-auto py-2">
                {participants.map(p => {
                  const isLocal = p.isLocalParticipant;
                  const hasAudio = isLocal ? !isMicMuted : p.publishedTracks?.includes(TRACK_AUDIO);
                  const hasVideo = isLocal ? !isCamOff : p.publishedTracks?.includes(TRACK_VIDEO);
                  const name = p.name || p.userId || 'Unknown';
                  const initials = getInitials(name);

                  return (
                    <div
                      key={p.sessionId}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition"
                    >
                      <div className="h-9 w-9 rounded-full bg-[#2a2d38] flex items-center justify-center flex-shrink-0 overflow-hidden border border-white/10">
                        {p.image ? (
                          <img src={p.image} alt={name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-sm font-semibold text-white/70">{initials}</span>
                        )}
                      </div>
                      <span className="flex-1 text-sm text-white/80 truncate">
                        {name}
                        {isLocal && <span className="text-white/30 ml-1">(Me)</span>}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {!hasAudio && <MicOff className="w-3.5 h-3.5 text-red-400" />}
                        {!hasVideo && <VideoOff className="w-3.5 h-3.5 text-red-400" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex-shrink-0 flex items-end justify-between px-6 py-3 bg-[#16181e] border-t border-white/5">
        <div className="flex-1" />
        <div className="flex items-end justify-center gap-5 flex-shrink-0">
          <CtrlBtn icon={<BarChart2 className="w-5 h-5" />} label="Stats" />
          {!isAudioOnly && (
            <CtrlBtn
              icon={
                isSharingActive ? (
                  <MonitorOff className="w-5 h-5" />
                ) : (
                  <Monitor className="w-5 h-5" />
                )
              }
              label="Screen Share"
              active={isSharingActive}
              onClick={handleScreenShare}
            />
          )}
          <CtrlBtn
            icon={isMicMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            label="Mic"
            active={!isMicMuted}
            onClick={() => microphone.toggle()}
          />
          {!isAudioOnly && (
            <CtrlBtn
              icon={isCamOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
              label="Video"
              active={!isCamOff}
              onClick={() => camera.toggle()}
            />
          )}
          <CtrlBtn icon={<PhoneOff className="w-5 h-5" />} label="End" danger onClick={leaveCall} />
        </div>
        <div className="flex-1 flex items-end justify-end gap-2">
          <button
            onClick={() => setShowParticipants(v => !v)}
            className={`flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold transition-all ${
              showParticipants
                ? 'bg-white/15 text-white border border-white/20'
                : 'bg-white/8 text-white/60 hover:bg-white/12 border border-white/10'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Participants</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(CallRoom);
