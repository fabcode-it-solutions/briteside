import { useCall } from '@stream-io/video-react-sdk';
import { PhoneOff } from 'lucide-react';
import { useRouter } from 'next/navigation';

const CustomCancelCallButton = () => {
  const call = useCall();
  const router = useRouter();

  const handleEndCall = async () => {
    try {
      await call?.leave();
    } catch (e) {
      console.error(e);
    } finally {
      router.back();
    }
  };

  return (
    <button title="endcall" type="button" onClick={handleEndCall}>
      <PhoneOff />
    </button>
  );
};
export default CustomCancelCallButton;
