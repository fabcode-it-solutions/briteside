'use client';

import React, { useMemo } from 'react';
import { Grid, MessageSquare, Star } from 'lucide-react';

interface ProfileTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  postsCount: number;
  isOwnProfile: boolean;
}

const TABS = [
  { id: 'posts', label: 'Posts', icon: Grid },
  { id: 'wall', label: 'Wall', icon: MessageSquare },
  { id: 'activities', label: 'Activities', icon: Star },
] as const;

const ProfileTabs = React.memo<ProfileTabsProps>(
  ({ activeTab, onTabChange, postsCount, isOwnProfile }) => {
    const visibleTabs = useMemo(
      () => TABS.filter(tab => tab.id !== 'activities' || isOwnProfile),
      [isOwnProfile]
    );

    return (
      <div className="mb-6">
        <div
          className="grid w-full bg-muted rounded-lg p-1 gap-1"
          style={{ gridTemplateColumns: `repeat(${visibleTabs.length}, minmax(0, 1fr))` }}
        >
          {visibleTabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors
                  ${
                    isActive
                      ? 'bg-background text-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                {tab.id === 'posts' && typeof postsCount === 'number' && (
                  <span className="text-xs opacity-60">({postsCount})</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }
);

ProfileTabs.displayName = 'ProfileTabs';

export default ProfileTabs;
