import React from 'react';
import { EventWithDetails } from '@/types/event';
import { SimpleReviewPrompt } from '@/components/reviews/SimpleReviewPrompt';

interface EventReviewPromptProps {
  event: EventWithDetails;
}

const EventReviewPrompt: React.FC<EventReviewPromptProps> = ({ event }) => (
  <SimpleReviewPrompt event={event} />
);

export default React.memo(EventReviewPrompt);
