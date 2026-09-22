'use client';

import React, { useEffect, useState } from 'react';
import { useReviews } from '@/hooks/useReviews';
import { ReviewPromptModal } from './ReviewPromptModal';
import { Star, Calendar, MapPin } from 'lucide-react';
import { format } from 'date-fns';
import { SubmitReviewData } from '@/types/review';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

export const ReviewPrompts: React.FC = () => {
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);

  const { pendingPrompts, promptsLoading, getPendingPrompts, submitReview, dismissPrompt } =
    useReviews();

  useEffect(() => {
    getPendingPrompts();
  }, [getPendingPrompts]);

  const handleSubmitReview = async (data: SubmitReviewData) => {
    await submitReview(data);
    setSelectedPrompt(null);
  };

  const handleDismissPrompt = async () => {
    if (selectedPrompt) {
      await dismissPrompt(selectedPrompt);
      setSelectedPrompt(null);
    }
  };

  if (promptsLoading) {
    return (
      <div className="flex items-center justify-center py-6">
        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary" />
        <span className="ml-2 text-sm text-muted-foreground">Loading...</span>
      </div>
    );
  }

  if (!pendingPrompts?.length) {
    return null;
  }

  const selectedPromptData = pendingPrompts.find(p => p.eventId === selectedPrompt);

  return (
    <>
      <div className="space-y-4">
        {pendingPrompts.map(prompt => (
          <Card key={prompt.id} className="border-border bg-muted/40">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                {/* Icon */}
                <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <Star className="w-5 h-5 text-primary" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-foreground mb-0.5">How was your experience?</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Share your thoughts about{' '}
                    <span className="font-medium text-foreground">{prompt.event.title}</span>
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{format(new Date(prompt.event.endDate), 'MMM d, yyyy')}</span>
                    </div>
                    {prompt.event.venue && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{prompt.event.venue.name}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="ghost" size="sm" onClick={() => dismissPrompt(prompt.eventId)}>
                    Maybe later
                  </Button>
                  <Button size="sm" onClick={() => setSelectedPrompt(prompt.eventId)}>
                    Write Review
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedPromptData && (
        <ReviewPromptModal
          prompt={selectedPromptData}
          isOpen={!!selectedPrompt}
          onClose={() => setSelectedPrompt(null)}
          onSubmit={handleSubmitReview}
          onDismiss={handleDismissPrompt}
        />
      )}
    </>
  );
};
