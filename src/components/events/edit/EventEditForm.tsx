/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { useToast } from '@/contexts/ToastContext';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';

import {
  Save,
  Loader2,
  ArrowLeft,
  Upload,
  DollarSign,
  Wallet,
  Plus,
  ExternalLink,
  Trash,
} from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { useUpdateEvent } from '@/hooks/useEvents';
import { useUserStore } from '@/stores/userStore';

import { MediaItem } from '@/components/ui/MediaUpload';
import { useImageUpload } from '@/hooks/useImageUpload';
import { Venue } from '@/types/venue';
import { TicketTier, VirtualDetails, VirtualPlatform, VenueProfile } from '@/types/event';
import { Button } from '@/components/ui/Button';
import CoverImageUploader from '../forms/freeEvent/CoverImageUploader';
import EventHighlights from '../forms/freeEvent/EventHighlights';
import EventSessionsManager, { EventSession } from '../forms/freeEvent/EventSessions';
import EventSettingsToggles from '../forms/freeEvent/EventSettingsToggles';
import MerchandiseForm, { Merchandise } from '../forms/MerchandiseForm';
import AdditionalMediaUploader from '../forms/freeEvent/AdditionalMedia';
import VenueAndCapacity from '../forms/freeEvent/VenueAndCapacity';
import VenueProfileEditor from '../forms/freeEvent/VenueProfileEditor';
import CategorySelector from '../forms/freeEvent/CategorySelector';
import EventBasicInfo from '../forms/freeEvent/EventBasicInfo';
import { Form } from '@/components/ui/Form';
import { uploadCoverImages, buildSessions } from '@/utils/CreateEvent';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { EventTypeSelector } from '../forms/paidEvent/EventTypeSelector';
import InviteFollowers from '../forms/InviteFollowers';
import { parseCsvEmails } from '@/utils/eventUtils';
import { format } from 'date-fns';

const EventEditSchema = z.object({
  title: z.string().min(1, 'Event title is required'),
  description: z.string().optional(),
  attendReason: z.string().max(500).optional(),
  categoryIds: z
    .array(z.string())
    .min(1, 'At least one category is required')
    .max(3, 'Maximum 3 categories allowed'),
  venueId: z.string().optional(),
  eventType: z.enum(['public', 'private']).optional(),
  showAttendeeCount: z.boolean().optional(),
  capacity: z.number().min(1, 'Capacity must be at least 1').optional(),
  showLikeCount: z.boolean().default(true),
});

interface EventForEdit {
  id: string;
  title: string;
  description?: string;
  attendReason?: string;
  categoryIds?: string[];
  venue?: Venue;
  slug?: string;
  coverImages?: string[];
  eventHighlights?: string[];
  eventType?: 'public' | 'private';
  eventMode?: 'in_person' | 'virtual' | 'hybrid';
  virtualDetails?: VirtualDetails;
  showAttendeeCount?: boolean;
  capacity?: number;
  showLikeCount?: boolean;
  startDate?: string | Date;
  endDate?: string | Date;
  sessions?: Array<{
    id: string;
    title?: string;
    description?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
    endDate?: string;
  }>;
  media?: Array<{
    id: string;
    mediaUrl: string;
    caption?: string;
    mediaType: string;
  }>;
  venueProfile?: VenueProfile | null;
  merchandise?: Array<{
    id?: string;
    name: string;
    description?: string;
    price: number;
    quantityAvailable: number;
    imageUrl?: string;
  }>;
}

interface EventEditFormProps {
  event: EventForEdit;
}

const EventEditForm = React.memo(({ event }: EventEditFormProps) => {
  const router = useRouter();
  const toastContext = useToast();
  const { getOrganizerId } = useUserStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [deletedMediaIds, setDeletedMediaIds] = useState<string[]>([]);
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(event.venue || null);
  const [venueProfileData, setVenueProfileData] = useState<Partial<VenueProfile>>(
    event.venueProfile ?? {}
  );
  const [isVenueProfileModalOpen, setIsVenueProfileModalOpen] = useState(false);

  /** True when user has filled required fields in the modal, or when event already has profile */
  const venueProfileFilled =
    (!!venueProfileData.description &&
      !!venueProfileData.contactEmail &&
      (venueProfileData.amenities?.length ?? 0) > 0) ||
    !!event.venueProfile;

  const handleVenueProfileChange = useCallback((profile: Partial<VenueProfile>) => {
    setVenueProfileData(profile);
  }, []);

  const [eventMedia, setEventMedia] = useState<MediaItem[]>(
    event.media?.map(media => ({
      id: media.id,
      preview: media.mediaUrl,
      caption: media.caption || '',
      type: media.mediaType as 'image' | 'video',
    })) || []
  );

  const [coverImages, setCoverImages] = useState<MediaItem[]>(
    (event.coverImages || []).map(url => ({
      id: Math.random().toString(36).slice(2),
      preview: url,
      caption: '',
      type: 'image' as const,
    }))
  );

  const [highlights, setHighlights] = useState<string[]>(event.eventHighlights || []);

  // ─── Session initialisation ───────────────────────────────────────────────
  // endDate must be stored as a Date object (not a time string).
  const [eventSessions, setEventSessions] = useState<EventSession[]>(() => {
    const rawSessions = event.sessions;
    if (Array.isArray(rawSessions) && rawSessions.length > 0) {
      return rawSessions.map(s => ({
        id: s.id || Math.random().toString(36).slice(2),
        title: s.title || event.title || '',
        description: s.description || event.description || '',
        date: s.date ? new Date(s.date) : undefined,
        startTime: s.startTime ? format(new Date(s.startTime), 'HH:mm') : '',
        // endDate: parse the ISO end-date string into a Date, not a time string
        endDate: s.endDate ? new Date(s.endDate) : s.endTime ? new Date(s.endTime) : undefined,
        endTime: s.endTime ? format(new Date(s.endTime), 'HH:mm') : '',
      }));
    }

    // Fallback: build a single session from the top-level startDate / endDate
    const startDateObj = event.startDate
      ? new Date(event.startDate as string | number | Date)
      : undefined;
    const endDateObj = event.endDate
      ? new Date(event.endDate as string | number | Date)
      : undefined;

    return [
      {
        id: Math.random().toString(36).slice(2),
        title: event.title || '',
        description: event.description || '',
        date: startDateObj,
        startTime: startDateObj ? format(startDateObj, 'HH:mm') : '',
        endDate: endDateObj,
        endTime: endDateObj ? format(endDateObj, 'HH:mm') : '',
      },
    ];
  });

  const [merchandise, setMerchandise] = useState<Merchandise[]>(
    (event.merchandise || []).map(item => ({
      id: item.id || Math.random().toString(36).slice(2),
      name: item.name,
      description: item.description || '',
      price: item.price,
      quantityAvailable: item.quantityAvailable,
      imageUrl: item.imageUrl || '',
    }))
  );

  const [eventLocationType, setEventLocationType] = useState<'in-person' | 'virtual'>(
    event.eventMode === 'virtual' ? 'virtual' : 'in-person'
  );
  const [virtualPlatform, setVirtualPlatform] = useState<string>(
    event.virtualDetails?.virtualPlatform || ''
  );
  const [virtualDetails, setVirtualDetails] = useState<Partial<VirtualDetails>>(
    event.virtualDetails || {}
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<{
    coverImages?: string;
    categories?: string;
    sessions?: string;
    capacity?: string;
    invitations?: string;
    title?: string;
    virtualDetails?: string;
    venueProfile?: string;
  }>({});

  const { categories, loading: categoriesLoading } = useCategories();
  const { updateEvent, loading, error } = useUpdateEvent();
  const { uploadFile, uploading: imageUploading } = useImageUpload();

  const form = useForm({
    resolver: zodResolver(EventEditSchema),
    defaultValues: {
      title: event.title,
      description: event.description || '',
      attendReason: event.attendReason || '',
      categoryIds: event.categoryIds || [],
      venueId: event.venue?.id || '',
      eventType: event.eventType || 'public',
      showAttendeeCount: !!event.showAttendeeCount,
      capacity: typeof event.capacity === 'number' ? event.capacity : undefined,
      showLikeCount: event.showLikeCount || undefined,
    },
  });

  const { handleSubmit, setValue, getValues, watch, reset } = form;
  const selectedCategoryIds = watch('categoryIds') || [];

  // ─── Invited followers ────────────────────────────────────────────────────
  const [invitedFollowers, setInvitedFollowers] = useState<string[]>([]);
  const [isUploadingCsv, setIsUploadingCsv] = useState(false);
  const [csvUploadStatus, setCsvUploadStatus] = useState<{
    show: boolean;
    count: number;
    duplicates: number;
  }>({ show: false, count: 0, duplicates: 0 });
  const [csvImportedEmails, setCsvImportedEmails] = useState<string[]>([]);

  // ─── Handlers ─────────────────────────────────────────────────────────────
  const handleCategoryToggle = (categoryId: string) => {
    const currentIds = getValues('categoryIds') || [];
    let newIds: string[];
    if (currentIds.includes(categoryId)) {
      newIds = currentIds.filter((id: string) => id !== categoryId);
    } else {
      if (currentIds.length >= 3) return;
      newIds = [...currentIds, categoryId];
    }
    setValue('categoryIds', newIds, { shouldValidate: true });
  };

  const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;
    const newItems: MediaItem[] = Array.from(files).map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      preview: URL.createObjectURL(file),
      caption: '',
      type: file.type.startsWith('video/') ? 'video' : 'image',
    }));
    setEventMedia(prev => [...prev, ...newItems]);
  };

  const handleCoverImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;
    const newItems: MediaItem[] = Array.from(files).map(file => ({
      id: Math.random().toString(36).slice(2),
      file,
      preview: URL.createObjectURL(file),
      caption: '',
      type: 'image' as const,
    }));
    setCoverImages(prev => [...prev, ...newItems].slice(0, 5));
  };

  const removeCoverImage = (id: string) => {
    setCoverImages(prev => prev.filter(media => media.id !== id));
  };

  const removeMedia = (mediaId: string) => {
    const isExisting = event.media?.some(m => m.id === mediaId);
    if (isExisting) {
      setDeletedMediaIds(prev => [...prev, mediaId]);
    }
    setEventMedia(prev => prev.filter(media => media.id !== mediaId));
  };

  const updateMediaCaption = (mediaId: string, caption: string) => {
    setEventMedia(prev =>
      prev.map(media => (media.id === mediaId ? { ...media, caption } : media))
    );
  };

  const updateCoverImageCaption = (id: string, caption: string) => {
    setCoverImages(prev => prev.map(media => (media.id === id ? { ...media, caption } : media)));
  };

  const addHighlight = () => {
    if (highlights.length < 5) setHighlights(prev => [...prev, '']);
  };

  const removeHighlight = (index: number) => {
    setHighlights(prev => prev.filter((_, i) => i !== index));
  };

  const updateHighlight = (index: number, value: string) => {
    setHighlights(prev => prev.map((h, i) => (i === index ? value : h)));
  };

  const addSession = () => {
    setEventSessions(prev => [
      ...prev,
      {
        id: Math.random().toString(36).slice(2),
        title: form.getValues('title') || '',
        description: form.getValues('description') || '',
        date: undefined,
        startTime: '',
        endDate: undefined,
        endTime: '',
      },
    ]);
  };

  const removeSession = (id: string) => {
    setEventSessions(prev => prev.filter(s => s.id !== id));
  };

  const updateSession = (
    id: string,
    field: keyof EventSession,
    value: string | Date | undefined
  ) => {
    setEventSessions(prev => {
      const updated = prev.map(s => (s.id === id ? { ...s, [field]: value } : s));
      const hasValid = updated.some(s => s.date && s.startTime && s.endTime);
      if (hasValid) {
        setValidationErrors(prevErr => ({ ...prevErr, sessions: undefined }));
      }
      return updated;
    });
  };

  const handleMerchandiseChange = (items: Merchandise[]) => {
    setMerchandise(items);
  };

  const onInvitesChange = (userIds: string[]) => {
    setInvitedFollowers(userIds);
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingCsv(true);
    try {
      const text = await file.text();
      const emails = parseCsvEmails(text);
      if (emails.length > 0) {
        setInvitedFollowers(prev => {
          const before = new Set(prev);
          const newlyAdded = emails.filter(email => !before.has(email));
          setCsvImportedEmails(newlyAdded);
          setCsvUploadStatus({
            show: true,
            count: newlyAdded.length,
            duplicates: emails.length - newlyAdded.length,
          });
          setTimeout(() => {
            setCsvUploadStatus({ show: false, count: 0, duplicates: 0 });
          }, 5000);
          return Array.from(new Set([...prev, ...emails]));
        });
      }
    } catch (err) {
      console.error('Failed to parse CSV:', err);
    } finally {
      e.target.value = '';
      setIsUploadingCsv(false);
    }
  };

  // ─── Effects ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!categoriesLoading) {
      reset({
        title: event.title,
        description: event.description || '',
        attendReason: event.attendReason || '',
        categoryIds: event.categoryIds || [],
        venueId: event.venue?.id || '',
        eventType: event.eventType || 'public',
        showAttendeeCount: !!event.showAttendeeCount,
        capacity: typeof event.capacity === 'number' ? event.capacity : undefined,
      });
    }
  }, [categoriesLoading, categories.length, event, reset]);

  useEffect(() => {
    const rawSessions = event.sessions;
    if (Array.isArray(rawSessions) && rawSessions.length > 0) {
      setEventSessions(
        rawSessions.map(s => ({
          id: s.id || Math.random().toString(36).slice(2),
          title: s.title || event.title || '',
          description: s.description || event.description || '',
          date: s.date ? new Date(s.date) : undefined,
          startTime: s.startTime ? format(new Date(s.startTime), 'HH:mm') : '',
          endDate: s.endDate ? new Date(s.endDate) : s.endTime ? new Date(s.endTime) : undefined,
          endTime: s.endTime ? format(new Date(s.endTime), 'HH:mm') : '',
        }))
      );
    }
  }, [event]);

  // ─── Validation helper ────────────────────────────────────────────────────
  const validateDateTime = (
    date: Date,
    startTime: string,
    endDate: Date | undefined,
    endTime: string
  ): { valid: boolean; error?: string } => {
    if (!date || !startTime || !endTime) {
      return { valid: false, error: 'Date and times are required' };
    }

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const sessionDate = new Date(date);
    sessionDate.setHours(0, 0, 0, 0);

    if (sessionDate < now) {
      return { valid: false, error: 'Session date cannot be in the past' };
    }

    const [startHour, startMin] = startTime.split(':').map(Number);

    if (sessionDate.getTime() === now.getTime()) {
      const currentMinutes = new Date().getHours() * 60 + new Date().getMinutes();
      if (startHour * 60 + startMin <= currentMinutes) {
        return { valid: false, error: 'Start time cannot be in the past' };
      }
    }

    // Build full DateTime objects so overnight / multi-day events work correctly
    const [endHour, endMin] = endTime.split(':').map(Number);
    const resolvedEndDate = endDate ?? date;

    const startDateTime = new Date(date);
    startDateTime.setHours(startHour, startMin, 0, 0);

    const endDateTime = new Date(resolvedEndDate);
    endDateTime.setHours(endHour, endMin, 0, 0);

    if (endDateTime <= startDateTime) {
      return { valid: false, error: 'End date/time must be after start date/time' };
    }

    return { valid: true };
  };

  // ─── Submit ───────────────────────────────────────────────────────────────
  const onSubmit = async (data: Record<string, unknown>) => {
    try {
      setIsSubmitting(true);
      setLoadingMessage('Validating...');
      const organizerId = getOrganizerId();
      if (!organizerId) throw new Error('Organizer ID not found');

      const errors: typeof validationErrors = {};
      let isValid = true;

      const title = String(data.title || '');
      if (!title) {
        errors.title = 'Please add event title';
        isValid = false;
      }

      if (!Array.isArray(selectedCategoryIds) || selectedCategoryIds.length === 0) {
        errors.categories = 'Please select at least 1 category';
        isValid = false;
      }

      const validSessions = eventSessions.filter(s => s.date && s.startTime && s.endTime);
      if (validSessions.length === 0) {
        errors.sessions = 'At least one session with date and time is required';
        isValid = false;
      }

      if (validSessions.length > 0 && !errors.sessions) {
        // Per-session date/time validation (respects endDate for overnight events)
        for (let i = 0; i < validSessions.length; i++) {
          const session = validSessions[i];
          const resolvedEndDate = session.endDate ?? session.date!;
          const result = validateDateTime(
            session.date!,
            session.startTime,
            resolvedEndDate,
            session.endTime
          );
          if (!result.valid) {
            errors.sessions = `Session ${i + 1}: ${result.error}`;
            isValid = false;
            break;
          }
        }
      }

      if (validSessions.length > 1 && !errors.sessions) {
        // Overlap check (only meaningful for same-day sessions)
        const normalizedSessions = validSessions
          .map((session, index) => {
            const [startH, startM] = session.startTime.split(':').map(Number);
            const [endH, endM] = session.endTime.split(':').map(Number);
            const resolvedEndDate = session.endDate ?? session.date!;

            const start = new Date(session.date!);
            start.setHours(startH, startM, 0, 0);

            const end = new Date(resolvedEndDate);
            end.setHours(endH, endM, 0, 0);

            return { index: index + 1, start, end };
          })
          .sort((a, b) => a.start.getTime() - b.start.getTime());

        for (let i = 0; i < normalizedSessions.length - 1; i++) {
          const current = normalizedSessions[i];
          const next = normalizedSessions[i + 1];
          if (next.start < current.end) {
            errors.sessions = `Session ${current.index} overlaps with session ${next.index}. Please choose different times.`;
            isValid = false;
            break;
          }
        }
      }

      // const eventType = String(getValues('eventType'));
      // if (eventType === 'public' && invitedFollowers.length > 0) {
      //   errors.invitations = 'Can only invite private events';
      //   isValid = false;
      // }

      if (coverImages.length === 0) {
        errors.coverImages = 'At least 1 cover image is required';
        isValid = false;
      }

      // Validate event capacity against venueProfile capacity
      if (venueProfileData.capacity) {
        const eventCapacity = getValues('capacity') as number | undefined;
        if (eventCapacity && eventCapacity > venueProfileData.capacity) {
          errors.capacity = `Max attendees cannot exceed venue capacity of ${venueProfileData.capacity}`;
          isValid = false;
        }
      }

      // ── Venue profile required when venue is selected ────────────────────
      if (eventLocationType === 'in-person' && selectedVenue && !venueProfileFilled) {
        errors.venueProfile = 'Please add venue details for this event';
        isValid = false;
      }

      if (eventLocationType === 'virtual') {
        if (!virtualPlatform) {
          errors.virtualDetails = 'Please select a virtual platform';
          isValid = false;
        } else if (virtualPlatform === 'briteside') {
          if (!virtualDetails.duration || !virtualDetails.maxAttendees) {
            errors.virtualDetails = 'Duration and max attendees are required for Briteside events';
            isValid = false;
          }
        } else if (virtualPlatform === 'other') {
          if (!virtualDetails.platformName || !virtualDetails.meetingLink) {
            errors.virtualDetails = 'Platform name and meeting link are required';
            isValid = false;
          }
        } else {
          if (!virtualDetails.meetingLink) {
            errors.virtualDetails = 'Meeting link is required for virtual events';
            isValid = false;
          }
        }
      }

      if (!isValid) {
        setValidationErrors(errors);
        setFormError('Please fix the errors below');
        setLoadingMessage('');
        toastContext?.error('Please fix validation errors before saving');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setIsSubmitting(false);
        return;
      }

      setValidationErrors({});
      setFormError(null);

      // ── Upload cover images ──────────────────────────────────────────────
      const coverImageFiles = coverImages.filter(
        (ci: MediaItem & { file?: File }) => ci.file
      ) as Array<MediaItem & { file: File }>;
      const existingUrls = coverImages
        .filter(ci => !('file' in ci) || !(ci as MediaItem & { file?: File }).file)
        .map(ci => ci.preview)
        .filter(Boolean);

      let coverImageUrls: string[] = [];
      if (coverImageFiles.length > 0) {
        setLoadingMessage('Uploading cover images...');
        const uploadedUrls = await uploadCoverImages(
          coverImageFiles.map(ci => ({ file: ci.file, preview: ci.preview })),
          file => uploadFile(file, 'event'),
          5
        );
        coverImageUrls = Array.from(new Set([...existingUrls, ...uploadedUrls])).slice(0, 5);
      } else {
        coverImageUrls = Array.from(new Set(existingUrls)).slice(0, 5);
      }

      // ── Upload additional media ──────────────────────────────────────────
      const mediaUrls: Array<{ id?: string; url: string; caption: string; type: string }> = [];
      if (eventMedia.length > 0) setLoadingMessage('Uploading media...');

      for (const media of eventMedia) {
        if (media.file) {
          try {
            const mediaUrl = await uploadFile(media.file, 'event');
            mediaUrls.push({ url: mediaUrl, caption: media.caption, type: media.type });
          } catch (err) {
            throw new Error(
              `Media upload failed: ${err instanceof Error ? err.message : 'Unknown error'}`
            );
          }
        } else if (media.preview && !media.file) {
          mediaUrls.push({
            id: media.id,
            url: media.preview,
            caption: media.caption,
            type: media.type,
          });
        }
      }

      setLoadingMessage('Saving changes...');

      // ── Format sessions ──────────────────────────────────────────────────
      const formatDateTime = (date: Date, timeString: string): string => {
        const [hours, minutes] = timeString.split(':');
        const newDate = new Date(date);
        newDate.setHours(parseInt(hours, 10));
        newDate.setMinutes(parseInt(minutes, 10));
        newDate.setSeconds(0);
        newDate.setMilliseconds(0);
        return newDate.toISOString();
      };

      const formattedSessions = eventSessions
        .filter(s => s.date && s.startTime && s.endTime)
        .map(session => {
          const resolvedEndDate = session.endDate ?? session.date!;
          return {
            id: session.id,
            title: session.title || String(data.title || ''),
            description: session.description || String(data.description || ''),
            date: (session.date as Date).toISOString(),
            startTime: formatDateTime(session.date as Date, session.startTime),
            endTime: formatDateTime(resolvedEndDate, session.endTime), // ← uses resolvedEndDate
          };
        });

      // ── Build virtualDetails ─────────────────────────────────────────────
      const buildVirtualDetails = () => {
        if (eventLocationType !== 'virtual' || !virtualPlatform) return undefined;
        const details: Record<string, unknown> = { virtualPlatform };
        if (virtualPlatform === 'briteside') {
          if (virtualDetails.duration) details.duration = virtualDetails.duration;
          if (virtualDetails.maxAttendees) details.maxAttendees = virtualDetails.maxAttendees;
        } else {
          if (virtualDetails.meetingLink) details.meetingLink = virtualDetails.meetingLink;
          if (virtualPlatform === 'other' && virtualDetails.platformName) {
            details.platformName = virtualDetails.platformName;
          }
        }
        if (virtualDetails.accessInstructions) {
          details.accessInstructions = virtualDetails.accessInstructions;
        }
        return details;
      };

      const merchandisePayload =
        merchandise.length > 0
          ? merchandise.map(m => ({
              name: m.name,
              description: m.description || '',
              price: Number(m.price) || 0,
              quantityAvailable: Number(m.quantityAvailable) || 0,
              imageUrl: m.imageUrl || undefined,
            }))
          : undefined;

      const eventData = {
        title: data.title,
        description: data.description,
        attendReason: data.attendReason,
        categoryIds: data.categoryIds,
        venueId: (getValues('venueId') as string) || selectedVenue?.id || null,
        capacity: typeof getValues('capacity') === 'number' ? getValues('capacity') : undefined,
        venueProfile: selectedVenue && venueProfileFilled ? venueProfileData : undefined,
        coverImages: coverImageUrls.length > 0 ? coverImageUrls : undefined,
        eventHighlights: highlights.filter(h => h.trim()),
        eventType: data.eventType,
        showLikeCount: data.showLikeCount ?? true,
        eventMode: eventLocationType === 'in-person' ? 'in_person' : 'virtual',
        virtualDetails: buildVirtualDetails(),
        showAttendeeCount: data.showAttendeeCount,
        sessions: formattedSessions.length > 0 ? formattedSessions : undefined,
        startDate: formattedSessions.length > 0 ? formattedSessions[0].startTime : undefined,
        endDate: formattedSessions.length > 0 ? formattedSessions[0].endTime : undefined,
        media: mediaUrls,
        deletedMediaIds:
          deletedMediaIds.length > 0 ? Array.from(new Set(deletedMediaIds)) : undefined,
        merchandise: merchandisePayload,
        invitations: invitedFollowers.length > 0 ? invitedFollowers : undefined,
        organizerId,
      };

      const updatedEvent = await updateEvent(event.id, eventData);

      toastContext?.success('Event has been successfully updated!');
      const redirectSlug = updatedEvent?.slug || event.slug;
      router.push(`/events/${redirectSlug}`);
    } catch (err) {
      console.error('Failed to update event:', err);
      if (err instanceof Error) {
        console.error('Error message:', err.message);
        console.error('Error stack:', err.stack);
      }
      toastContext?.error('Failed to update event. Please try again.');
    } finally {
      setIsSubmitting(false);
      setLoadingMessage('');
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <>
      {isSubmitting && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-12 w-12  text-primary dark:text-white animate-spin" />
            {loadingMessage && (
              <p className="text-sm  text-primary dark:text-white font-medium">{loadingMessage}</p>
            )}
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 max-sm:px-0 py-8 max-w-7xl mb-7 md:mb-0">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Event
        </Button>
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Edit Event</h1>
          <p className="text-muted-foreground">Update your event details and settings</p>
        </div>

        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Validation error banner */}
            {(formError || Object.values(validationErrors).some(Boolean)) && (
              <div className="p-4 bg-destructive/10 border-2 border-destructive rounded-lg">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-5 h-5 rounded-full bg-destructive flex items-center justify-center">
                    <span className=" text-primary dark:text-white text-xs font-bold">!</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-destructive mb-2">
                      {formError || 'Please fix the following errors:'}
                    </h4>
                    {Object.values(validationErrors).some(Boolean) && (
                      <ul className="space-y-1">
                        {Object.entries(validationErrors).map(([key, value]) =>
                          value ? (
                            <li
                              key={key}
                              className="text-sm text-destructive flex items-center gap-2"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-destructive"></span>
                              {value}
                            </li>
                          ) : null
                        )}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Cover Images */}
            <CoverImageUploader
              coverImages={coverImages}
              onUpload={handleCoverImageUpload}
              onRemove={removeCoverImage}
              disabled={loading || imageUploading}
              onCaptionUpdate={updateCoverImageCaption}
            />
            {validationErrors.coverImages && (
              <p className="text-sm text-destructive flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-destructive"></span>
                {validationErrors.coverImages}
              </p>
            )}

            {/* Categories */}
            <CategorySelector
              categories={categories}
              selectedCategories={selectedCategoryIds}
              onCategoryToggle={handleCategoryToggle}
              error={form.formState.errors.categoryIds?.message}
            />
            {validationErrors.categories && (
              <p className="text-sm text-destructive flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-destructive"></span>
                {validationErrors.categories}
              </p>
            )}

            {/* Basic Info */}
            <EventBasicInfo form={form} error={null} />
            {validationErrors.title && (
              <p className="text-sm text-destructive flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-destructive"></span>
                {validationErrors.title}
              </p>
            )}

            {/* Highlights */}
            <EventHighlights
              highlights={highlights}
              onAdd={addHighlight}
              onRemove={removeHighlight}
              onUpdate={updateHighlight}
            />

            {/* Sessions */}
            <EventSessionsManager
              sessions={eventSessions}
              onAdd={addSession}
              onRemove={removeSession}
              onUpdate={updateSession}
            />
            {validationErrors.sessions && (
              <p className="text-sm text-destructive flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-destructive"></span>
                {validationErrors.sessions}
              </p>
            )}

            {/* Venue & Capacity */}
            {eventLocationType === 'in-person' && (
              <VenueAndCapacity
                showcapacity={true}
                form={form}
                selectedVenue={selectedVenue}
                onVenueSelect={venue => {
                  setSelectedVenue(venue);
                  setValue('venueId', venue?.id);
                  if (venue) {
                    setIsVenueProfileModalOpen(true);
                    setValidationErrors(prev => ({ ...prev, venueProfile: undefined }));
                  }
                }}
                onCapacityChange={value => {
                  const max = venueProfileData.capacity ?? 50000;
                  setValue('capacity', Math.min(value, max), { shouldValidate: true });
                }}
                onEditProfile={() => {
                  setIsVenueProfileModalOpen(true);
                  setValidationErrors(prev => ({ ...prev, venueProfile: undefined }));
                }}
                venueProfileFilled={venueProfileFilled}
              />
            )}
            {validationErrors.capacity && (
              <p className="text-sm text-destructive flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-destructive"></span>
                {validationErrors.capacity}
              </p>
            )}
            {validationErrors.venueProfile && (
              <p className="text-sm text-destructive flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                {validationErrors.venueProfile}
              </p>
            )}

            {/* Venue Profile Modal */}
            {eventLocationType === 'in-person' && selectedVenue && (
              <VenueProfileEditor
                isOpen={isVenueProfileModalOpen}
                onClose={() => setIsVenueProfileModalOpen(false)}
                onSave={profile => {
                  handleVenueProfileChange(profile);
                  setValidationErrors(prev => ({ ...prev, venueProfile: undefined }));
                }}
                initialProfile={
                  Object.keys(venueProfileData).length > 0
                    ? (venueProfileData as VenueProfile)
                    : (event.venueProfile ?? null)
                }
                venueName={selectedVenue.name}
              />
            )}

            {/* Settings toggles */}
            <EventSettingsToggles form={form} />

            {/* Event type (in-person / virtual) */}
            <EventTypeSelector
              eventLocationType={eventLocationType}
              virtualPlatform={virtualPlatform}
              virtualDetails={virtualDetails}
              onLocationTypeChange={setEventLocationType}
              onVirtualPlatformChange={setVirtualPlatform}
              onVirtualDetailsChange={setVirtualDetails}
            />
            {validationErrors.virtualDetails && (
              <p className="text-sm text-destructive flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-destructive"></span>
                {validationErrors.virtualDetails}
              </p>
            )}

            {/* Additional Media */}
            <AdditionalMediaUploader
              media={eventMedia}
              onUpload={handleMediaUpload}
              onRemove={removeMedia}
              onCaptionUpdate={updateMediaCaption}
              disabled={loading || imageUploading}
            />

            {/* Buy-Ups / Merchandise */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    Event Buy-Ups
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    List event merchandise, special packages and offers for sale at your event
                  </p>
                </div>
              </div>
              <MerchandiseForm
                merchandise={merchandise}
                onMerchandiseChange={handleMerchandiseChange}
              />
            </div>

            {merchandise.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Payout</CardTitle>
                  <CardDescription>
                    Connect your bank account to receive payments from ticket sales
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <Wallet className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">Receive payouts securely</p>
                        <p className="text-sm text-muted-foreground">
                          Connect with Stripe to receive funds directly to your bank account
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      className="bg-primary hover:bg-primary/90"
                      onClick={() => window.open('https://connect.stripe.com/setup', '_blank')}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Account
                      <ExternalLink className="h-3 w-3 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Invite People */}
            <Card>
              <CardHeader>
                <CardTitle>Invite People</CardTitle>
                <CardDescription>
                  Invite people to your event or upload a CSV for bulk invites
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <InviteFollowers onInvitesChange={onInvitesChange} />
                {validationErrors.invitations && (
                  <p className="text-sm text-destructive flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-destructive"></span>
                    {validationErrors.invitations}
                  </p>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium">Bulk Invite via CSV</label>
                  <p className="text-xs text-muted-foreground">
                    Upload a CSV file with one email per line
                  </p>
                  <div className="flex items-center gap-4">
                    <input
                      type="file"
                      accept=".csv"
                      onChange={handleCsvUpload}
                      className="hidden"
                      id="csv-upload-edit"
                    />
                    <label
                      htmlFor="csv-upload-edit"
                      className="cursor-pointer inline-flex items-center w-full justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Upload CSV
                    </label>
                  </div>

                  {isUploadingCsv && (
                    <div className="p-3 bg-accent border border-input rounded-md">
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 text-accent-foreground animate-spin" />
                        <p className="text-sm text-[#A6A6A6] dark:text-blue-100">
                          Processing CSV file...
                        </p>
                      </div>
                    </div>
                  )}

                  {invitedFollowers.length > 0 && (
                    <div className="p-3 bg-transparent border border-input rounded-md flex justify-between items-center">
                      <p className="text-sm font-medium  text-primary dark:text-white flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
                        Total: {invitedFollowers.length}{' '}
                        {invitedFollowers.length === 1 ? 'person' : 'people'} will be invited
                      </p>
                      {csvImportedEmails.length > 0 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setInvitedFollowers(prev =>
                              prev.filter(email => !csvImportedEmails.includes(email))
                            );
                            setCsvImportedEmails([]);
                          }}
                          className="h-10"
                        >
                          <Trash color="red" />
                        </Button>
                      )}
                    </div>
                  )}

                  {csvUploadStatus.show && !isUploadingCsv && (
                    <div className="p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-md animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="flex items-start gap-2">
                        <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-600 flex items-center justify-center mt-0.5">
                          <span className=" text-primary dark:text-white text-xs font-bold">✓</span>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-green-900 dark:text-green-100">
                            CSV uploaded successfully!
                          </p>
                          <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                            Added {csvUploadStatus.count} new email
                            {csvUploadStatus.count !== 1 ? 's' : ''} to invite list
                            {csvUploadStatus.duplicates > 0 && (
                              <span className="ml-1">
                                ({csvUploadStatus.duplicates} duplicate
                                {csvUploadStatus.duplicates !== 1 ? 's' : ''} skipped)
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {csvImportedEmails.length === 0 && !isUploadingCsv && !csvUploadStatus.show && (
                    <div className="p-3 bg-muted/50 rounded-md border space-y-2 sm:space-y-0 sm:flex items-center justify-between">
                      <div>
                        <p className="text-xs font-medium">CSV Example (downloadable)</p>
                        <p className="text-xs text-muted-foreground">
                          One email per line, no headers
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const csv = Array.from(
                            { length: 10 },
                            (_, i) => `user${i + 1}@example.com`
                          ).join('\n');
                          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = 'emails-demo.csv';
                          document.body.appendChild(a);
                          a.click();
                          document.body.removeChild(a);
                          URL.revokeObjectURL(url);
                        }}
                      >
                        Download example CSV
                        <ExternalLink className="h-3 w-3 ml-2" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Submit */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={isSubmitting || loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting || loading}>
                {isSubmitting || loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </>
  );
});

EventEditForm.displayName = 'EventEditForm';

export default EventEditForm;
