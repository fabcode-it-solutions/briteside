/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface TimeFilterTabsProps {
  value: 'all' | 'today' | 'weekend';
  onValueChange: (value: 'all' | 'today' | 'weekend') => void;
}

const TimeFilterTabs = React.memo<TimeFilterTabsProps>(({ value, onValueChange }) => {
  return (
    <Tabs value={value} onValueChange={v => onValueChange(v as any)} className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="all">All</TabsTrigger>
        <TabsTrigger value="today">Today</TabsTrigger>
        <TabsTrigger value="weekend">This Weekend</TabsTrigger>
      </TabsList>
    </Tabs>
  );
});

TimeFilterTabs.displayName = 'TimeFilterTabs';

export default TimeFilterTabs;
