import { useEffect, useState } from 'react';
import { Call, useStreamVideoClient } from '@stream-io/video-react-sdk';

const useGetCallById = (id: string | string[]) => {
  const [call, setCall] = useState<Call>();
  const [isCallLoading, setIsCallLoading] = useState(true);

  const client = useStreamVideoClient();

  useEffect(() => {
    if (!client || !id) return;

    const callId = Array.isArray(id) ? id[0] : id;
    const callObj = client.call('default', callId);

    setCall(callObj);
    setIsCallLoading(false);

    return () => {
      // Only leave if NOT a refresh
      const isRefreshing = sessionStorage.getItem('is_refreshing');
      if (!isRefreshing) {
        callObj.leave().catch(() => {});
      }
    };
  }, [client, id]);

  return { call, isCallLoading };
};

export default useGetCallById;
