'use client';

import React, { useState } from 'react';
import { ReviewPromptModal } from './ReviewPromptModal';
import { useReviews } from '@/hooks/useReviews';
import { Star, X } from 'lucide-react';
import { EventWithDetails } from '@/types/event';
import { SubmitReviewData } from '@/types/review';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

interface SimpleReviewPromptProps {
  event: EventWithDetails;
  onDismiss?: () => void;
}

export const SimpleReviewPrompt: React.FC<SimpleReviewPromptProps> = ({ event, onDismiss }) => {
  const [showModal, setShowModal] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const { submitReview } = useReviews();

  if (dismissed || !event.shouldShowReviewPrompt) {
    return null;
  }

  const handleSubmit = async (data: SubmitReviewData) => {
    try {
      await submitReview(data);
      setShowModal(false);
      setDismissed(true);
    } catch (error) {
      // Error handled by hook
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };

  const promptData = {
    id: `prompt-${event.id}`,
    eventId: event.id,
    userId: '',
    event: {
      id: event.id,
      title: event.title,
      startDate: new Date(event.startDate).toISOString().split('T')[0],
      endDate: new Date(event.endDate).toISOString().split('T')[0],
      organizer: {
        businessName: event.organizer?.businessName || 'Unknown Organizer',
      },
      venue: event.venue ? { name: event.venue.name } : undefined,
    },
  };

  return (
    <>
      <Card className="mb-6 border-border bg-muted/40 backdrop-blur-sm">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              {/* Icon badge */}
              <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                <Star className="w-5 h-5 text-primary" />
              </div>

              {/* Text */}
              <div>
                <h3 className="font-medium text-foreground mb-0.5">How was your experience?</h3>
                <p className="text-sm text-muted-foreground">
                  Share your thoughts about{' '}
                  <span className="font-medium text-foreground">{event.title}</span> to help other
                  attendees
                </p>
              </div>
            </div>

            {/* Dismiss X */}
            <button
              onClick={handleDismiss}
              className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0"
              title="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Actions */}
          <div className="flex justify-end items-center gap-2 mt-4">
            <Button variant="ghost" size="sm" onClick={handleDismiss}>
              Maybe later
            </Button>
            <Button size="sm" onClick={() => setShowModal(true)}>
              Write Review
            </Button>
          </div>
        </CardContent>
      </Card>

      {showModal && (
        <ReviewPromptModal
          prompt={promptData}
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
          onDismiss={handleDismiss}
        />
      )}
    </>
  );
};
