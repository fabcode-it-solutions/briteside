'use client';

import React, { useState, useMemo } from 'react';
import { CalendarIcon, X, ArrowRight } from 'lucide-react';
import { format, subDays, subMonths } from 'date-fns';
import { Button } from '@/components/ui/Button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/PopOver';
import { Calendar } from '@/components/ui/Calendar';
import { cn } from '@/lib/utils';
import { GroupAnalyticsFilters } from '@/types/groupAnalytics';

interface AnalyticsDateFilterProps {
  filters: GroupAnalyticsFilters;
  onFiltersChange: (filters: GroupAnalyticsFilters) => void;
}

type PresetRange = 'all' | '7d' | '30d' | '90d' | 'custom';

export function AnalyticsDateFilter({ filters, onFiltersChange }: AnalyticsDateFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [startDate, setStartDate] = useState<Date | undefined>(() =>
    filters.dateFrom ? new Date(filters.dateFrom) : undefined
  );
  const [endDate, setEndDate] = useState<Date | undefined>(() =>
    filters.dateTo ? new Date(filters.dateTo) : undefined
  );
  const [activeCalendar, setActiveCalendar] = useState<'start' | 'end'>('start');

  const activePreset = useMemo((): PresetRange => {
    if (!filters.dateFrom && !filters.dateTo) return 'all';

    const today = new Date();
    const from = filters.dateFrom ? new Date(filters.dateFrom) : null;

    if (from) {
      const daysAgo = Math.round((today.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
      if (daysAgo === 7) return '7d';
      if (daysAgo === 30) return '30d';
      if (daysAgo === 90) return '90d';
    }

    return 'custom';
  }, [filters.dateFrom, filters.dateTo]);

  const handlePresetChange = (preset: PresetRange) => {
    const today = new Date();

    switch (preset) {
      case 'all':
        onFiltersChange({});
        break;
      case '7d':
        onFiltersChange({
          dateFrom: format(subDays(today, 7), 'yyyy-MM-dd'),
          dateTo: format(today, 'yyyy-MM-dd'),
        });
        break;
      case '30d':
        onFiltersChange({
          dateFrom: format(subDays(today, 30), 'yyyy-MM-dd'),
          dateTo: format(today, 'yyyy-MM-dd'),
        });
        break;
      case '90d':
        onFiltersChange({
          dateFrom: format(subMonths(today, 3), 'yyyy-MM-dd'),
          dateTo: format(today, 'yyyy-MM-dd'),
        });
        break;
      default:
        break;
    }
  };

  const handleCustomApply = () => {
    if (startDate) {
      onFiltersChange({
        dateFrom: format(startDate, 'yyyy-MM-dd'),
        dateTo: endDate ? format(endDate, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
      });
      setIsOpen(false);
    }
  };

  const handleClearFilters = () => {
    onFiltersChange({});
    setStartDate(undefined);
    setEndDate(undefined);
  };

  const handleStartDateSelect = (date: Date | undefined) => {
    setStartDate(date);
    // If end date is before start date, clear it
    if (date && endDate && endDate < date) {
      setEndDate(undefined);
    }
    // Auto switch to end date selection
    if (date) {
      setActiveCalendar('end');
    }
  };

  const handleEndDateSelect = (date: Date | undefined) => {
    setEndDate(date);
  };

  const displayDateRange = useMemo(() => {
    if (!filters.dateFrom && !filters.dateTo) return 'All Time';

    const from = filters.dateFrom ? format(new Date(filters.dateFrom), 'MMM d, yyyy') : 'Start';
    const to = filters.dateTo ? format(new Date(filters.dateTo), 'MMM d, yyyy') : 'Now';

    return `${from} - ${to}`;
  }, [filters.dateFrom, filters.dateTo]);

  const presets: { label: string; value: PresetRange }[] = [
    { label: 'All Time', value: 'all' },
    { label: 'Last 7 Days', value: '7d' },
    { label: 'Last 30 Days', value: '30d' },
    { label: 'Last 90 Days', value: '90d' },
  ];

  return (
    <div className="flex items-center gap-2">
      {/* Preset buttons - hidden on mobile */}
      <div className="hidden md:flex items-center gap-1 bg-muted rounded-lg p-1">
        {presets.map(preset => (
          <button
            key={preset.value}
            onClick={() => handlePresetChange(preset.value)}
            className={cn(
              'px-3 py-1.5 text-sm rounded-md transition-colors',
              activePreset === preset.value
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Custom date picker */}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              'justify-start text-left font-normal min-w-[200px]',
              activePreset === 'custom' && 'border-primary'
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            <span className="truncate">{displayDateRange}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <div className="p-4 space-y-4">
            {/* Date Selection Header */}
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <button
                onClick={() => setActiveCalendar('start')}
                className={cn(
                  'flex-1 p-2 rounded-md text-center transition-colors',
                  activeCalendar === 'start'
                    ? 'bg-background shadow-sm border border-border'
                    : 'hover:bg-background/50'
                )}
              >
                <div className="text-xs text-muted-foreground mb-1">Start Date</div>
                <div
                  className={cn(
                    'text-sm font-medium',
                    startDate ? 'text-foreground' : 'text-muted-foreground'
                  )}
                >
                  {startDate ? format(startDate, 'MMM d, yyyy') : 'Select date'}
                </div>
              </button>

              <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />

              <button
                onClick={() => setActiveCalendar('end')}
                className={cn(
                  'flex-1 p-2 rounded-md text-center transition-colors',
                  activeCalendar === 'end'
                    ? 'bg-background shadow-sm border border-border'
                    : 'hover:bg-background/50'
                )}
              >
                <div className="text-xs text-muted-foreground mb-1">End Date</div>
                <div
                  className={cn(
                    'text-sm font-medium',
                    endDate ? 'text-foreground' : 'text-muted-foreground'
                  )}
                >
                  {endDate ? format(endDate, 'MMM d, yyyy') : 'Select date'}
                </div>
              </button>
            </div>

            {/* Calendar */}
            {activeCalendar === 'start' ? (
              <Calendar
                mode="single"
                selected={startDate}
                onSelect={handleStartDateSelect}
                allowPastDates
                disabled={{ after: new Date() }}
                defaultMonth={startDate || new Date()}
              />
            ) : (
              <Calendar
                mode="single"
                selected={endDate}
                onSelect={handleEndDateSelect}
                allowPastDates
                disabled={{
                  after: new Date(),
                  before: startDate,
                }}
                defaultMonth={endDate || startDate || new Date()}
              />
            )}

            {/* Actions */}
            <div className="flex justify-between items-center pt-2 border-t">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStartDate(undefined);
                  setEndDate(undefined);
                  setActiveCalendar('start');
                }}
                disabled={!startDate && !endDate}
              >
                Clear
              </Button>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleCustomApply} disabled={!startDate}>
                  Apply
                </Button>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {/* Clear filter button */}
      {(filters.dateFrom || filters.dateTo) && (
        <Button variant="ghost" size="icon" onClick={handleClearFilters} className="h-9 w-9">
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
