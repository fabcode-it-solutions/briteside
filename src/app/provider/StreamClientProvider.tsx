'use client';

import { StreamTheme } from '@stream-io/video-react-sdk';

export default function StreamClientProvider({ children }: { children: React.ReactNode }) {
  return <StreamTheme>{children}</StreamTheme>;
}
