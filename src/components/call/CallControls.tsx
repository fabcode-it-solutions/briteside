import {
  CallControlsProps,
  CancelCallButton,
  RecordCallButton,
  ScreenShareButton,
  ToggleAudioOutputButton,
  ToggleAudioPreviewButton,
  ToggleAudioPublishingButton,
  ToggleVideoPreviewButton,
  ToggleVideoPublishingButton,
} from '@stream-io/video-react-sdk';
import { useCallStore } from '@/stores/callStore';

export const CallControls = ({ onLeave }: CallControlsProps) => {
  const isAudioOnly = useCallStore(s => s.isAudioOnly);
  return (
    <>
      <ToggleAudioPublishingButton />
      {!isAudioOnly && <ToggleVideoPublishingButton />}
      <CancelCallButton onLeave={onLeave} />
      {!isAudioOnly && <ScreenShareButton />}
      {/* <RecordCallButton /> */}
      <ToggleAudioOutputButton />
    </>
  );
};
