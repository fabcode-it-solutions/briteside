import React, { Suspense } from 'react';
import Chatbox from '@/components/social/chat/Chatbox';
import { LeftSidebar } from '@/app/(userActivity)/LeftSideBar';
import { MobileNav } from '@/app/(userActivity)/MobileNavbar';
import { MessagesProvider } from '@/contexts/MessagesContext';

export default function SocialChatboxPage() {
  return (
    <div className="relative min-h-screen flex w-full bg-background">
      <MessagesProvider>
        <LeftSidebar />
        <MobileNav />

        <main className="flex-1 ml-0 md:ml-20 lg:ml-64 max-w-[1400px] max-tab-lg:!max-w-full max-des-xlg:max-w-[1200px] max-des-lg:max-w-[1180px] mr-auto py-6 px-[2rem] max-mb-md:px-4">
          <div className="max-w-5xl mx-auto">
            <Suspense fallback={<div className="text-muted-foreground">Loading chat…</div>}>
              <Chatbox />
            </Suspense>
          </div>
        </main>
      </MessagesProvider>
    </div>
  );
}
