'use client';
import { usePathname } from 'next/navigation';
import { LeftSidebar } from './LeftSideBar';
import { MobileNav } from './MobileNavbar';
import { MessagesProvider } from '@/contexts/MessagesContext';
import { Suspense, useEffect, useState } from 'react';
import { NewMessageToast } from './NewMessageToast';

export default function EventsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isSocialTab = pathname === '/' || pathname === '/social' || pathname === '/feed';
  const [showRightSidebar, setShowRightSidebar] = useState(false);

  useEffect(() => {
    if (!isSocialTab) {
      setShowRightSidebar(false);
      return;
    }

    const handleScroll = () => {
      const tabsList = document.querySelector('[role="tablist"]');
      if (tabsList) {
        const rect = tabsList.getBoundingClientRect();
        const discussionsTab = document.querySelector(
          '[role="tab"][value="discussions"][data-state="active"]'
        );
        setShowRightSidebar(rect.top <= 0 && !discussionsTab);
      }
    };

    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('click', handleScroll, true);
    handleScroll();
    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('click', handleScroll, true);
    };
  }, [isSocialTab]);

  return (
    <Suspense fallback={null}>
      <MessagesProvider>
        <NewMessageToast />
        <div className="relative min-h-screen flex w-full">
          <LeftSidebar />

          <MobileNav />
          <main
            className={`
            flex-1 ml-0 md:ml-20 lg:ml-64
            ${
              isSocialTab
                ? 'max-w-full'
                : 'max-w-[1400px] max-tab-lg:!max-w-full max-des-xlg:max-w-[1200px] max-des-lg:max-w-[1180px] mr-auto'
            }
            ${isSocialTab && showRightSidebar ? 'mr-80' : ''}
            px-2 md:px-4 lg:px-6 py-2 md:py-6
            mt-14 md:mt-0 mb-28 md:mb-0
            transition-[margin] duration-300
          `}
          >
            {children}
          </main>
        </div>
      </MessagesProvider>
    </Suspense>
  );
}
