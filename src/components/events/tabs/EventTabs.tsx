'use client';

import React from 'react';
import { Compass, Calendar } from 'lucide-react';

interface EventTabsProps {
  activeTab: 'discover' | 'my';
  onTabChange: (tab: 'discover' | 'my') => void;
}

const EventTabs = React.memo<EventTabsProps>(({ activeTab, onTabChange }) => {
  return (
    <div className="border-b border-input">
      <nav className="-mb-px flex space-x-8">
        <button
          onClick={() => onTabChange('discover')}
          className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
            activeTab === 'discover'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          <Compass className="w-4 h-4" />
          Discover Events
        </button>

        <button
          onClick={() => onTabChange('my')}
          className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
            activeTab === 'my'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          }`}
        >
          <Calendar className="w-4 h-4" />
          My Events
        </button>
      </nav>
    </div>
  );
});

EventTabs.displayName = 'EventTabs';

export default EventTabs;
