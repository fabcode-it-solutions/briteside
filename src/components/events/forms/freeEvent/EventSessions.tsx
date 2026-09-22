/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Calendar } from '@/components/ui/Calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/PopOver';
import {
  Plus,
  Trash2,
  CalendarIcon,
  Clock,
  AlertCircle,
  Repeat,
  ChevronDown,
  ChevronUp,
  Hash,
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';

export interface EventSession {
  id: string;
  title?: string;
  description?: string;
  date: Date | undefined;
  startTime: string;
  endDate: Date | undefined;
  endTime: string;
}

export interface RecurrenceRule {
  type: 'daily' | 'weekly' | 'monthly';
  interval: number;
  daysOfWeek?: number[]; // weekly only — 0=Sun…6=Sat
  dayOfMonth?: number; // monthly only — 1–31
  startDate: string; // 'YYYY-MM-DD'
  endDate?: string; // 'YYYY-MM-DD' — optional, for sessions ending the next day
  startTime: string; // 'HH:MM'
  endTime: string; // 'HH:MM'
  occurrences: number; // 1–365
}

interface EventSessionsManagerProps {
  sessions: EventSession[];
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpdate: (id: string, field: keyof EventSession, value: any) => void;
  onRecurrenceChange?: (rule: RecurrenceRule | null) => void;
}

function TimeInput({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  return (
    <div className="relative">
      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none z-10" />
      <input
        type="time"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="time-input w-full pl-10 pr-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
      />
    </div>
  );
}

// Day abbreviation → 0-indexed Sunday-first number
const DAY_MAP: Record<string, number> = {
  Su: 0,
  Mo: 1,
  Tu: 2,
  We: 3,
  Th: 4,
  Fr: 5,
  Sa: 6,
};
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const EventSessionsManager: React.FC<EventSessionsManagerProps> = ({
  sessions,
  onAdd,
  onRemove,
  onUpdate,
  onRecurrenceChange,
}) => {
  // ── per-session inline validation ──────────────────────────────────────────
  const validateSession = (session: EventSession): string | null => {
    if (!session.date) return null;
    if (!session.startTime || !session.endTime) return null;

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const sessionDate = new Date(session.date);
    sessionDate.setHours(0, 0, 0, 0);

    if (sessionDate < now) return 'Session date cannot be in the past';

    if (sessionDate.getTime() === now.getTime()) {
      const [h, m] = session.startTime.split(':').map(Number);
      const startMins = h * 60 + m;
      const nowMins = new Date().getHours() * 60 + new Date().getMinutes();
      if (startMins <= nowMins) return 'Start time cannot be in the past';
    }

    const endDate = session.endDate ?? session.date;
    const [sh, sm] = session.startTime.split(':').map(Number);
    const [eh, em] = session.endTime.split(':').map(Number);

    const startDT = new Date(session.date);
    startDT.setHours(sh, sm, 0, 0);
    const endDT = new Date(endDate);
    endDT.setHours(eh, em, 0, 0);

    if (endDT <= startDT) return 'End date/time must be after start date/time';
    return null;
  };

  // ── recurring dialog state ─────────────────────────────────────────────────
  const [isRecurring, setIsRecurring] = React.useState(false);
  const [showRecurringDialog, setShowRecurringDialog] = React.useState(false);

  const [recurringFrequency, setRecurringFrequency] = React.useState<
    'daily' | 'weekly' | 'monthly'
  >('daily');
  const [recurringInterval, setRecurringInterval] = React.useState(1);
  const [recurringDays, setRecurringDays] = React.useState<string[]>([]);
  const [recurringDayOfMonth, setRecurringDayOfMonth] = React.useState(1);

  // Date & time for the recurrence rule
  const [recurringStartDate, setRecurringStartDate] = React.useState<Date | undefined>(undefined);
  const [recurringEndDate, setRecurringEndDate] = React.useState<Date | undefined>(undefined);
  const [recurringStartTime, setRecurringStartTime] = React.useState('09:00');
  const [recurringEndTime, setRecurringEndTime] = React.useState('10:00');
  const [recurringOccurrences, setRecurringOccurrences] = React.useState(1);

  // Pre-fill start date from first valid session when dialog opens
  const openRecurringDialog = () => {
    if (!recurringStartDate) {
      const firstWithDate = sessions.find(s => s.date);
      if (firstWithDate?.date) setRecurringStartDate(firstWithDate.date);
      if (firstWithDate?.startTime) setRecurringStartTime(firstWithDate.startTime);
      if (firstWithDate?.endTime) setRecurringEndTime(firstWithDate.endTime);
    }
    setShowRecurringDialog(true);
  };

  const toggleRecurringDay = (day: string) => {
    setRecurringDays(prev => (prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]));
  };

  // Validation for the dialog save button
  const dialogIsValid = React.useMemo(() => {
    if (!recurringStartDate) return false;
    if (!recurringStartTime || !recurringEndTime) return false;
    if (recurringOccurrences < 1) return false;
    if (recurringFrequency === 'weekly' && recurringDays.length === 0) return false;

    const [sh, sm] = recurringStartTime.split(':').map(Number);
    const [eh, em] = recurringEndTime.split(':').map(Number);

    // If end date is same as start date (or no end date), end time must be after start time
    const endDateIsSameOrBefore =
      !recurringEndDate || recurringEndDate.toDateString() === recurringStartDate.toDateString();

    if (endDateIsSameOrBefore && eh * 60 + em <= sh * 60 + sm) return false;

    return true;
  }, [
    recurringStartDate,
    recurringEndDate,
    recurringStartTime,
    recurringEndTime,
    recurringOccurrences,
    recurringFrequency,
    recurringDays,
  ]);

  const buildRule = (): RecurrenceRule => {
    const base: RecurrenceRule = {
      type: recurringFrequency,
      interval: recurringInterval,
      startDate: recurringStartDate!.toISOString().slice(0, 10),
      endDate: recurringEndDate ? recurringEndDate.toISOString().slice(0, 10) : undefined,
      startTime: recurringStartTime,
      endTime: recurringEndTime,
      occurrences: recurringOccurrences,
    };
    if (recurringFrequency === 'weekly') {
      base.daysOfWeek = recurringDays.map(d => DAY_MAP[d]).filter(n => n !== undefined);
    }
    if (recurringFrequency === 'monthly') {
      base.dayOfMonth = recurringDayOfMonth;
    }
    return base;
  };

  const handleSaveRecurring = () => {
    if (!dialogIsValid) return;
    const rule = buildRule();
    setIsRecurring(true);
    setShowRecurringDialog(false);
    onRecurrenceChange?.(rule);
  };

  const handleCancelRecurring = () => {
    if (!isRecurring) {
      // full reset only if user never saved a rule before
      setRecurringInterval(1);
      setRecurringFrequency('weekly');
      setRecurringDays([]);
      setRecurringDayOfMonth(1);
      setRecurringStartDate(undefined);
      setRecurringEndDate(undefined);
      setRecurringStartTime('09:00');
      setRecurringEndTime('10:00');
      setRecurringOccurrences(8);
      onRecurrenceChange?.(null);
    }
    setShowRecurringDialog(false);
  };

  const handleRemoveRecurring = () => {
    setIsRecurring(false);
    setRecurringInterval(1);
    setRecurringFrequency('weekly');
    setRecurringDays([]);
    setRecurringDayOfMonth(1);
    setRecurringStartDate(undefined);
    setRecurringEndDate(undefined);
    setRecurringStartTime('09:00');
    setRecurringEndTime('10:00');
    setRecurringOccurrences(8);
    onRecurrenceChange?.(null);
  };

  // Derived: is the end date actually the next day (or later) relative to start?
  const isOvernightSeries = React.useMemo(() => {
    if (!recurringEndDate || !recurringStartDate) return false;
    return recurringEndDate.toDateString() !== recurringStartDate.toDateString();
  }, [recurringStartDate, recurringEndDate]);

  // Derived: end time validation only applies when end date is same day
  const endTimeBeforeStart = React.useMemo(() => {
    if (!recurringStartTime || !recurringEndTime) return false;
    const endDateIsSameOrBefore =
      !recurringEndDate ||
      (recurringStartDate && recurringEndDate.toDateString() === recurringStartDate.toDateString());
    if (!endDateIsSameOrBefore) return false;
    const [sh, sm] = recurringStartTime.split(':').map(Number);
    const [eh, em] = recurringEndTime.split(':').map(Number);
    return eh * 60 + em <= sh * 60 + sm;
  }, [recurringStartTime, recurringEndTime, recurringStartDate, recurringEndDate]);

  const recurringSummary = React.useMemo(() => {
    if (!isRecurring || !recurringStartDate) return null;
    const freqLabel =
      recurringFrequency === 'daily'
        ? recurringInterval === 1
          ? 'Every day'
          : `Every ${recurringInterval} days`
        : recurringFrequency === 'weekly'
          ? recurringInterval === 1
            ? `Every week on ${recurringDays.join(', ')}`
            : `Every ${recurringInterval} weeks on ${recurringDays.join(', ')}`
          : recurringInterval === 1
            ? `Monthly on day ${recurringDayOfMonth}`
            : `Every ${recurringInterval} months on day ${recurringDayOfMonth}`;

    const overnightNote = isOvernightSeries ? ' · overnight sessions' : '';

    return `${freqLabel} · ${recurringOccurrences} sessions · starts ${format(recurringStartDate, 'PPP')}${overnightNote}`;
  }, [
    isRecurring,
    recurringFrequency,
    recurringInterval,
    recurringDays,
    recurringDayOfMonth,
    recurringOccurrences,
    recurringStartDate,
    isOvernightSeries,
  ]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Event Date *</CardTitle>
        <CardDescription>Add one or more date/time sessions for your event</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {isRecurring && recurringSummary && (
          <div className="flex items-start justify-between gap-3 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-md">
            <div className="flex items-start gap-2">
              <Repeat className="h-4 w-4 text-emerald-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                  Recurring series configured
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{recurringSummary}</p>
              </div>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs"
                onClick={openRecurringDialog}
              >
                Edit
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-destructive hover:text-destructive"
                onClick={handleRemoveRecurring}
              >
                Remove
              </Button>
            </div>
          </div>
        )}

        {/* ── Manual sessions (hidden when a recurrence rule is active) ────── */}
        {!isRecurring &&
          sessions.map((session, index) => {
            const validationError = validateSession(session);
            const hasError = validationError !== null;
            const effectiveEndDate = session.endDate ?? session.date;

            return (
              <Card key={session.id} className={cn('relative', hasError && 'border-destructive')}>
                <CardContent className="p-4">
                  {sessions.length > 1 && (
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm font-medium">Session {index + 1}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemove(session.id)}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  <div className="space-y-4">
                    {/* Start row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col space-y-2">
                        <label className="text-sm font-medium">Start Date *</label>
                        {/* FIX: modal={true} on Popover so calendar opens correctly outside Dialog */}
                        <Popover modal={true}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                'w-full pl-3 text-left font-normal',
                                !session.date && 'text-muted-foreground'
                              )}
                            >
                              {session.date ? (
                                format(session.date, 'PPP')
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 z-[9999]" align="start">
                            <Calendar
                              mode="single"
                              selected={session.date}
                              onSelect={date => {
                                onUpdate(session.id, 'date', date);
                                if (!session.endDate) {
                                  onUpdate(session.id, 'endDate', date);
                                }
                              }}
                              disabled={date => date < new Date() || date < new Date('1900-01-01')}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>

                      <div className="flex flex-col space-y-2">
                        <label className="text-sm font-medium">Start Time *</label>
                        <TimeInput
                          value={session.startTime}
                          onChange={val => onUpdate(session.id, 'startTime', val)}
                        />
                      </div>
                    </div>

                    {/* End row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex flex-col space-y-2">
                        <label className="text-sm font-medium">End Date *</label>
                        {/* FIX: modal={true} on Popover */}
                        <Popover modal={true}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                'w-full pl-3 text-left font-normal',
                                !effectiveEndDate && 'text-muted-foreground'
                              )}
                            >
                              {effectiveEndDate ? (
                                format(effectiveEndDate, 'PPP')
                              ) : (
                                <span>Pick a date</span>
                              )}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 z-[9999]" align="start">
                            <Calendar
                              mode="single"
                              selected={effectiveEndDate}
                              onSelect={date => onUpdate(session.id, 'endDate', date)}
                              disabled={date =>
                                (session.date ? date < session.date : date < new Date()) ||
                                date < new Date('1900-01-01')
                              }
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>

                      <div className="flex flex-col space-y-2">
                        <label className="text-sm font-medium">End Time *</label>
                        <TimeInput
                          value={session.endTime}
                          onChange={val => onUpdate(session.id, 'endTime', val)}
                        />
                      </div>
                    </div>

                    {/* Next-day hint */}
                    {effectiveEndDate &&
                      session.date &&
                      effectiveEndDate.toDateString() !== session.date.toDateString() && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                          <CalendarIcon className="h-3 w-3" />
                          This event runs into{' '}
                          <span className="font-medium">{format(effectiveEndDate, 'PPP')}</span>
                        </p>
                      )}

                    {hasError && (
                      <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                        <AlertCircle className="h-4 w-4 text-destructive flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-destructive">{validationError}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}

        {/* ── Action buttons ───────────────────────────────────────────────── */}
        <div className="flex gap-3">
          {!isRecurring && (
            <Button type="button" variant="outline" onClick={onAdd} className="flex-1">
              <Plus className="h-4 w-4 mr-2" />
              Add Another Session
            </Button>
          )}
          <Button
            type="button"
            variant={isRecurring ? 'default' : 'outline'}
            onClick={openRecurringDialog}
            className="flex-1"
          >
            <Repeat className="h-4 w-4 mr-2" />
            {isRecurring ? 'Edit Recurring Series' : 'Set as Recurring'}
          </Button>
        </div>

        {/* ── Recurring dialog ─────────────────────────────────────────────── */}
        {/*
          FIX 1: modal={false} on Dialog so nested Popovers and Selects
          are not blocked by the Dialog's focus trap / pointer-event overlay.
        */}
        <Dialog open={showRecurringDialog} onOpenChange={setShowRecurringDialog} modal={false}>
          <DialogContent className="max-h-[90vh] overflow-y-auto overflow-visible">
            <DialogHeader>
              <DialogTitle>Recurring Series</DialogTitle>
              <DialogDescription>
                Configure the cadence, timing, and length of your event series.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-2">
              {/* ── Frequency ─────────────────────────────────────────────── */}
              <div className="space-y-3">
                <h4 className="text-sm font-medium">Repeats</h4>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Every</span>
                  <div className="flex items-center gap-3">
                    {/* interval spinner */}
                    <div className="relative flex items-center">
                      <Input
                        type="number"
                        min={1}
                        max={99}
                        value={recurringInterval}
                        onChange={e =>
                          setRecurringInterval(Math.max(1, parseInt(e.target.value) || 1))
                        }
                        className="w-16 text-center pr-6"
                      />
                      <div className="absolute right-1 flex flex-col">
                        <button
                          type="button"
                          onClick={() => setRecurringInterval(prev => prev + 1)}
                          className="h-4 w-4 flex items-center justify-center text-muted-foreground hover:text-foreground"
                        >
                          <ChevronUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRecurringInterval(prev => Math.max(1, prev - 1))}
                          className="h-4 w-4 flex items-center justify-center text-muted-foreground hover:text-foreground"
                        >
                          <ChevronDown className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    {/*
                      FIX 2: SelectContent gets z-[9999] so it renders above
                      the Dialog overlay when modal={false} is set on Dialog.
                    */}
                    <Select
                      value={recurringFrequency}
                      onValueChange={v =>
                        setRecurringFrequency(v as 'daily' | 'weekly' | 'monthly')
                      }
                    >
                      <SelectTrigger className="w-28">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="z-[9999]">
                        <SelectItem value="daily">day</SelectItem>
                        <SelectItem value="weekly">week</SelectItem>
                        <SelectItem value="monthly">month</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Weekly — day-of-week picker */}
                {recurringFrequency === 'weekly' && (
                  <div className="space-y-2">
                    <span className="text-sm text-muted-foreground">On</span>
                    <div className="flex gap-2 flex-wrap">
                      {DAYS.map(day => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleRecurringDay(day)}
                          className={cn(
                            'h-10 w-10 rounded-lg text-sm font-medium transition-colors border',
                            recurringDays.includes(day)
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-muted text-muted-foreground border-border hover:bg-accent'
                          )}
                        >
                          {day}
                        </button>
                      ))}
                    </div>
                    {recurringDays.length === 0 && (
                      <p className="text-xs text-destructive">Select at least one day</p>
                    )}
                  </div>
                )}

                {/* Monthly — day-of-month picker */}
                {recurringFrequency === 'monthly' && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">On day</span>
                    <div className="relative flex items-center">
                      <Input
                        type="number"
                        min={1}
                        max={31}
                        value={recurringDayOfMonth}
                        onChange={e =>
                          setRecurringDayOfMonth(
                            Math.min(31, Math.max(1, parseInt(e.target.value) || 1))
                          )
                        }
                        className="w-20 text-center pr-6"
                      />
                      <div className="absolute right-1 flex flex-col">
                        <button
                          type="button"
                          onClick={() => setRecurringDayOfMonth(prev => Math.min(31, prev + 1))}
                          className="h-4 w-4 flex items-center justify-center text-muted-foreground hover:text-foreground"
                        >
                          <ChevronUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRecurringDayOfMonth(prev => Math.max(1, prev - 1))}
                          className="h-4 w-4 flex items-center justify-center text-muted-foreground hover:text-foreground"
                        >
                          <ChevronDown className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ── Start date ────────────────────────────────────────────── */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Start date <span className="text-destructive">*</span>
                </label>
                {/* FIX 3: modal={true} on Popover inside Dialog so calendar portal
                    renders correctly and isn't blocked by the Dialog overlay */}
                <Popover modal={true}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full pl-3 text-left font-normal',
                        !recurringStartDate && 'text-muted-foreground'
                      )}
                    >
                      {recurringStartDate ? (
                        format(recurringStartDate, 'PPP')
                      ) : (
                        <span>Pick a start date</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 z-[9999]" align="start">
                    <Calendar
                      mode="single"
                      selected={recurringStartDate}
                      onSelect={date => {
                        setRecurringStartDate(date);
                        // Clear end date if it's now before the new start date
                        if (date && recurringEndDate && recurringEndDate < date) {
                          setRecurringEndDate(undefined);
                        }
                      }}
                      disabled={date => date < new Date() || date < new Date('1900-01-01')}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* ── End date (optional — for overnight sessions) ──────────── */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">End date</label>
                <div className="flex gap-2">
                  {/* FIX 4: modal={true} on Popover inside Dialog */}
                  <Popover modal={true}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          'flex-1 pl-3 text-left font-normal',
                          !recurringEndDate && 'text-muted-foreground'
                        )}
                      >
                        {recurringEndDate ? (
                          format(recurringEndDate, 'PPP')
                        ) : (
                          <span>Pick a end date</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 z-[9999]" align="start">
                      <Calendar
                        mode="single"
                        selected={recurringEndDate}
                        onSelect={setRecurringEndDate}
                        disabled={date =>
                          (recurringStartDate ? date < recurringStartDate : date < new Date()) ||
                          date < new Date('1900-01-01')
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {recurringEndDate && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setRecurringEndDate(undefined)}
                      className="h-10 w-10 p-0 text-muted-foreground hover:text-destructive flex-shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                {isOvernightSeries && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <CalendarIcon className="h-3 w-3" />
                    Each session will end on the <span className="font-medium">
                      following day
                    </span>{' '}
                    relative to its start date
                  </p>
                )}
              </div>

              {/* ── Start & end time ──────────────────────────────────────── */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Start time <span className="text-destructive">*</span>
                  </label>
                  <TimeInput value={recurringStartTime} onChange={setRecurringStartTime} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    End time <span className="text-destructive">*</span>
                  </label>
                  <TimeInput value={recurringEndTime} onChange={setRecurringEndTime} />
                </div>
              </div>

              {/* end-before-start warning (only relevant when same day) */}
              {endTimeBeforeStart && (
                <div className="flex items-center gap-2 text-destructive text-sm">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  End time must be after start time
                </div>
              )}

              {/* ── Occurrence count ──────────────────────────────────────── */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Hash className="h-4 w-4 text-muted-foreground" />
                  Number of sessions <span className="text-destructive">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <div className="relative flex items-center">
                    <Input
                      type="number"
                      min={1}
                      max={365}
                      value={recurringOccurrences}
                      onChange={e =>
                        setRecurringOccurrences(
                          Math.min(365, Math.max(1, parseInt(e.target.value) || 1))
                        )
                      }
                      className="w-20 text-center pr-6"
                    />
                    <div className="absolute right-1 flex flex-col">
                      <button
                        type="button"
                        onClick={() => setRecurringOccurrences(prev => Math.min(365, prev + 1))}
                        className="h-4 w-4 flex items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        <ChevronUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setRecurringOccurrences(prev => Math.max(1, prev - 1))}
                        className="h-4 w-4 flex items-center justify-center text-muted-foreground hover:text-foreground"
                      >
                        <ChevronDown className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">sessions (max 365)</span>
                </div>
              </div>

              {/* ── Actions ───────────────────────────────────────────────── */}
              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancelRecurring}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleSaveRecurring}
                  className="flex-1"
                  disabled={!dialogIsValid}
                >
                  Save Series
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default EventSessionsManager;
