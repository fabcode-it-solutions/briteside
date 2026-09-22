'use client';

import { ReactNode, useEffect, useState, useCallback } from 'react';
import { StreamVideoClient, StreamVideo } from '@stream-io/video-react-sdk';
import { useUserStore } from '@/stores/userStore';
import { useStreamCall } from '@/hooks/useStreamCall';
import CallListener from '@/components/call/CallListener';
import { useStreamVideoEvents } from '@/hooks/useStreamVideoEvents';

const StreamVideoProvider = ({ children }: { children: ReactNode }) => {
  const [client, setClient] = useState<StreamVideoClient>();

  const user = useUserStore(s => s.user);
  const loading = useUserStore(s => s.loading);
  const { generateToken } = useStreamCall();

  useEffect(() => {
    if (loading || !user) {
      if (client) {
        client.disconnectUser();
        setClient(undefined);
      }
      return;
    }

    const tokenProvider = async () => {
      const token = await generateToken();
      return token.token;
    };

    const myClient = new StreamVideoClient({
      apiKey: process.env.NEXT_PUBLIC_STREAM_API_KEY!,
      user: {
        id: user.id,
        name: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
        image: user.image,
      },
      tokenProvider,
    });

    setClient(myClient);

    return () => {
      myClient.disconnectUser();
      setClient(undefined);
    };
  }, [user?.id, loading]); // Removed generateToken from dependencies
  useStreamVideoEvents(client);
  if (client) {
    return (
      <StreamVideo client={client}>
        <CallListener />
        {children}
      </StreamVideo>
    );
  }

  return <>{children}</>;
};

export default StreamVideoProvider;
