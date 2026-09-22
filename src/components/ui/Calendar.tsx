/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from 'react';
import { DayPicker } from 'react-day-picker';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export type CalendarProps = React.ComponentProps<typeof DayPicker> & {
  allowPastDates?: boolean;
  availableDates?: Date[] | string[]; // <-- NEW
};

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  disabled,
  allowPastDates = false,
  availableDates,
  ...props
}: CalendarProps) {
  const today = React.useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);

  // Normalise availableDates into a Set of "yyyy-mm-dd" strings for O(1) lookup
  const availableSet = React.useMemo(() => {
    if (!availableDates) return null;
    return new Set(
      availableDates.map(d => {
        const date = typeof d === 'string' ? new Date(d) : d;
        return date.toISOString().slice(0, 10); // "2025-06-15"
      })
    );
  }, [availableDates]);

  // Returns true (= disabled) for any date NOT in availableSet
  const isUnavailable = React.useCallback(
    (date: Date) => {
      if (!availableSet) return false;
      return !availableSet.has(date.toISOString().slice(0, 10));
    },
    [availableSet]
  );

  const disabledMatcher = React.useMemo(() => {
    const matchers: any[] = [];

    if (!allowPastDates) {
      matchers.push({ before: today });
    }

    // Disable dates with no availability (function matcher)
    if (availableSet) {
      matchers.push(isUnavailable);
    }

    if (disabled) {
      if (Array.isArray(disabled)) {
        matchers.push(...disabled);
      } else {
        matchers.push(disabled);
      }
    }

    return matchers;
  }, [today, disabled, allowPastDates, availableSet, isUnavailable]);

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-3', className)}
      disabled={disabledMatcher}
      classNames={{
        months: 'relative flex flex-col sm:flex-row space-y-4 sm:space-y-0 p-3',
        month: 'space-y-4',
        month_caption: 'flex justify-center items-center h-9',
        caption_label: 'text-sm font-medium',
        nav: 'absolute top-3 left-3 right-3 h-9 flex items-center justify-between pointer-events-none z-10',
        button_previous: cn(
          'pointer-events-auto',
          'h-7 w-7 flex items-center justify-center',
          'border border-input rounded-md bg-background',
          'hover:bg-accent hover:text-accent-foreground',
          'transition-colors cursor-pointer'
        ),
        button_next: cn(
          'pointer-events-auto',
          'h-7 w-7 flex items-center justify-center',
          'border border-input rounded-md bg-background',
          'hover:bg-accent hover:text-accent-foreground',
          'transition-colors cursor-pointer'
        ),
        month_grid: 'w-full border-collapse space-y-1 mt-4',
        weekdays: 'flex',
        weekday: 'text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]',
        week: 'flex w-full mt-2',
        day: 'h-9 w-9 text-center text-sm p-0 relative',
        day_button: cn(
          'h-9 w-9 p-0 font-normal',
          'hover:bg-accent hover:text-accent-foreground',
          'transition-colors'
        ),
        range_end: 'day-range-end',
        selected:
          'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
        today: 'bg-accent text-accent-foreground font-semibold',
        outside: 'text-muted-foreground opacity-50',
        // Greyed-out + not clickable for unavailable dates
        disabled:
          'text-muted-foreground opacity-30 cursor-not-allowed pointer-events-none hover:bg-transparent',
        range_middle: 'bg-accent text-accent-foreground',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => {
          const Icon = orientation === 'left' ? ChevronLeft : ChevronRight;
          return <Icon className="h-4 w-4" />;
        },
      }}
      {...props}
    />
  );
}

Calendar.displayName = 'Calendar';

export { Calendar };
