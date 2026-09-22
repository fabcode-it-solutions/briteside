'use client';

import React from 'react';
import { Calendar, Clock, History } from 'lucide-react';

interface MyEventsTabsProps {
  activeFilter: 'all' | 'upcoming' | 'past';
  onFilterChange: (filter: 'all' | 'upcoming' | 'past') => void;
}

const MyEventsTabs = React.memo<MyEventsTabsProps>(({ activeFilter, onFilterChange }) => {
  const filters = [
    { key: 'all' as const, label: 'All', icon: Calendar },
    { key: 'upcoming' as const, label: 'Upcoming', icon: Clock },
    { key: 'past' as const, label: 'Past', icon: History },
  ];

  return (
    <div className="flex gap-3">
      {filters.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          onClick={() => onFilterChange(key)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeFilter === key
              ? 'bg-blue-600 text-primary'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          }`}
        >
          <Icon className="w-4 h-4" />
          {label}
        </button>
      ))}
    </div>
  );
});

MyEventsTabs.displayName = 'MyEventsTabs';

export default MyEventsTabs;
