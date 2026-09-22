'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { format, addDays, startOfDay } from 'date-fns';
import { z } from 'zod';
import { Calendar as CalendarComponent } from '@/components/ui/Calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Separator } from '@/components/ui/Separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Alert, AlertDescription } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';

import { useAuth } from '@/contexts/AuthContext';
import {
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Clock,
  DollarSign,
  Calendar,
  Copy,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import {
  useTalentSession,
  type TalentAvailabilityWindow,
  type DateOverrideEntry,
} from '@/hooks/useTalentSession';
import { useToast } from '@/contexts/ToastContext';

// ─── Validation schemas ────────────────────────────────────────────────────────

const timeSlotSchema = z.object({
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format'),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format'),
  enabled: z.boolean(),
});

const pricingSchema = z.object({
  duration: z.number().min(15, 'Min 15 min').max(240, 'Max 240 min'),
  price: z.number().min(1, 'Price must be at least $1').max(10000, 'Max $10,000'),
});

// ─── Types ─────────────────────────────────────────────────────────────────────

interface TimeSlot {
  id: string;
  day: string;
  dayIndex: number;
  startTime: string;
  endTime: string;
  enabled: boolean;
}

interface PricingTier {
  id: string;
  duration: number;
  price: number;
}

interface DailyTimeSlot {
  startTime: string;
  endTime: string;
}

interface DailyAvailability {
  [date: string]: DailyTimeSlot[];
}

// ─── Day config (JS: 0=Sun … 6=Sat) ──────────────────────────────────────────

const DAY_CONFIG = [
  { label: 'Sunday', dayIndex: 0 },
  { label: 'Monday', dayIndex: 1 },
  { label: 'Tuesday', dayIndex: 2 },
  { label: 'Wednesday', dayIndex: 3 },
  { label: 'Thursday', dayIndex: 4 },
  { label: 'Friday', dayIndex: 5 },
  { label: 'Saturday', dayIndex: 6 },
];

// ─── Transform helpers ─────────────────────────────────────────────────────────

function timeSlotsToWindows(
  timeSlots: TimeSlot[],
  pricingTiers: PricingTier[],
  timezone: string
): TalentAvailabilityWindow[] {
  const durations = pricingTiers.map(t => t.duration);
  const enabledSlots = timeSlots.filter(s => s.enabled);
  const groups: Record<string, { startTime: string; endTime: string; dayIndexes: number[] }> = {};

  for (const slot of enabledSlots) {
    const key = `${slot.startTime}|${slot.endTime}`;
    if (!groups[key])
      groups[key] = { startTime: slot.startTime, endTime: slot.endTime, dayIndexes: [] };
    groups[key].dayIndexes.push(slot.dayIndex);
  }

  return Object.values(groups).map(g => ({
    dayOfWeek: g.dayIndexes,
    startTime: g.startTime,
    endTime: g.endTime,
    timezone,
    durations,
    priceOverrides: {},
    blockedDates: [],
    isActive: true,
  }));
}

function windowsToTimeSlots(windows: TalentAvailabilityWindow[]): TimeSlot[] {
  const defaults: TimeSlot[] = DAY_CONFIG.map(d => ({
    id: String(d.dayIndex),
    day: d.label,
    dayIndex: d.dayIndex,
    startTime: '09:00',
    endTime: '17:00',
    enabled: false,
  }));

  for (const win of windows) {
    for (const dayIndex of win.dayOfWeek) {
      const slot = defaults.find(s => s.dayIndex === dayIndex);
      if (slot) {
        slot.startTime = win.startTime;
        slot.endTime = win.endTime;
        slot.enabled = true;
      }
    }
  }

  return [...defaults.filter(d => d.dayIndex >= 1), ...defaults.filter(d => d.dayIndex === 0)];
}

function pricingTiersToRates(tiers: PricingTier[]): Record<string, number> {
  return Object.fromEntries(tiers.map(t => [String(t.duration), t.price]));
}

function ratesToPricingTiers(rates: Record<string, number>): PricingTier[] {
  return Object.entries(rates)
    .map(([duration, price], i) => ({ id: String(i + 1), duration: Number(duration), price }))
    .sort((a, b) => a.duration - b.duration);
}

function dailyAvailabilityToOverrides(daily: DailyAvailability): DateOverrideEntry[] {
  return Object.entries(daily).map(([date, slots]) => ({
    date,
    isBlocked: false,
    slots: slots.map(s => ({ startTime: s.startTime, endTime: s.endTime })),
  }));
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function ManageSchedule() {
  const router = useRouter();
  const { success: toastSuccess, error: toastError } = useToast();
  const { user } = useAuth();
  const { getMyProfile, getMyAvailability, getMyDateOverrides, saveSchedule } = useTalentSession();

  // ── UI state ───────────────────────────────────────────────────────────────
  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [timezone, setTimezone] = useState('America/New_York');

  // ── Onboarding state (STEP A) ──────────────────────────────────────────────
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('');

  // ── Schedule state ─────────────────────────────────────────────────────────
  const [isAvailable, setIsAvailable] = useState(true);

  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>(
    DAY_CONFIG.map(d => ({
      id: String(d.dayIndex),
      day: d.label,
      dayIndex: d.dayIndex,
      startTime: d.dayIndex >= 1 && d.dayIndex <= 5 ? '09:00' : '10:00',
      endTime: d.dayIndex >= 1 && d.dayIndex <= 5 ? '17:00' : '14:00',
      enabled: d.dayIndex >= 1 && d.dayIndex <= 5,
    }))
  );

  const [pricingTiers, setPricingTiers] = useState<PricingTier[]>([
    { id: '1', duration: 15, price: 25 },
    { id: '2', duration: 30, price: 50 },
    { id: '3', duration: 45, price: 70 },
    { id: '4', duration: 60, price: 90 },
  ]);

  const [dailyAvailability, setDailyAvailability] = useState<DailyAvailability>({});
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [editingSlots, setEditingSlots] = useState<DailyTimeSlot[]>([
    { startTime: '09:00', endTime: '17:00' },
  ]);
  const [isDuplicateDialogOpen, setIsDuplicateDialogOpen] = useState(false);
  const [selectedDuplicateDates, setSelectedDuplicateDates] = useState<Date[]>([]);

  const today = startOfDay(new Date());
  const maxDate = addDays(today, 90);

  // ── Load on mount (STEP B) ─────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      setPageLoading(true);
      setLoadError(null);
      try {
        const [profile, windows, dateOverridesMap] = await Promise.all([
          getMyProfile().catch(() => null), // null = no profile yet
          getMyAvailability().catch(() => []),
          getMyDateOverrides().catch(() => ({})),
        ]);

        if (!profile) {
          // First-time user — show the onboarding step, skip loading schedule data
          setIsFirstTime(true);
          return;
        }

        // Existing talent — seed UI from real data
        setIsAvailable(profile.isActive ?? true);
        if (Object.keys(profile.rates ?? {}).length > 0) {
          setPricingTiers(ratesToPricingTiers(profile.rates));
        }

        if (windows && windows.length > 0) {
          setTimeSlots(windowsToTimeSlots(windows));
          if (windows[0].timezone) setTimezone(windows[0].timezone);
        }

        if (dateOverridesMap && Object.keys(dateOverridesMap).length > 0) {
          const rebuilt: DailyAvailability = {};
          for (const [date, entry] of Object.entries(dateOverridesMap)) {
            if (!entry.isBlocked) {
              rebuilt[date] = entry.slots.map(s => ({
                startTime: s.startTime,
                endTime: s.endTime,
              }));
            }
          }
          setDailyAvailability(rebuilt);
        }
      } catch (err) {
        setLoadError('Failed to load your schedule. Please refresh the page.');
        console.error('ManageSchedule load error:', err);
      } finally {
        setPageLoading(false);
      }
    };
    load();
  }, []);

  // ── Weekly schedule handlers ───────────────────────────────────────────────
  const handleToggleDay = (id: string) =>
    setTimeSlots(prev => prev.map(s => (s.id === id ? { ...s, enabled: !s.enabled } : s)));

  const handleTimeChange = (id: string, field: 'startTime' | 'endTime', value: string) =>
    setTimeSlots(prev => prev.map(s => (s.id === id ? { ...s, [field]: value } : s)));

  // ── Pricing handlers ───────────────────────────────────────────────────────
  const handleAddPricingTier = () => {
    if (pricingTiers.length >= 4) return;
    setPricingTiers(prev => [...prev, { id: Date.now().toString(), duration: 30, price: 50 }]);
  };

  const handleRemovePricingTier = (id: string) => {
    if (pricingTiers.length <= 1) {
      toastError('Cannot remove', 'You need at least one pricing tier.');
      return;
    }
    setPricingTiers(prev => prev.filter(t => t.id !== id));
  };

  const handlePricingChange = (id: string, field: 'duration' | 'price', value: string) => {
    const num = value === '' ? 0 : parseFloat(value);
    setPricingTiers(prev => prev.map(t => (t.id === id ? { ...t, [field]: num } : t)));
  };

  // ── Daily availability handlers ────────────────────────────────────────────
  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;
    const key = format(date, 'yyyy-MM-dd');
    setSelectedDate(date);
    setEditingSlots(
      dailyAvailability[key]
        ? [...dailyAvailability[key]]
        : [{ startTime: '09:00', endTime: '17:00' }]
    );
  };

  const handleAddSlot = () =>
    setEditingSlots(prev => [...prev, { startTime: '09:00', endTime: '17:00' }]);

  const handleRemoveSlot = (index: number) => {
    if (editingSlots.length <= 1) {
      toastError('Cannot remove', 'You need at least one time slot.');
      return;
    }
    setEditingSlots(prev => prev.filter((_, i) => i !== index));
  };

  const handleSlotTimeChange = (index: number, field: 'startTime' | 'endTime', value: string) => {
    setEditingSlots(prev => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleSaveDailyAvailability = () => {
    if (!selectedDate) return;
    for (const slot of editingSlots) {
      if (new Date(`2000-01-01T${slot.startTime}`) >= new Date(`2000-01-01T${slot.endTime}`)) {
        toastError('Invalid time range', 'Start must be before end.');
        return;
      }
    }
    const key = format(selectedDate, 'yyyy-MM-dd');
    setDailyAvailability(prev => ({ ...prev, [key]: [...editingSlots] }));
    toastSuccess('Saved for this date', format(selectedDate, 'MMM d, yyyy'));
  };

  const handleClearDailyAvailability = () => {
    if (!selectedDate) return;
    const key = format(selectedDate, 'yyyy-MM-dd');
    setDailyAvailability(prev => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setEditingSlots([{ startTime: '09:00', endTime: '17:00' }]);
    toastSuccess('Cleared', `${format(selectedDate, 'MMM d, yyyy')} will use weekly schedule.`);
  };

  const handleConfirmDuplicate = () => {
    if (selectedDuplicateDates.length === 0) return;
    const next = { ...dailyAvailability };
    selectedDuplicateDates.forEach(d => {
      next[format(d, 'yyyy-MM-dd')] = [...editingSlots];
    });
    setDailyAvailability(next);
    setIsDuplicateDialogOpen(false);
    setSelectedDuplicateDates([]);
    toastSuccess('Duplicated', `Applied to ${selectedDuplicateDates.length} date(s).`);
  };

  // ── Main save (STEP C) ─────────────────────────────────────────────────────
  const validateAndSave = useCallback(async () => {
    setSaveError(null);
    setSaveSuccess(false);

    // Validate weekly slots
    for (const slot of timeSlots) {
      if (!slot.enabled) continue;
      try {
        timeSlotSchema.parse(slot);
      } catch {
        setSaveError(`${slot.day}: invalid time format.`);
        return;
      }
      if (new Date(`2000-01-01T${slot.startTime}`) >= new Date(`2000-01-01T${slot.endTime}`)) {
        setSaveError(`${slot.day}: start time must be before end time.`);
        return;
      }
    }

    // Validate pricing tiers
    for (const tier of pricingTiers) {
      try {
        pricingSchema.parse(tier);
      } catch (err) {
        if (err instanceof z.ZodError) {
          setSaveError(`Pricing (${tier.duration} min): ${err.issues[0].message}`);
          return;
        }
      }
    }

    // Duplicate durations
    const durations = pricingTiers.map(t => t.duration);
    if (new Set(durations).size !== durations.length) {
      setSaveError('Each pricing tier must have a unique duration.');
      return;
    }

    // At least one day enabled
    if (!timeSlots.some(s => s.enabled)) {
      setSaveError('Please enable at least one day of availability.');
      return;
    }

    // Build API payload
    const rates = pricingTiersToRates(pricingTiers);
    const windows = timeSlotsToWindows(timeSlots, pricingTiers, timezone);
    console.log('windows to save:', JSON.stringify(windows, null, 2));
    const dateOverrides = dailyAvailabilityToOverrides(dailyAvailability);

    setSaving(true);
    try {
      await saveSchedule({
        isActive: isAvailable,
        rates,
        windows,
        dateOverrides,
        ...(isFirstTime && { title: newTitle.trim(), category: newCategory }),
      });

      setSaveSuccess(true);
      toastSuccess('Schedule saved!', 'Your availability and pricing have been updated.');

      setTimeout(() => {
        router.push(`/profile/${user?.username ?? ''}`);
      }, 1500);
    } catch (err) {
      const msg = (err as Error).message ?? 'Failed to save. Please try again.';
      setSaveError(msg);
      toastError('Save failed', msg);
    } finally {
      setSaving(false);
    }
  }, [
    timeSlots,
    pricingTiers,
    dailyAvailability,
    isAvailable,
    timezone,
    isFirstTime,
    newTitle,
    newCategory,
    saveSchedule,
    router,
    user,
    toastSuccess,
    toastError,
  ]);

  // ─────────────────────────────────────────────────────────────────────────
  // Loading / error states
  // ─────────────────────────────────────────────────────────────────────────

  if (pageLoading) {
    return (
      <div className="max-w-4xl mx-auto flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground text-sm">Loading your schedule...</p>
      </div>
    );
  }

  if (isFirstTime && !onboardingDone) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push(`/profile/${user?.username ?? ''}`)}
            className="mb-4 gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Profile
          </Button>
          <h1 className="text-3xl font-bold mb-2">Become a Talent</h1>
          <p className="text-muted-foreground">
            Set up your public talent profile so fans can discover and book 1:1 sessions with you.
            You can update your bio and intro video anytime from Edit About Me.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your expertise</CardTitle>
            <CardDescription>
              This is how you&rsquo;ll appear on the Discover Talent page.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="new-title">
                Title / Expertise <span className="text-destructive">*</span>
              </Label>
              <Input
                id="new-title"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value.slice(0, 100))}
                placeholder="e.g. Grammy-Nominated Vocal Coach · Music Producer"
              />
              <p className="text-xs text-muted-foreground">
                {newTitle.length}/100 — be specific, this is your headline on the discovery page
              </p>
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label>
                Category <span className="text-destructive">*</span>
              </Label>
              <p className="text-xs text-muted-foreground mb-2">
                Choose the category you&rsquo;ll be listed under
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'Music', emoji: '🎵' },
                  { id: 'Business', emoji: '💼' },
                  { id: 'Fitness', emoji: '💪' },
                  { id: 'Art', emoji: '🎨' },
                  { id: 'Tech', emoji: '💻' },
                  { id: 'Fashion', emoji: '👗' },
                  { id: 'Sports', emoji: '🏆' },
                  { id: 'Wellness', emoji: '🧘' },
                  { id: 'Finance', emoji: '📈' },
                  { id: 'Other', emoji: '✨' },
                ].map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setNewCategory(cat.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-all ${
                      newCategory === cat.id
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background border-input hover:bg-accent'
                    }`}
                  >
                    <span>{cat.emoji}</span>
                    {cat.id}
                  </button>
                ))}
              </div>
            </div>

            <Button
              className="w-full mt-2"
              disabled={!newTitle.trim() || !newCategory}
              onClick={() => setOnboardingDone(true)}
            >
              Continue to Schedule Setup →
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  if (loadError) {
    return (
      <div className="max-w-4xl mx-auto py-12">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
        <Button className="mt-4" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => router.push(`/profile/${user?.username ?? ''}`)}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Profile
        </Button>
      </div>

      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Manage Schedule</h1>
        <p className="text-muted-foreground">
          Set your availability and pricing for 1:1 video chat sessions
        </p>
      </div>

      {/* Save error banner */}
      {saveError && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{saveError}</AlertDescription>
        </Alert>
      )}

      {/* Save success banner */}
      {saveSuccess && (
        <Alert className="mb-6 border-green-500/50 bg-green-500/10">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-700">
            Schedule saved! Redirecting to your profile...
          </AlertDescription>
        </Alert>
      )}

      {/* Accept Bookings Toggle */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg mb-1">Accept Bookings</h3>
              <p className="text-sm text-muted-foreground">
                Enable or disable all 1:1 video session bookings
              </p>
            </div>
            <Switch
              checked={isAvailable}
              onCheckedChange={val => {
                setIsAvailable(val);
                setSaveError(null);
              }}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 mb-6">
        {/* Weekly Schedule */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Weekly Schedule
            </CardTitle>
            <CardDescription>Recurring availability for each day of the week</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {timeSlots.map(slot => (
              <div key={slot.id} className="flex items-center gap-3">
                <Switch
                  checked={slot.enabled}
                  onCheckedChange={() => {
                    handleToggleDay(slot.id);
                    setSaveError(null);
                  }}
                  disabled={!isAvailable}
                />
                <span
                  className={cn(
                    'w-24 text-sm font-medium',
                    !slot.enabled && 'text-muted-foreground'
                  )}
                >
                  {slot.day.slice(0, 3)}
                </span>
                <Input
                  type="time"
                  value={slot.startTime}
                  onChange={e => {
                    handleTimeChange(slot.id, 'startTime', e.target.value);
                    setSaveError(null);
                  }}
                  disabled={!slot.enabled || !isAvailable}
                  className="w-28 text-xs"
                />
                <span className="text-muted-foreground text-xs">–</span>
                <Input
                  type="time"
                  value={slot.endTime}
                  onChange={e => {
                    handleTimeChange(slot.id, 'endTime', e.target.value);
                    setSaveError(null);
                  }}
                  disabled={!slot.enabled || !isAvailable}
                  className="w-28 text-xs"
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Calendar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Daily Availability (90 Days)
            </CardTitle>
            <CardDescription>Click a date to set custom hours for that day</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <CalendarComponent
              mode="single"
              selected={selectedDate}
              onSelect={handleDateSelect}
              disabled={date => date < today || date > maxDate}
              modifiers={{
                customAvailability: date => !!dailyAvailability[format(date, 'yyyy-MM-dd')],
              }}
              modifiersStyles={{
                customAvailability: {
                  fontWeight: 'bold',
                  border: '2px solid hsl(var(--primary))',
                  borderRadius: '0.375rem',
                },
              }}
              className="pointer-events-auto"
            />
          </CardContent>
        </Card>
      </div>

      {/* Date-specific editor */}
      {selectedDate && (
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  {format(selectedDate, 'EEEE, MMM d, yyyy')}
                </CardTitle>
                <CardDescription>Overrides weekly schedule for this date only</CardDescription>
              </div>
              {dailyAvailability[format(selectedDate, 'yyyy-MM-dd')] && (
                <Badge variant="secondary">Custom hours set</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {editingSlots.map((slot, index) => (
              <div key={index} className="flex items-center gap-3">
                <Input
                  type="time"
                  value={slot.startTime}
                  onChange={e => handleSlotTimeChange(index, 'startTime', e.target.value)}
                  disabled={!isAvailable}
                  className="w-32"
                />
                <span className="text-muted-foreground">–</span>
                <Input
                  type="time"
                  value={slot.endTime}
                  onChange={e => handleSlotTimeChange(index, 'endTime', e.target.value)}
                  disabled={!isAvailable}
                  className="w-32"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleRemoveSlot(index)}
                  disabled={editingSlots.length <= 1 || !isAvailable}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}

            <Button
              variant="outline"
              size="sm"
              onClick={handleAddSlot}
              disabled={!isAvailable}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Time Window
            </Button>

            <Separator />

            <div className="flex gap-2">
              {dailyAvailability[format(selectedDate, 'yyyy-MM-dd')] && (
                <Button
                  variant="destructive"
                  className="flex-1"
                  onClick={handleClearDailyAvailability}
                  disabled={!isAvailable}
                >
                  Clear for This Date
                </Button>
              )}
              <Button
                className="flex-1 gap-2"
                onClick={handleSaveDailyAvailability}
                disabled={!isAvailable}
              >
                <Save className="h-4 w-4" />
                Save for This Date
              </Button>
            </div>

            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={() => setIsDuplicateDialogOpen(true)}
              disabled={!isAvailable}
            >
              <Copy className="h-4 w-4" />
              Duplicate to Other Dates
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Pricing Tiers */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Pricing Tiers
          </CardTitle>
          <CardDescription>Set your rates for different session durations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {pricingTiers.map(tier => (
              <div key={tier.id} className="border rounded-lg p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{tier.duration} min</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => handleRemovePricingTier(tier.id)}
                    disabled={pricingTiers.length <= 1}
                  >
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </Button>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Duration (min)</Label>
                  <Input
                    type="number"
                    min={15}
                    max={240}
                    step={15}
                    value={tier.duration}
                    onChange={e => {
                      handlePricingChange(tier.id, 'duration', e.target.value);
                      setSaveError(null);
                    }}
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Price ($)</Label>
                  <Input
                    type="number"
                    min={1}
                    step={1}
                    value={tier.price}
                    onChange={e => {
                      handlePricingChange(tier.id, 'price', e.target.value);
                      setSaveError(null);
                    }}
                    className="h-8 text-sm"
                  />
                </div>
              </div>
            ))}
          </div>

          <Button
            variant="outline"
            className="w-full gap-2"
            onClick={handleAddPricingTier}
            disabled={pricingTiers.length >= 4}
          >
            <Plus className="h-4 w-4" />
            Add Pricing Tier {pricingTiers.length >= 4 && '(Maximum 4 reached)'}
          </Button>
        </CardContent>
      </Card>

      {/* Save / Cancel */}
      <div className="flex justify-end gap-3 pb-8">
        <Button variant="outline" onClick={() => router.push('/profile')} disabled={saving}>
          Cancel
        </Button>
        <Button
          onClick={validateAndSave}
          className="gap-2 min-w-[160px]"
          disabled={saving || saveSuccess}
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : saveSuccess ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              Saved!
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      {/* Duplicate Dialog */}
      <Dialog open={isDuplicateDialogOpen} onOpenChange={setIsDuplicateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Duplicate Availability</DialogTitle>
            <DialogDescription>
              Copy availability from {selectedDate && format(selectedDate, 'MMM d, yyyy')} to other
              dates
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <div className="mb-4">
              <p className="text-sm text-muted-foreground mb-2">Time slots to copy:</p>
              <div className="space-y-1 p-3 bg-muted rounded-md">
                {editingSlots.map((slot, i) => (
                  <div key={i} className="text-sm flex items-center gap-2">
                    <Clock className="h-3 w-3" />
                    <span>
                      {slot.startTime} – {slot.endTime}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <Separator className="my-4" />

            <div className="flex justify-center">
              <CalendarComponent
                mode="multiple"
                selected={selectedDuplicateDates}
                onSelect={dates => {
                  if (dates) setSelectedDuplicateDates(Array.isArray(dates) ? dates : [dates]);
                }}
                disabled={date => {
                  const key = format(date, 'yyyy-MM-dd');
                  const currentKey = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';
                  return date < today || date > maxDate || key === currentKey;
                }}
                className="pointer-events-auto"
              />
            </div>

            <p className="text-sm text-muted-foreground mt-4 text-center">
              {selectedDuplicateDates.length} date{selectedDuplicateDates.length !== 1 ? 's' : ''}{' '}
              selected
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setIsDuplicateDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmDuplicate} disabled={selectedDuplicateDates.length === 0}>
              Apply to {selectedDuplicateDates.length} Date
              {selectedDuplicateDates.length !== 1 ? 's' : ''}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// helper for cn (tailwind merge)
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
