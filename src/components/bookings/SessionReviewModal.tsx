/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

/**
 * src/components/talent/SessionReviewModal.tsx
 *
 * Modal for the booker to leave a review after a completed session.
 * Triggered from the Bookings page on any completed session that hasn't been reviewed yet.
 *
 * Usage:
 *   <SessionReviewModal
 *     session={session}
 *     open={open}
 *     onOpenChange={setOpen}
 *     onSubmitted={() => { ... }}
 *   />
 */

import { useState } from 'react';
import { Star, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/TextArea';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { useTalentSession, TalentSession } from '@/hooks/useTalentSession';
import { useToast } from '@/contexts/ToastContext';

// ─── Star rating picker ────────────────────────────────────────────────────────

interface StarPickerProps {
  value: number;
  onChange: (v: number) => void;
  label?: string;
  size?: 'sm' | 'md';
}

const StarPicker = ({ value, onChange, label, size = 'md' }: StarPickerProps) => {
  const [hovered, setHovered] = useState(0);
  const starSize = size === 'sm' ? 'h-5 w-5' : 'h-7 w-7';

  return (
    <div className="space-y-1">
      {label && <p className="text-sm text-muted-foreground">{label}</p>}
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange(star)}
            className="focus:outline-none transition-transform hover:scale-110"
          >
            <Star
              className={`${starSize} transition-colors ${
                star <= (hovered || value)
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-muted-foreground'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
};

// ─── Rating label helper ───────────────────────────────────────────────────────

const ratingLabel = (v: number) => ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][v] ?? '';

// ─── Component ─────────────────────────────────────────────────────────────────

interface Props {
  session: TalentSession;
  /** Display name + avatar of the talent */
  talentName: string;
  talentImage?: string | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSubmitted?: () => void;
}

export default function SessionReviewModal({
  session,
  talentName,
  talentImage,
  open,
  onOpenChange,
  onSubmitted,
}: Props) {
  const { success: toastSuccess, error: toastError } = useToast();
  const { submitReview } = useTalentSession();

  const [rating, setRating] = useState(0);
  const [communicationRating, setCommunicationRating] = useState(0);
  const [valueRating, setValueRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = rating > 0;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    try {
      setSubmitting(true);
      await submitReview({
        sessionId: session.id,
        rating,
        communicationRating: communicationRating || undefined,
        valueRating: valueRating || undefined,
        title: title.trim() || undefined,
        comment: comment.trim() || undefined,
      });
      toastSuccess('Review submitted!', `Thank you for reviewing your session with ${talentName}.`);
      onOpenChange(false);
      onSubmitted?.();
    } catch (err: any) {
      toastError('Failed to submit review , Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const talentInitials = talentName
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Rate your session</DialogTitle>
          <DialogDescription>
            Share your experience to help others find great talent.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-2">
          {/* Talent info */}
          <div className="flex items-center gap-3 p-3 bg-muted/40 rounded-lg">
            <Avatar className="h-12 w-12">
              <AvatarImage src={talentImage ?? undefined} />
              <AvatarFallback>{talentInitials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{talentName}</p>
              <p className="text-sm text-muted-foreground">
                {session.durationMins}-min session · {session.subject}
              </p>
            </div>
          </div>

          {/* Overall rating (required) */}
          <div className="space-y-2">
            <Label className="text-base font-semibold">
              Overall rating <span className="text-destructive">*</span>
            </Label>
            <StarPicker value={rating} onChange={setRating} />
            {rating > 0 && <p className="text-sm text-muted-foreground">{ratingLabel(rating)}</p>}
          </div>

          {/* Optional sub-ratings */}
          <div className="grid grid-cols-2 gap-4">
            <StarPicker
              value={communicationRating}
              onChange={setCommunicationRating}
              label="Communication"
              size="sm"
            />
            <StarPicker
              value={valueRating}
              onChange={setValueRating}
              label="Value for money"
              size="sm"
            />
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="review-title">Headline (optional)</Label>
            <Input
              id="review-title"
              value={title}
              onChange={e => setTitle(e.target.value.slice(0, 150))}
              placeholder="Summarise your experience in a few words"
            />
            <p className="text-xs text-muted-foreground text-right">{title.length}/150</p>
          </div>

          {/* Comment */}
          <div className="space-y-2">
            <Label htmlFor="review-comment">Review (optional)</Label>
            <Textarea
              id="review-comment"
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Tell others what made this session great (or what could be improved)..."
              className="min-h-[100px]"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={!canSubmit || submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Submitting...
                </>
              ) : (
                'Submit Review'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
