'use client';

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Edit } from 'lucide-react';
import Link from 'next/link';

interface EventEditButtonProps {
  event: {
    id: string;
    startDate: Date;
    organizer: {
      userId: string;
    };
  };
}

const EventEditButton = React.memo(({ event }: EventEditButtonProps) => {
  const { user } = useAuth();

  // Check if user is the organizer
  const isOrganizer = user?.id === event.organizer.userId;

  // Check if event starts in more than 3 days
  const eventStartDate = new Date(event.startDate);
  const threeDaysFromNow = new Date();
  threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

  const canEdit = isOrganizer && eventStartDate > threeDaysFromNow;

  if (!canEdit) {
    return null;
  }

  return (
    <Link
      href={`/events/${event.id}/edit`}
      className="inline-flex items-center px-4 py-2 bg-blue-600  text-primary dark:text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
    >
      <Edit className="h-4 w-4 mr-2" />
      Edit Event
    </Link>
  );
});

EventEditButton.displayName = 'EventEditButton';

export default EventEditButton;
