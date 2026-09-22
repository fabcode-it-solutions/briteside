/* eslint-disable @typescript-eslint/no-explicit-any */

interface FormEventSession {
  id: string;
  date: Date | undefined;
  startTime: string;
  endTime: string;
}

interface APIEventSession {
  title: string;
  description?: string;
  date: Date;
  startTime: Date;
  endTime: Date;
}

export const buildSessions = (
  sessions: FormEventSession[],
  eventTitle: string,
  eventDescription?: string
): APIEventSession[] => {
  return sessions
    .filter(session => session.date && session.startTime && session.endTime)
    .map(session => {
      const date = session.date!;
      const [startHour, startMin] = session.startTime.split(':').map(Number);
      const [endHour, endMin] = session.endTime.split(':').map(Number);
      const startDateTime = new Date(date);
      startDateTime.setHours(startHour, startMin, 0, 0);

      const endDateTime = new Date(date);
      endDateTime.setHours(endHour, endMin, 0, 0);

      return {
        title: eventTitle,
        description: eventDescription || '',
        date,
        startTime: startDateTime,
        endTime: endDateTime,
      };
    });
};

export const validateSessions = (
  sessions: FormEventSession[]
): {
  valid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];

  const completeSessions = sessions.filter(s => s.date && s.startTime && s.endTime);

  if (completeSessions.length === 0) {
    errors.push('At least one session with date and time is required');
    return { valid: false, errors };
  }

  completeSessions.forEach((session, index) => {
    const [startH, startM] = session.startTime.split(':').map(Number);
    const [endH, endM] = session.endTime.split(':').map(Number);

    const startMins = startH * 60 + startM;
    const endMins = endH * 60 + endM;

    if (endMins <= startMins) {
      errors.push(`Session ${index + 1}: End time must be after start time`);
    }
    const sessionDate = new Date(session.date!);
    sessionDate.setHours(startH, startM, 0, 0);

    if (sessionDate < new Date()) {
      errors.push(`Session ${index + 1}: Cannot create sessions in the past`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
};

export const uploadCoverImages = async (
  mediaItems: Array<{ file: File; preview: string }>,
  uploadFn: (file: File, folder: string) => Promise<string>,
  maxImages: number = 5
): Promise<string[]> => {
  const urls: string[] = [];
  const itemsToUpload = mediaItems.slice(0, maxImages);

  for (const item of itemsToUpload) {
    if (item.file) {
      try {
        const url = await uploadFn(item.file, 'event');
        urls.push(url);
      } catch (error) {
        console.error('Failed to upload cover image:', error);
        throw new Error(`Failed to upload image: ${item.file.name}`);
      }
    }
  }

  if (urls.length === 0) {
    throw new Error('At least one cover image is required');
  }

  return urls;
};

export const buildMerchandiseData = async (
  merchandise: Array<{
    name: string;
    description: string;
    price: string;
    quantity: string;
    image?: string;
  }>,
  uploadFn: (file: File, folder: string) => Promise<string>
): Promise<
  Array<{
    name: string;
    description: string;
    price: string;
    quantityAvailable: number;
    imageUrl?: string;
  }>
> => {
  const merchandiseData = await Promise.all(
    merchandise
      .filter(item => item.name && item.description && item.price && item.quantity)
      .map(async item => {
        let imageUrl = item.image;

        if (imageUrl && imageUrl.startsWith('data:')) {
          try {
            const blob = await fetch(imageUrl).then(r => r.blob());
            const file = new File([blob], `${item.name}.jpg`, { type: 'image/jpeg' });
            imageUrl = await uploadFn(file, 'merchandise');
          } catch (error) {
            console.error('Failed to upload merchandise image:', error);
            imageUrl = undefined;
          }
        }

        return {
          name: item.name,
          description: item.description,
          price: item.price,
          quantityAvailable: parseInt(item.quantity, 10),
          imageUrl,
        };
      })
  );

  return merchandiseData;
};

export const buildEventPayload = (data: {
  title: string;
  description?: string;
  attendReason?: string;
  categoryIds: string[];
  coverImageUrls: string[];
  highlights: string[];
  sessions: APIEventSession[];
  eventType: 'public' | 'private';
  eventMode: 'in_person' | 'virtual' | 'hybrid';
  eventStatus: 'draft' | 'published';
  showAttendeeCount: boolean;
  venueId?: string | null;
  capacity: number;
  hostType: 'user' | 'group';
  groupId?: string;
  merchandiseData?: any[];
  invitations?: string[];
}) => {
  return {
    title: data.title,
    description: data.description,
    attendReason: data.attendReason,
    categoryIds: data.categoryIds,
    coverImages: data.coverImageUrls,
    eventHighlights: data.highlights.filter(h => h.trim()),
    eventType: data.eventType,
    eventMode: data.eventMode,
    eventStatus: data.eventStatus,
    isFree: true,
    sessions: data.sessions,
    venueId: data.venueId || null,
    capacity: data.capacity,
    showAttendeeCount: data.showAttendeeCount,
    groupId: data.hostType === 'group' ? data.groupId : null,
    hostedBy: data.hostType,
    merchandise:
      data.merchandiseData && data.merchandiseData.length > 0 ? data.merchandiseData : undefined,
    invitations: data.invitations && data.invitations.length > 0 ? data.invitations : undefined,
  };
};

/**
 * Validates form before submission
 */
export const validateEventForm = (data: {
  title: string;
  categoryIds: string[];
  coverImages: any[];
  sessions: FormEventSession[];
  capacity: number;
  venueId?: string | null;
  hostType: 'user' | 'group';
  groupId?: string;
}): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  // Title
  if (!data.title || data.title.trim().length === 0) {
    errors.push('Event title is required');
  }

  // Categories
  if (!data.categoryIds || data.categoryIds.length === 0) {
    errors.push('At least one category is required');
  } else if (data.categoryIds.length > 3) {
    errors.push('Maximum 3 categories allowed');
  }

  // Cover images
  if (!data.coverImages || data.coverImages.length === 0) {
    errors.push('At least one cover image is required');
  } else if (data.coverImages.length > 5) {
    errors.push('Maximum 5 cover images allowed');
  }

  // Sessions
  const sessionValidation = validateSessions(data.sessions);
  if (!sessionValidation.valid) {
    errors.push(...sessionValidation.errors);
  }

  // Capacity
  if (!data.capacity || data.capacity < 1) {
    errors.push('Capacity must be at least 1');
  }

  // Group hosting
  if (data.hostType === 'group' && !data.groupId) {
    errors.push('Please select a group when hosting as a group');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

/**
 * Helper to convert base64 to File object
 */
export const base64ToFile = async (base64: string, filename: string): Promise<File> => {
  const blob = await fetch(base64).then(r => r.blob());
  return new File([blob], filename, { type: blob.type });
};
