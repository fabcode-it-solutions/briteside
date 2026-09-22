'use client';

import React, { useState } from 'react';
import { ReviewPrompt, SubmitReviewData } from '@/types/review';
import { Star, X } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Separator } from '../ui/Separator';
import { Button } from '../ui/Button';

interface ReviewPromptModalProps {
  prompt: ReviewPrompt;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: SubmitReviewData) => Promise<void>;
  onDismiss: () => void;
}

export const ReviewPromptModal: React.FC<ReviewPromptModalProps> = ({
  prompt,
  isOpen,
  onClose,
  onSubmit,
  onDismiss,
}) => {
  const [ratings, setRatings] = useState({
    overall: 0,
    venue: 0,
    organization: 0,
    value: 0,
  });
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [loading, setLoading] = useState(false);

  const { success, error } = useToast();

  if (!isOpen) return null;

  const handleRatingChange = (category: keyof typeof ratings, rating: number) => {
    setRatings(prev => ({ ...prev, [category]: rating }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (ratings.overall === 0) {
      error('Rating Required', 'Please provide an overall rating');
      return;
    }
    try {
      setLoading(true);
      await onSubmit({
        eventId: prompt.eventId,
        overallRating: ratings.overall,
        venueRating: ratings.venue || undefined,
        organizationRating: ratings.organization || undefined,
        valueRating: ratings.value || undefined,
        title: title.trim() || undefined,
        comment: comment.trim() || undefined,
        isAnonymous,
      });
      success('Review Submitted', 'Thank you for your feedback!');
      onClose();
    } catch (err) {
      // Error handled by hook
    } finally {
      setLoading(false);
    }
  };

  const RatingStars = ({
    rating,
    onChange,
    label,
  }: {
    rating: number;
    onChange: (rating: number) => void;
    label: string;
  }) => (
    <div className="flex items-center space-x-3">
      <span className="text-sm font-medium text-muted-foreground w-24">{label}:</span>
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="focus:outline-none transition-transform hover:scale-110"
          >
            <Star
              className={`w-5 h-5 transition-colors ${
                star <= rating
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-muted-foreground/40 hover:text-yellow-400/60'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-background border-border shadow-2xl">
        {/* Header */}
        <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Review Your Experience</h2>
            <p className="text-sm text-muted-foreground mt-1">{prompt.event.title}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </CardHeader>

        <Separator />

        {/* Form */}
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Overall Rating */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-3">
                Overall Rating <span className="text-red-400">*</span>
              </label>
              <RatingStars
                rating={ratings.overall}
                onChange={rating => handleRatingChange('overall', rating)}
                label="Overall"
              />
            </div>

            <Separator />

            {/* Detailed Ratings */}
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-foreground">
                Detailed Ratings{' '}
                <span className="text-muted-foreground font-normal">(Optional)</span>
              </h3>
              <RatingStars
                rating={ratings.venue}
                onChange={rating => handleRatingChange('venue', rating)}
                label="Venue"
              />
              <RatingStars
                rating={ratings.organization}
                onChange={rating => handleRatingChange('organization', rating)}
                label="Organization"
              />
              <RatingStars
                rating={ratings.value}
                onChange={rating => handleRatingChange('value', rating)}
                label="Value"
              />
            </div>

            <Separator />

            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Review Title</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Summarize your experience"
                className="w-full px-3 py-2 rounded-md border border-input bg-muted text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
                maxLength={200}
              />
            </div>

            {/* Comment */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Your Review</label>
              <textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Share your thoughts about the event..."
                rows={4}
                className="w-full px-3 py-2 rounded-md border border-input bg-muted text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors resize-none"
              />
            </div>

            {/* Anonymous Option */}
            <div className="flex items-center gap-3 p-3 rounded-md bg-muted/50 border border-border">
              <input
                type="checkbox"
                id="anonymous"
                checked={isAnonymous}
                onChange={e => setIsAnonymous(e.target.checked)}
                className="h-4 w-4 accent-primary rounded border-input"
              />
              <label
                htmlFor="anonymous"
                className="text-sm text-muted-foreground cursor-pointer select-none"
              >
                Submit anonymously
              </label>
            </div>

            <Separator />

            {/* Actions */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={onDismiss}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Maybe later
              </button>
              <div className="flex items-center gap-3">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading || ratings.overall === 0}>
                  {loading ? 'Submitting...' : 'Submit Review'}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
