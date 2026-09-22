'use client';

import React, { useState, useCallback, useMemo, Suspense, useEffect } from 'react';
import LoginPage from '@/app/(auth)/login/page';
import { Sparkles, MessagesSquare } from 'lucide-react';
import { useRouter } from 'next/navigation';
import SocialFeed from '@/components/social/SocialFeed';
import LoadingSpinner from '@/components/social/LoadingSpinner';
// import Stories from '@/components/social/Stories';
import { StoriesRow } from '@/components/social/StoriesRow';
import { useAuth } from '@/contexts/AuthContext';
import { useSocialApi } from '@/hooks/useSocialApi';
import PublicDiscussionView from '@/components/groups/components/PublicDiscussionView';
import { InterestCategory } from '@/types/social';
import LivestreamSpotlight from '@/components/live/LivestreamSpotlight';

const SocialPage = React.memo(() => {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();
  const { getInterestCategories } = useSocialApi();
  const [activeTab, setActiveTab] = useState<'feed' | 'discussion'>('feed');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState<
    { id: string; name: string; emoji: string; color: string }[]
  >([]);

  useEffect(() => {
    let mounted = true;

    const loadCategories = async () => {
      try {
        const res = await getInterestCategories();
        const cats = (res?.categories || []).map((c: InterestCategory) => ({
          id: c.id,
          name: c.name,
          emoji: c.icon || '✨',
          color: c.color || 'gray',
        }));
        if (mounted) setCategories(cats);
        console.log('Loaded categories:', cats);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };

    loadCategories();
    return () => {
      mounted = false;
    };
  }, [getInterestCategories]);

  const tabs = useMemo(
    () => [
      { id: 'feed' as const, label: 'Feed', icon: Sparkles },
      { id: 'discussion' as const, label: 'Discussion', icon: MessagesSquare },
    ],
    []
  );

  if (loading) {
    return <LoadingSpinner size="lg" className="py-12" />;
  }
  // if (!isAuthenticated) {
  //   return <LoginPage sideImage="/images/social.jpg" />;
  // }
  // ...existing code...
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="bg-card/80 backdrop-blur-sm border-b border-border sticky top-0 z-10">
          <div className="flex items-center justify-between p-4">
            <h1 className="text-xl font-bold text-card-foreground">Social</h1>
          </div>
        </div>

        {/* Stories Section */}
        {/* <Stories /> */}

        {/* Stories carousel (design row) */}
        <div className="px-4 mt-6">
          <LivestreamSpotlight />
          <StoriesRow
            categories={categories}
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
          />
        </div>
        {/* Tabs */}
        <div className="flex">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 font-medium transition-colors relative ${
                  activeTab === tab.id
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-card-foreground'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>
            );
          })}
        </div>
        {/* Feed Content */}
        <div className="p-4">
          <Suspense fallback={<LoadingSpinner size="lg" className="py-12" />}>
            {activeTab === 'feed' ? (
              <SocialFeed feedType="personalized" categoryFilter={selectedCategory} />
            ) : (
              <PublicDiscussionView />
            )}
          </Suspense>
        </div>
      </div>
    </div>
  );
});

SocialPage.displayName = 'SocialPage';

export default SocialPage;
