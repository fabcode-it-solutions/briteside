'use client';

import React from 'react';
import { Star, Users, Info } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

type TabType = 'about' | 'reviews' | 'members';

interface OrganizerProfileTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  showMembersTab?: boolean;
}

const OrganizerProfileTabs: React.FC<OrganizerProfileTabsProps> = ({
  activeTab,
  onTabChange,
  showMembersTab = false,
}) => {
  const tabs: Array<{
    key: TabType;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'about', label: 'About', icon: Info },
    { key: 'reviews', label: 'Reviews', icon: Star },
  ];

  return (
    <Tabs value={activeTab} onValueChange={val => onTabChange(val as TabType)}>
      <TabsList className={`grid w-full grid-cols-${tabs.length}`}>
        {tabs.map(({ key, label, icon: Icon }) => (
          <TabsTrigger key={key} value={key} className="flex items-center gap-2">
            <Icon className="h-4 w-4" />
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};

export default OrganizerProfileTabs;
