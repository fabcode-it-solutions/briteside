/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

/**
 * src/components/talent/RescheduleModal.tsx
 *
 * Allows the booker to pick a new date + time for a pending or confirmed session.
 * Fetches available slots from the real API before showing the time picker.
 *
 * Usage:
 *   <RescheduleModal
 *     session={session}
 *     open={open}
 *     onOpenChange={setOpen}
 *     onRescheduled={() => { ... refetch sessions ... }}
 *   />
 */

import { useEffect, useState } from 'react';
import { CalendarDays, Clock, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useTalentSession, TalentSession, TimeSlot } from '@/hooks/useTalentSession';
import { useToast } from '@/contexts/ToastContext';

// ─── Date helpers ──────────────────────────────────────────────────────────────

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const toDateStr = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const formatDisplayDate = (dateStr: string) => {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatTime = (t: string) => {
  const [hh, mm] = t.split(':').map(Number);
  const ampm = hh >= 12 ? 'PM' : 'AM';
  const h = hh % 12 || 12;
  return `${h}:${String(mm).padStart(2, '0')} ${ampm}`;
};

// ─── Component ─────────────────────────────────────────────────────────────────

interface Props {
  session: TalentSession;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onRescheduled?: () => void;
}

export default function RescheduleModal({ session, open, onOpenChange, onRescheduled }: Props) {
  const { success: toastSuccess, error: toastError, warning: toastWarning } = useToast();
  const { getAvailableSlots, rescheduleSession } = useTalentSession();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // calendar state
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  // selection state
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Reset when modal opens
  useEffect(() => {
    if (open) {
      setSelectedDate(null);
      setSelectedTime(null);
      setSlots([]);
    }
  }, [open]);

  // Fetch slots when date changes
  useEffect(() => {
    if (!selectedDate) return;
    let cancelled = false;
    setLoadingSlots(true);
    setSelectedTime(null);
    setSlots([]);

    getAvailableSlots(session.talentProfileId, selectedDate, session.durationMins)
      .then(data => {
        if (!cancelled) setSlots(data.filter(s => s.available));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  // ── Calendar grid ─────────────────────────────────────────────────────────

  const firstOfMonth = new Date(calYear, calMonth, 1);
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const startDay = firstOfMonth.getDay(); // 0=Sun

  const prevMonth = () => {
    if (calMonth === 0) {
      setCalYear(y => y - 1);
      setCalMonth(11);
    } else {
      setCalMonth(m => m - 1);
    }
  };
  const nextMonth = () => {
    if (calMonth === 11) {
      setCalYear(y => y + 1);
      setCalMonth(0);
    } else {
      setCalMonth(m => m + 1);
    }
  };

  const handleDayClick = (day: number) => {
    const d = new Date(calYear, calMonth, day);
    if (d < today) return; // past
    const dateStr = toDateStr(d);
    setSelectedDate(prev => (prev === dateStr ? null : dateStr));
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!selectedDate || !selectedTime) return;
    try {
      setSubmitting(true);
      await rescheduleSession(session.id, { date: selectedDate, time: selectedTime });
      toastSuccess(
        'Reschedule requested. The talent will be notified and needs to confirm the new time.'
      );
      onOpenChange(false);
      onRescheduled?.();
    } catch (err: any) {
      toastError('Reschedule failed Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit = !!selectedDate && !!selectedTime;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle>Reschedule Session</DialogTitle>
          <DialogDescription>
            Pick a new date and time. The talent will need to confirm the change.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-1">
          {/* Session context */}
          <div className="text-sm text-muted-foreground bg-muted/40 rounded-lg px-3 py-2">
            <span className="font-medium text-foreground">{session.subject}</span>
            {' · '}
            {session.durationMins} min
          </div>

          {/* Calendar */}
          <div>
            {/* Month navigation */}
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={prevMonth}
                className="p-1 rounded hover:bg-accent transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm font-semibold">
                {MONTHS[calMonth]} {calYear}
              </span>
              <button
                type="button"
                onClick={nextMonth}
                className="p-1 rounded hover:bg-accent transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Day names */}
            <div className="grid grid-cols-7 mb-1">
              {DAYS.map(d => (
                <div key={d} className="text-center text-xs text-muted-foreground py-1">
                  {d}
                </div>
              ))}
            </div>

            {/* Day cells */}
            <div className="grid grid-cols-7 gap-0.5">
              {Array.from({ length: startDay }).map((_, i) => (
                <div key={`e-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                const d = new Date(calYear, calMonth, day);
                const isPast = d < today;
                const dStr = toDateStr(d);
                const isSel = selectedDate === dStr;
                const isToday = isSameDay(d, today);

                return (
                  <button
                    key={day}
                    type="button"
                    disabled={isPast}
                    onClick={() => handleDayClick(day)}
                    className={`
                      aspect-square rounded-lg text-sm font-medium transition-colors
                      flex items-center justify-center
                      ${isPast ? 'text-muted-foreground/30 cursor-not-allowed' : 'hover:bg-accent cursor-pointer'}
                      ${isSel ? 'bg-primary text-primary-foreground hover:bg-primary/90' : ''}
                      ${isToday && !isSel ? 'border border-primary text-primary' : ''}
                    `}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time slots */}
          {selectedDate && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">
                  Available times — {formatDisplayDate(selectedDate)}
                </p>
              </div>

              {loadingSlots ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : slots.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  No available slots on this date. Please pick another day.
                </p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {slots.map(slot => (
                    <button
                      key={slot.time}
                      type="button"
                      onClick={() =>
                        setSelectedTime(prev => (prev === slot.time ? null : slot.time))
                      }
                      className={`
                        rounded-lg border text-sm py-2 px-3 transition-colors font-medium
                        ${
                          selectedTime === slot.time
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'hover:bg-accent border-input'
                        }
                      `}
                    >
                      {formatTime(slot.time)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Summary */}
          {selectedDate && selectedTime && (
            <div className="flex items-center gap-2 bg-primary/5 border border-primary/20 rounded-lg px-3 py-2">
              <CalendarDays className="h-4 w-4  text-primary dark:text-white shrink-0" />
              <p className="text-sm">
                <span className="font-medium">New time: </span>
                {formatDisplayDate(selectedDate)} at {formatTime(selectedTime)}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-1">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={!canSubmit || submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Rescheduling...
                </>
              ) : (
                'Request Reschedule'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
