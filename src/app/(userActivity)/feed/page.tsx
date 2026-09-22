'use client';

import PublicDiscussionView from '@/components/groups/components/PublicDiscussionView';
import LivestreamSpotlight from '@/components/live/LivestreamSpotlight';
import FeedSkeleton from '@/components/social/FeedSkeleton';
import InterestModal from '@/components/social/InterestModal';
import LoadingSpinner from '@/components/social/LoadingSpinner';
import { RightSidebar } from '@/components/social/RightSidebar';
import SocialFeed from '@/components/social/SocialFeed';
import { StoriesRow } from '@/components/social/StoriesRow';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { useSocialApi } from '@/hooks/useSocialApi';
import { InterestCategory } from '@/types/social';
import { MessagesSquare, Rss, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import LoginPage from '../../(auth)/login/page';

const SocialPage = React.memo(() => {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();
  const { getInterestCategories } = useSocialApi();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState<InterestCategory[]>([]);
  const [showInterestModal, setShowInterestModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'feed' | 'discussion'>('feed');
  const [showRightSidebar, setShowRightSidebar] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);

  const handleInterestsSave = useCallback(() => {
    window.location.reload();
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadCategories = async () => {
      try {
        const res = await getInterestCategories();
        const cats: InterestCategory[] = (res || []).map((c: InterestCategory) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          description: c.description,
          icon: c.icon || '✨',
          color: c.color || 'gray',
        }));
        if (mounted) setCategories(cats);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };

    loadCategories();
    return () => {
      mounted = false;
    };
  }, [getInterestCategories]);

  // ✅ Scroll-based sidebar visibility — WORKS FOR BOTH TABS
  useEffect(() => {
    const handleScroll = () => {
      if (tabsRef.current) {
        const rect = tabsRef.current.getBoundingClientRect();
        // Show sidebar once tabs have scrolled to top (BOTH tabs)
        setShowRightSidebar(rect.top <= 0);
      }
    };

    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('click', handleScroll, true);
    handleScroll(); // run once on mount

    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('click', handleScroll, true);
    };
  }, []); // Empty deps - works independently of tab changes

  const handleTabChange = (value: string) => {
    setActiveTab(value as 'feed' | 'discussion');
  };

  const tabs = useMemo(
    () => [
      { id: 'feed' as const, label: 'Feed', icon: Sparkles },
      { id: 'discussion' as const, label: 'Discussion', icon: MessagesSquare },
    ],
    []
  );

  if (loading) {
    return (
      <div className="mb-8 space-y-6 animate-pulse mt-6">
        <div className="flex justify-center md:px-4">
          <div className="w-full max-w-4xl">
            <div className="flex gap-2 md:gap-3 p-2 md:p-4 pb-2 justify-start md:justify-center overflow-hidden">
              {Array.from({ length: 9 }).map((_, i) => (
                <div
                  key={i}
                  className="flex flex-col items-center gap-1 md:gap-2 min-w-15 md:min-w-18 p-2 md:p-3 rounded-lg bg-muted shrink-0"
                >
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-muted-foreground/20" />
                  <div className="w-12 md:w-14 h-3 rounded bg-muted-foreground/20" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="md:px-4">
          <div className="h-5 w-32 bg-muted rounded mb-4" />
        </div>
        <div className="flex justify-center items-center gap-6 md:px-4">
          <div className="hidden md:block w-40 h-64 rounded-2xl bg-muted opacity-60 blur-sm" />
          <div className="w-64 md:w-72 h-96 rounded-2xl bg-muted shadow-lg" />
          <div className="hidden md:block w-40 h-64 rounded-2xl bg-muted opacity-60 blur-sm" />
        </div>
        <div className="flex justify-center gap-2 mt-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-2 w-2 bg-muted rounded-full" />
          ))}
        </div>
        <div className="md:px-4 mt-6">
          <div className="h-5 w-24 bg-muted rounded mb-3" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage sideImage="/images/social.jpg" />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div
        className={`mx-auto relative   ${showRightSidebar ? 'max-des-xlg:max-w-[700px]' : 'max-w-7xl'}`}
      >
        <InterestModal
          isOpen={showInterestModal}
          onClose={() => setShowInterestModal(false)}
          onSave={handleInterestsSave}
          categories={categories}
        />

        {/* Stories Section */}
        <div className="md:px-4 mt-6">
          {/* <LivestreamSpotlight /> */}
          <StoriesRow
            categories={categories.map(c => ({
              id: c.id,
              name: c.name,
              emoji: c.icon,
              color: c.color,
            }))}
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
          />
        </div>

        {/* Main Content + Sidebar */}
        <div className="flex flex-col lg:flex-row lg:gap-6">
          {/* Tabs — attach ref here so we can track scroll position */}
          <div
            className={`flex-1 min-w-0 transition-all duration-300 ${
              showRightSidebar && activeTab === 'discussion' ? '' : ''
            }`}
          >
            <div ref={tabsRef}>
              <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6 justify-items-center">
                  <TabsTrigger
                    value="feed"
                    className="flex items-center w-full gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                  >
                    <Rss className="h-4 w-4" />
                    Feed
                  </TabsTrigger>
                  <TabsTrigger
                    value="discussion"
                    className="flex items-center  w-full gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                  >
                    <MessagesSquare className="h-4 w-4" />
                    Discussion
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="feed" className="pb-20 lg:pb-0">
                  <div className="px-4 mb-10">
                    <Suspense fallback={<LoadingSpinner size="lg" className="py-12" />}>
                      <SocialFeed feedType="personalized" categoryFilter={selectedCategory} />
                    </Suspense>
                  </div>
                </TabsContent>

                <TabsContent value="discussion" className="pb-20 lg:pb-0">
                  <div className="px-4 mb-14">
                    <PublicDiscussionView />
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>

          {/* RightSidebar — fixed, slides in from right on scroll (BOTH TABS) */}
          <div
            className={`hidden xl:block fixed top-0 right-0 h-screen transition-all duration-300 z-30 ${
              showRightSidebar ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
            }`}
          >
            <RightSidebar />
          </div>
        </div>
      </div>
    </div>
  );
});

SocialPage.displayName = 'SocialPage';

export default SocialPage;
