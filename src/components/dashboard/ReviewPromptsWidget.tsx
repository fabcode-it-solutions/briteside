'use client';

import React from 'react';
import { ReviewPrompts } from '@/components/reviews/ReviewPrompts';
import { MessageSquare } from 'lucide-react';
import { Card, CardContent, CardHeader } from '../ui/Card';
import { Separator } from '../ui/Separator';

export const ReviewPromptsWidget: React.FC = () => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center gap-2 space-y-0 pb-4">
        <MessageSquare className="w-5 h-5 text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Share Your Experience</h2>
      </CardHeader>

      <Separator />

      <CardContent className="pt-4">
        <ReviewPrompts />
      </CardContent>
    </Card>
  );
};
