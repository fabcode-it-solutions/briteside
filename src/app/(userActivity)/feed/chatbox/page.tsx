import React, { Suspense } from 'react';
import Chatbox from '@/components/social/chat/Chatbox';

export default function SocialChatboxPage() {
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-5xl mx-auto">
        <Suspense fallback={<div className="text-muted-foreground">Loading chat…</div>}>
          <Chatbox />
        </Suspense>
      </div>
    </div>
  );
}
