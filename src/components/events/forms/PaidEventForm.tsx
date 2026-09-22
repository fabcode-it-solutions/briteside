/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import {
  DollarSign,
  FileText,
  Percent,
  Loader2,
  Wallet,
  Plus,
  ExternalLink,
  AlertCircle,
  Youtube,
} from 'lucide-react';
import { useImageUpload } from '@/hooks/useImageUpload';
import { useCategories } from '@/hooks/useCategories';
import { useCreateEvent } from '@/hooks/useEvents';
import { useGroupsList } from '@/hooks/useGroups';
import { useUnsavedChanges } from '@/hooks/useUnsavedChanges';
import { MediaItem } from '@/components/ui/MediaUpload';
import MerchandiseForm, { Merchandise } from './MerchandiseForm';
import { PaidEventSchema, TicketTier, VirtualDetails, VenueProfile } from '@/types/event';
import { Venue } from '@/types/venue';
import { useUserStore } from '@/stores/userStore';
import RevenueCalculator from './RevenueCalculator';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';
import { Slider } from '@/components/ui/Slider';
import { FormField, Form, FormItem, FormLabel } from '@/components/ui/Form';
import { Button } from '@/components/ui/Button';
import TicketTierInlineForm from './TicketTierForm';
import InviteFollowers from './InviteFollowers';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import HostTypeSelector from './freeEvent/HostTypeSelector';
import CoverImageUploader from './freeEvent/CoverImageUploader';
import CategorySelector from './freeEvent/CategorySelector';
import EventBasicInfo from './freeEvent/EventBasicInfo';
import EventHighlights from './freeEvent/EventHighlights';
import EventSessionsManager, { EventSession, RecurrenceRule } from './freeEvent/EventSessions';
import VenueAndCapacity from './freeEvent/VenueAndCapacity';
import VenueProfileEditor from './freeEvent/VenueProfileEditor';
import EventSettingsToggles from './freeEvent/EventSettingsToggles';
import AdditionalMediaUploader from './freeEvent/AdditionalMedia';
import { EventTypeSelector } from './paidEvent/EventTypeSelector';
import { UnsavedChangesDialog } from '@/components/ui/UnsavedChangesDialog';
import OrganizerRequiredModal from '@/components/organizer/profile/OrganizerRequiredModal';

type PaidEventInput = z.infer<typeof PaidEventSchema>;

interface PaidEventFormProps {
  onBack: () => void;
}

const PaidEventForm = React.memo(({ onBack }: PaidEventFormProps) => {
  const router = useRouter();
  const user = useUserStore(s => s.user);
  const userId = user?.id;
  const isOrganizer = useUserStore(s => s.isOrganizer());

  const [highlights, setHighlights] = useState<string[]>([]);
  const [hostType, setHostType] = useState<'organizer' | 'group'>('organizer');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [eventLocationType, setEventLocationType] = useState<'in-person' | 'virtual'>('in-person');
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [virtualPlatform, setVirtualPlatform] = useState<string>('');
  const [virtualDetails, setVirtualDetails] = useState<Partial<VirtualDetails>>({});
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [coverImages, setCoverImages] = useState<MediaItem[]>([]);
  const [eventMedia, setEventMedia] = useState<MediaItem[]>([]);
  const [invitedFollowers, setInvitedFollowers] = useState<string[]>([]);
  const [tickets, setTickets] = useState<TicketTier[]>([]);
  const [merchandise, setMerchandise] = useState<Merchandise[]>([]);
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [venueProfileData, setVenueProfileData] = useState<Partial<VenueProfile>>({});
  const [isVenueProfileModalOpen, setIsVenueProfileModalOpen] = useState(false);

  /** True only when all required venue profile fields are filled */
  const venueProfileFilled =
    !!venueProfileData.description &&
    !!venueProfileData.contactEmail &&
    (venueProfileData.amenities?.length ?? 0) > 0;

  const handleVenueProfileChange = useCallback((profile: Partial<VenueProfile>) => {
    setVenueProfileData(profile);
  }, []);
  const [platformFeePercentage, setPlatformFeePercentage] = useState(10);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [promotionMessage, setPromotionMessage] = useState('');
  const [organizerCreated, setOrganizerCreated] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [csvData, setCsvData] = useState<string[]>([]);
  const [csvUploading, setCsvUploading] = useState(false);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [modalDismissed, setModalDismissed] = useState(false);

  // ── Session / recurrence state ─────────────────────────────────────────────
  const [eventSessions, setEventSessions] = useState<EventSession[]>([
    {
      id: '1',
      title: '',
      description: '',
      date: undefined,
      startTime: '',
      endTime: '',
      endDate: undefined,
    },
  ]);
  const [recurrenceRule, setRecurrenceRule] = useState<RecurrenceRule | null>(null);

  const [validationErrors, setValidationErrors] = useState<{
    coverImages?: string;
    categories?: string;
    sessions?: string;
    groupId?: string;
    capacity?: string;
    tickets?: string;
    invitations?: string;
    virtualDetails?: string;
    venueProfile?: string;
  }>({});

  const { uploadFile, uploading: imageUploading } = useImageUpload();
  const { categories, loading: categoriesLoading } = useCategories();
  const { createEvent, loading: createLoading } = useCreateEvent();
  const { groups, loading: groupsLoading } = useGroupsList({
    tab: 'myGroups',
    userId,
    isAuthenticated: !!userId,
  });
  const toast = useToast();

  const form = useForm<PaidEventInput>({
    resolver: zodResolver(PaidEventSchema) as any,
    defaultValues: {
      title: '',
      eventType: 'public',
      isFree: false,
      capacity: 50,
      platformFeePercentage: 10,
      isRefundable: false,
      refundCutoffDays: 3,
      showAttendeeCount: false,
      refundPolicy: '',
      youtubeVideoUrl: '',
      isChatEnabled: true,
      showLikeCount: true,
    },
  });

  const {
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = form;

  const isRefundableValue = watch('isRefundable');
  const watchedCapacity = watch('capacity');
  const watchedYoutubeUrl = watch('youtubeVideoUrl');

  // ── Unsaved-changes detection ──────────────────────────────────────────────
  useEffect(() => {
    const hasChanges =
      coverImages.length > 0 ||
      selectedCategories.length > 0 ||
      form.getValues('title') !== '' ||
      form.getValues('description') !== '' ||
      eventMedia.length > 0 ||
      highlights.length > 0 ||
      eventSessions.some(s => s.title || s.description || s.date) ||
      recurrenceRule !== null ||
      tickets.length > 0 ||
      merchandise.length > 0 ||
      invitedFollowers.length > 0 ||
      (watchedYoutubeUrl ?? '').trim() !== '';

    setHasUnsavedChanges(hasChanges);
  }, [
    coverImages,
    selectedCategories,
    eventMedia,
    highlights,
    eventSessions,
    recurrenceRule,
    tickets,
    merchandise,
    invitedFollowers,
    watchedYoutubeUrl,
    form,
  ]);

  const {
    allowNavigation,
    blockNavigation,
    showDialog,
    setShowDialog,
    handleNavigation,
    pendingNavigationRef,
  } = useUnsavedChanges({
    hasUnsavedChanges,
    enabled: !isSubmitting && !isSavingDraft,
  });

  const handleSaveAsDraftFromDialog = async () => {
    setIsSavingDraft(true);
    try {
      await handleDraft();
      allowNavigation();
      setHasUnsavedChanges(false);
      setShowDialog(false);
      setTimeout(() => {
        if (pendingNavigationRef.current) {
          pendingNavigationRef.current();
          pendingNavigationRef.current = null;
        } else {
          router.back();
        }
      }, 100);
    } catch (error) {
      console.error('Failed to save draft:', error);
      blockNavigation();
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleDiscardChanges = () => {
    allowNavigation();
    setHasUnsavedChanges(false);
    setShowDialog(false);
    setTimeout(() => {
      if (pendingNavigationRef.current) {
        pendingNavigationRef.current();
        pendingNavigationRef.current = null;
      } else {
        router.back();
      }
    }, 0);
  };

  const handleCancelNavigation = () => {
    blockNavigation();
    setShowDialog(false);
    pendingNavigationRef.current = null;
  };

  // ── CSV upload ─────────────────────────────────────────────────────────────
  const handleCsvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setCsvError('Please upload a valid CSV file.');
      toast.error('Please upload a valid CSV file.');
      return;
    }

    setCsvUploading(true);
    setCsvError(null);

    const reader = new FileReader();
    reader.onload = e => {
      try {
        const text = e.target?.result as string;
        const lines = text
          .split(/\r?\n/)
          .map(line => line.trim())
          .filter(line => line.length > 0);

        if (lines.length === 0) {
          setCsvError('CSV file is empty. Please provide at least one email address.');
          toast.error('CSV file is empty.');
          setCsvUploading(false);
          return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const validEmails: string[] = [];
        const invalidLines: number[] = [];

        lines.forEach((line, index) => {
          const email = line.includes(',') ? line.split(',')[0].trim() : line;
          if (emailRegex.test(email)) {
            if (!validEmails.includes(email) && !invitedFollowers.includes(email)) {
              validEmails.push(email);
            }
          } else {
            invalidLines.push(index + 1);
          }
        });

        if (invalidLines.length > 0 && validEmails.length === 0) {
          setCsvError(
            `No valid emails found. Invalid format on line(s): ${invalidLines.slice(0, 5).join(', ')}${
              invalidLines.length > 5 ? '...' : ''
            }`
          );
          toast.error('No valid email addresses found in CSV file.');
          setCsvUploading(false);
          return;
        }

        if (validEmails.length === 0) {
          setCsvError('No new email addresses found. All emails may already be invited.');
          toast.error('No new emails to add.');
          setCsvUploading(false);
          return;
        }

        setInvitedFollowers(prev => [...prev, ...validEmails]);
        setCsvData(validEmails);

        const successMessage = `Successfully added ${validEmails.length} email${
          validEmails.length > 1 ? 's' : ''
        } from CSV file.`;
        const warningMessage =
          invalidLines.length > 0
            ? ` ${invalidLines.length} invalid email${invalidLines.length > 1 ? 's were' : ' was'} skipped.`
            : '';
        toast.success(successMessage + warningMessage);
        setCsvError(null);
      } catch (error) {
        console.error('Error parsing CSV:', error);
        setCsvError('Failed to parse CSV file. Please check the file format.');
        toast.error('Failed to parse CSV file.');
      } finally {
        setCsvUploading(false);
      }
    };

    reader.onerror = () => {
      setCsvError('Failed to read CSV file. Please try again.');
      toast.error('Failed to read CSV file.');
      setCsvUploading(false);
    };

    reader.readAsText(file);
    event.target.value = '';
  };

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleHostTypeChange = (type: 'organizer' | 'group') => {
    setHostType(type);
    if (type === 'organizer') setSelectedGroupId('');
  };

  const handleGroupSelect = (groupId: string) => {
    setSelectedGroupId(groupId);
    if (groupId) setValidationErrors(prev => ({ ...prev, groupId: undefined }));
  };

  const handleCategoryToggle = (categoryId: string) => {
    const isSelected = selectedCategories.includes(categoryId);
    let newCategories: string[];
    if (isSelected) {
      newCategories = selectedCategories.filter(id => id !== categoryId);
    } else if (selectedCategories.length < 3) {
      newCategories = [...selectedCategories, categoryId];
    } else {
      return;
    }
    setSelectedCategories(newCategories);
    form.setValue('categoryIds', newCategories);
    if (newCategories.length > 0) {
      setValidationErrors(prev => ({ ...prev, categories: undefined }));
    }
  };

  const handleCoverImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    files.forEach(file => {
      if (coverImages.length >= 5) {
        toast.error('Maximum 5 cover images allowed');
        return;
      }
      const reader = new FileReader();
      reader.onload = e => {
        const newMedia: MediaItem = {
          id: Math.random().toString(36).substr(2, 9),
          file,
          preview: e.target?.result as string,
          caption: '',
          type: 'image',
        };
        setCoverImages(prev => {
          const updated = [...prev, newMedia];
          if (updated.length > 0)
            setValidationErrors(prev => ({ ...prev, coverImages: undefined }));
          return updated;
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = e => {
        const newMedia: MediaItem = {
          id: Math.random().toString(36).substr(2, 9),
          file,
          preview: e.target?.result as string,
          caption: '',
          type: file.type.startsWith('video/') ? 'video' : 'image',
        };
        setEventMedia(prev => [...prev, newMedia]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleCoverImageFromPicker = useCallback((items: MediaItem[]) => {
    setCoverImages(prev => {
      const combined = [...prev, ...items].slice(0, 5);
      if (combined.length > 0) setValidationErrors(p => ({ ...p, coverImages: undefined }));
      return combined;
    });
  }, []);

  const handleMediaFromPicker = useCallback((items: MediaItem[]) => {
    setEventMedia(prev => [...prev, ...items]);
  }, []);

  const removeCoverImage = (id: string) => setCoverImages(prev => prev.filter(m => m.id !== id));
  const removeMedia = (id: string) => setEventMedia(prev => prev.filter(m => m.id !== id));
  const updateMediaCaption = (id: string, caption: string) =>
    setEventMedia(prev => prev.map(m => (m.id === id ? { ...m, caption } : m)));
  const updateCoverImageCaption = (id: string, caption: string) =>
    setCoverImages(prev => prev.map(m => (m.id === id ? { ...m, caption } : m)));

  const addHighlight = () => {
    if (highlights.length < 5) setHighlights(prev => [...prev, '']);
  };
  const removeHighlight = (index: number) =>
    setHighlights(prev => prev.filter((_, i) => i !== index));
  const updateHighlight = (index: number, value: string) => {
    if (value.length <= 30) setHighlights(prev => prev.map((h, i) => (i === index ? value : h)));
  };

  const addSession = () => {
    setEventSessions(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        title: '',
        description: '',
        date: undefined,
        startTime: '',
        endTime: '',
        endDate: undefined,
      },
    ]);
  };

  const removeSession = (id: string) => {
    if (eventSessions.length > 1) setEventSessions(prev => prev.filter(s => s.id !== id));
  };

  const updateSession = (id: string, field: keyof EventSession, value: any) => {
    setEventSessions(prev => {
      const updated = prev.map(s => (s.id === id ? { ...s, [field]: value } : s));
      const hasValidSession = updated.some(s => s.date && s.startTime && s.endTime);
      if (hasValidSession) setValidationErrors(prev => ({ ...prev, sessions: undefined }));
      return updated;
    });
  };

  const handleCapacityChange = (value: number) => {
    const max = venueProfileData.capacity ?? 50000;
    form.setValue('capacity', Math.min(value, max));
  };

  // ── DateTime validation ────────────────────────────────────────────────────
  const validateDateTime = (
    date: Date,
    startTime: string,
    endTime: string,
    endDate: Date | undefined
  ): { valid: boolean; error?: string } => {
    if (!date || !startTime || !endTime)
      return { valid: false, error: 'Date and times are required' };

    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const sessionDate = new Date(date);
    sessionDate.setHours(0, 0, 0, 0);

    if (sessionDate < now) return { valid: false, error: 'Session date cannot be in the past' };

    const [sh, sm] = startTime.split(':').map(Number);
    if (sessionDate.getTime() === now.getTime()) {
      const nowMins = new Date().getHours() * 60 + new Date().getMinutes();
      if (sh * 60 + sm <= nowMins)
        return { valid: false, error: 'Start time cannot be in the past' };
    }

    const [eh, em] = endTime.split(':').map(Number);
    const resolvedEndDate = endDate ?? date;
    const startDT = new Date(date);
    startDT.setHours(sh, sm, 0, 0);
    const endDT = new Date(resolvedEndDate);
    endDT.setHours(eh, em, 0, 0);

    if (endDT <= startDT)
      return { valid: false, error: 'End date/time must be after start date/time' };
    return { valid: true };
  };

  // ── Form validation ────────────────────────────────────────────────────────
  const validateForm = (): { isValid: boolean; errors: typeof validationErrors } => {
    const errs: typeof validationErrors = {};
    let isValid = true;

    if (coverImages.length === 0) {
      errs.coverImages = 'At least 1 cover image is required';
      isValid = false;
    }

    if (selectedCategories.length === 0) {
      errs.categories = 'Please select at least 1 category';
      isValid = false;
    }

    if (hostType === 'group' && !selectedGroupId) {
      errs.groupId = 'Please select a group to host this event';
      isValid = false;
    }

    if (!recurrenceRule) {
      const validSessions = eventSessions.filter(s => s.date && s.startTime && s.endTime);
      if (validSessions.length === 0) {
        errs.sessions =
          'At least one session with date and time is required (or configure a recurring series)';
        isValid = false;
      }
    }

    if (tickets.length === 0) {
      errs.tickets = 'At least one ticket tier is required for paid events';
      isValid = false;
    }

    // ── Venue profile required when venue is selected ────────────────────
    if (eventLocationType === 'in-person' && selectedVenue && !venueProfileFilled) {
      errs.venueProfile = 'Please add venue details for this event';
      isValid = false;
    }

    if (eventLocationType === 'virtual') {
      if (!virtualPlatform) {
        errs.virtualDetails = 'Please select a virtual platform';
        isValid = false;
      } else if (virtualPlatform === 'briteside') {
        if (!virtualDetails.duration || !virtualDetails.maxAttendees) {
          errs.virtualDetails = 'Duration and max attendees are required for Briteside events';
          isValid = false;
        }
      } else if (virtualPlatform === 'other') {
        if (!virtualDetails.platformName || !virtualDetails.meetingLink) {
          errs.virtualDetails = 'Platform name and meeting link are required';
          isValid = false;
        }
      } else {
        if (!virtualDetails.meetingLink) {
          errs.virtualDetails = 'Meeting link is required for virtual events';
          isValid = false;
        }
      }
    }

    return { isValid, errors: errs };
  };

  // ── Submit handler ─────────────────────────────────────────────────────────
  const handleEventSubmit = async (data: PaidEventInput, status: 'draft' | 'published') => {
    try {
      setError(null);
      setIsSubmitting(true);
      setLoadingMessage(status === 'draft' ? 'Saving draft...' : 'Creating event...');

      if (hostType === 'group' && !selectedGroupId && status === 'published') {
        throw new Error('Please select a group to host this event');
      }

      const formatDateTime = (date: Date, timeString: string): string => {
        const [hours, minutes] = timeString.split(':');
        const newDate = new Date(date);
        newDate.setHours(parseInt(hours, 10));
        newDate.setMinutes(parseInt(minutes, 10));
        newDate.setSeconds(0);
        newDate.setMilliseconds(0);
        return newDate.toISOString();
      };

      if (status === 'published' && coverImages.length === 0) {
        throw new Error('At least 1 cover image is required');
      }

      // Cover images: items from picker have no file — use preview (URL) directly
      const coverImageUrls: string[] = [];
      for (const media of coverImages) {
        if (!media.file) {
          coverImageUrls.push(media.preview);
        } else {
          try {
            const imageUrl = await uploadFile(media.file, 'event');
            coverImageUrls.push(imageUrl);
          } catch (error) {
            console.error('Failed to upload cover image:', error);
            throw new Error('Failed to upload one or more cover images. Please try again.');
          }
        }
      }

      // Additional media: items from picker have no file — use preview (URL) directly
      const mediaUrls: Array<{ url: string; caption: string; type: string }> = [];
      for (const media of eventMedia) {
        if (!media.file) {
          mediaUrls.push({ url: media.preview, caption: media.caption, type: media.type });
        } else {
          try {
            const mediaUrl = await uploadFile(media.file, 'event');
            mediaUrls.push({ url: mediaUrl, caption: media.caption, type: media.type });
          } catch (error) {
            console.error('Failed to upload media:', error);
          }
        }
      }

      setLoadingMessage('Preparing event details...');

      // ── Build sessions ─────────────────────────────────────────────────────
      let formattedSessions: any[] | undefined = undefined;

      if (!recurrenceRule) {
        formattedSessions = eventSessions
          .filter(s => s.date && s.startTime && s.endTime)
          .map(session => {
            if (status === 'published') {
              const validation = validateDateTime(
                session.date!,
                session.startTime,
                session.endTime,
                session.endDate
              );
              if (!validation.valid) {
                throw new Error(`Session validation failed: ${validation.error}`);
              }
            }

            try {
              const resolvedEndDate = session.endDate ?? session.date!;
              return {
                title: session.title || data.title || 'Untitled Event',
                description: session.description || data.description || '',
                date: session.date!.toISOString(),
                startTime: formatDateTime(session.date!, session.startTime),
                endTime: formatDateTime(resolvedEndDate, session.endTime),
              };
            } catch (err) {
              console.error('Error formatting session:', err);
              throw new Error('Invalid date or time format in session');
            }
          });

        if (status === 'published' && (!formattedSessions || formattedSessions.length === 0)) {
          throw new Error('At least one session with valid date and time is required');
        }
      }

      // Virtual details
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

      // ── Payload ────────────────────────────────────────────────────────────
      const eventData: Record<string, unknown> = {
        title: data.title || 'Untitled Event',
        description: data.description || '',
        isChatEnabled: data.isChatEnabled ?? true,
        categoryIds: selectedCategories.length > 0 ? selectedCategories : undefined,
        eventType: data.eventType,
        eventStatus: status,
        eventMode: eventLocationType === 'in-person' ? 'in_person' : 'virtual',
        virtualDetails: buildVirtualDetails(),
        isFree: false,
        capacity: data.capacity,
        venueId: selectedVenue?.id || null,
        venueProfile: selectedVenue && venueProfileFilled ? venueProfileData : undefined,
        attendReason: data.additionalDetails,
        eventHighlights: highlights.filter(h => h.trim()),
        showAttendeeCount: data.showAttendeeCount ?? true,
        groupId: hostType === 'group' ? selectedGroupId : null,
        hostedBy: hostType,
        coverImages: coverImageUrls.length > 0 ? coverImageUrls : undefined,
        platformFeePercentage,
        isRefundable: data.isRefundable,
        refundCutoffDays: data.refundCutoffDays,
        tickets: tickets.length > 0 ? tickets : undefined,
        merchandise: merchandise.length > 0 ? merchandise : undefined,
        media: mediaUrls.length > 0 ? mediaUrls : undefined,
        invitations: invitedFollowers.length > 0 ? invitedFollowers : undefined,
        refundPolicy: data.refundPolicy,
        youtubeVideoUrl: data.youtubeVideoUrl?.trim() || null,
        showLikeCount: data.showLikeCount ?? true,
        presetId: selectedPresetId ?? undefined,
      };

      if (recurrenceRule) {
        eventData.recurrenceRule = recurrenceRule;
      } else {
        eventData.sessions =
          formattedSessions && formattedSessions.length > 0 ? formattedSessions : undefined;
      }

      const organizerId = useUserStore.getState().getOrganizerId();
      if (!organizerId) throw new Error('Organizer profile required to create events');

      setLoadingMessage(status === 'draft' ? 'Saving draft...' : 'Publishing event...');
      const event = await createEvent(eventData, organizerId);

      if (selectedGroups.length > 0) {
        setLoadingMessage('Promoting event to groups...');
        try {
          await apiClient.post(`/groups/events/${event.id}/promote`, {
            groupIds: selectedGroups,
            message: promotionMessage.trim(),
          });
        } catch (promoteErr) {
          console.error('Failed to promote event in groups:', promoteErr);
        }
      }

      setHasUnsavedChanges(false);
      allowNavigation();

      toast.success(
        status === 'draft' ? 'Event saved as draft successfully' : 'Event published successfully'
      );

      setTimeout(() => {
        router.push(`/events/${event.slug}`);
      }, 1000);
    } catch (err) {
      console.error('ERROR in handleEventSubmit:', err);
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(errorMessage);
      toast.error(errorMessage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      throw err;
    } finally {
      setIsSubmitting(false);
      setLoadingMessage('');
    }
  };

  const onSubmit: SubmitHandler<PaidEventInput> = async data => {
    const validation = validateForm();
    if (!validation.isValid) {
      setValidationErrors(validation.errors);
      setError('Please fix the errors below');
      toast.error('Please fix validation errors before publishing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setValidationErrors({});
    setError(null);
    await handleEventSubmit(data, 'published');
  };

  const handleDraft = async () => {
    setValidationErrors({});
    setError(null);
    const data = form.getValues();
    await handleEventSubmit(data as PaidEventInput, 'draft');
  };

  const isDisabled =
    isSubmitting || createLoading || imageUploading || (!isOrganizer && !organizerCreated);
  const showModal = !isOrganizer && !organizerCreated && !modalDismissed;

  return (
    <>
      {isSubmitting && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-12 w-12  text-primary dark:text-white dark:text-white animate-spin" />
            {loadingMessage && (
              <p className="text-sm  text-primary dark:text-white dark:text-white font-medium">
                {loadingMessage}
              </p>
            )}
          </div>
        </div>
      )}

      <UnsavedChangesDialog
        open={showDialog}
        onOpenChange={setShowDialog}
        onSaveAsDraft={handleSaveAsDraftFromDialog}
        onDiscardChanges={handleDiscardChanges}
        onCancel={handleCancelNavigation}
        isSaving={isSavingDraft}
      />
      <OrganizerRequiredModal
        open={showModal}
        onOpenChange={open => {
          if (!open) setModalDismissed(true);
        }}
        onContinue={() => router.push('/create-organizer-profile')}
      />

      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 text-center">Create Paid Event</h1>
        </div>

        {!isOrganizer && !organizerCreated && modalDismissed && (
          <div
            className="flex items-center justify-between gap-4 p-4 rounded-xl text-sm mb-3"
            style={{
              background: 'rgba(251,191,36,0.08)',
              border: '1px solid rgba(251,191,36,0.2)',
            }}
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0" style={{ color: '#fbbf24' }} />
              <span className="font-medium" style={{ color: '#fcd34d' }}>
                You&rsquo;ll need an Organizer Profile before you can publish this event.
              </span>
            </div>
          </div>
        )}

        <HostTypeSelector
          hostType={hostType}
          selectedGroupId={selectedGroupId}
          groups={groups}
          groupsLoading={groupsLoading}
          onHostTypeChange={handleHostTypeChange}
          onGroupSelect={handleGroupSelect}
          selectedPresetId={selectedPresetId}
          onPresetChange={setSelectedPresetId}
        />

        <EventTypeSelector
          eventLocationType={eventLocationType}
          virtualPlatform={virtualPlatform}
          virtualDetails={virtualDetails}
          onLocationTypeChange={setEventLocationType}
          onVirtualPlatformChange={setVirtualPlatform}
          onVirtualDetailsChange={setVirtualDetails}
        />

        <div className="sm:bg-background rounded-xl shadow-sm sm:border sm:border-input p-3 sm:p-6 mt-8">
          <div className="pb-6">
            <h1 className="text-2xl font-bold  text-primary dark:text-white dark:text-white mb-2">
              Event Details
            </h1>
            <p className="text-muted-foreground">Fill in the information about your event</p>
          </div>

          {(error || Object.values(validationErrors).some(Boolean)) && (
            <div className="mb-6 p-4 bg-destructive/10 border-2 border-destructive rounded-lg">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-destructive flex items-center justify-center">
                  <span className=" text-primary dark:text-white dark:text-white text-xs font-bold">
                    !
                  </span>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-destructive mb-2">
                    {error || 'Please fix the following errors:'}
                  </h4>
                  {Object.values(validationErrors).some(Boolean) && (
                    <ul className="space-y-1">
                      {Object.entries(validationErrors).map(([key, value]) =>
                        value ? (
                          <li
                            key={key}
                            className="text-sm text-destructive flex items-center gap-2"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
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

          <Form {...form}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Cover images */}
              <div className="space-y-2">
                <CoverImageUploader
                  coverImages={coverImages}
                  onUpload={handleCoverImageUpload}
                  onCaptionUpdate={updateCoverImageCaption}
                  onRemove={removeCoverImage}
                  disabled={createLoading || imageUploading}
                  onMediaSelect={handleCoverImageFromPicker}
                />
                {validationErrors.coverImages && (
                  <p className="text-sm text-destructive flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                    {validationErrors.coverImages}
                  </p>
                )}
              </div>

              {/* Categories */}
              <div className="space-y-2">
                <CategorySelector
                  categories={categories}
                  selectedCategories={selectedCategories}
                  onCategoryToggle={handleCategoryToggle}
                />
                {validationErrors.categories && (
                  <p className="text-sm text-destructive flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                    {validationErrors.categories}
                  </p>
                )}
              </div>

              <EventBasicInfo form={form} error={error} />

              {/* YouTube Video URL */}
              <FormField
                control={form.control}
                name="youtubeVideoUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      YouTube Video URL
                      <span className="text-muted-foreground font-normal text-xs">(Optional)</span>
                    </FormLabel>
                    <div className="relative">
                      <input
                        {...field}
                        type="url"
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      />
                    </div>
                    {errors.youtubeVideoUrl && (
                      <p className="text-sm text-destructive flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                        {errors.youtubeVideoUrl.message}
                      </p>
                    )}
                  </FormItem>
                )}
              />

              <EventHighlights
                highlights={highlights}
                onAdd={addHighlight}
                onRemove={removeHighlight}
                onUpdate={updateHighlight}
              />

              {/* Sessions */}
              <div className="space-y-2">
                <EventSessionsManager
                  sessions={eventSessions}
                  onAdd={addSession}
                  onRemove={removeSession}
                  onUpdate={updateSession}
                  onRecurrenceChange={rule => {
                    setRecurrenceRule(rule);
                    if (rule) setValidationErrors(prev => ({ ...prev, sessions: undefined }));
                  }}
                />
                {validationErrors.sessions && (
                  <p className="text-sm text-destructive flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                    {validationErrors.sessions}
                  </p>
                )}
              </div>

              {/* Venue & capacity */}
              {/* Venue & Capacity - Only for In-Person Events */}
              {eventLocationType === 'in-person' && (
                <div className="space-y-2">
                  <VenueAndCapacity
                    form={form}
                    selectedVenue={selectedVenue}
                    onVenueSelect={venue => {
                      setSelectedVenue(venue);
                      form.setValue('venueId', venue?.id);
                      setValidationErrors(prev => ({ ...prev, capacity: undefined }));
                      if (venue) {
                        setIsVenueProfileModalOpen(true);
                        setValidationErrors(prev => ({ ...prev, venueProfile: undefined }));
                      }
                    }}
                    onCapacityChange={handleCapacityChange}
                    onEditProfile={() => {
                      setIsVenueProfileModalOpen(true);
                      setValidationErrors(prev => ({ ...prev, venueProfile: undefined }));
                    }}
                    venueProfileFilled={venueProfileFilled}
                  />
                  {validationErrors.capacity && (
                    <p className="text-sm text-destructive flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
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
                  {selectedVenue && (
                    <VenueProfileEditor
                      isOpen={isVenueProfileModalOpen}
                      onClose={() => setIsVenueProfileModalOpen(false)}
                      onSave={profile => {
                        handleVenueProfileChange(profile);
                        setValidationErrors(prev => ({ ...prev, venueProfile: undefined }));
                      }}
                      initialProfile={
                        venueProfileFilled ? (venueProfileData as VenueProfile) : null
                      }
                      venueName={selectedVenue.name}
                    />
                  )}
                </div>
              )}

              {/* Ticket tiers */}
              <div className="space-y-2">
                <TicketTierInlineForm
                  tickets={tickets}
                  onTicketsChange={newTickets => {
                    setTickets(newTickets);
                    if (newTickets.length > 0)
                      setValidationErrors(prev => ({ ...prev, tickets: undefined }));
                  }}
                  remainingCapacity={(() => {
                    const cap = Number(watch('capacity') || 0);
                    if (!cap) return undefined;
                    return Math.max(
                      0,
                      cap - tickets.reduce((s, t) => s + (t.quantityAvailable || 0), 0)
                    );
                  })()}
                  maxAttendees={Number(watch('capacity') || 0)}
                />
                {validationErrors.tickets && (
                  <p className="text-sm text-destructive flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                    {validationErrors.tickets}
                  </p>
                )}
              </div>

              {/* Platform fee */}
              <div className="p-6 border border-input rounded-lg bg-card text-card-foreground shadow-sm space-y-4">
                <div className="flex items-center gap-2">
                  <Percent className="h-4 w-4 text-muted-foreground" />
                  <label className="text-sm font-medium text-primary dark:text-white">
                    Event Operations and Platform Fees
                  </label>
                </div>
                <p className="text-sm text-muted-foreground">
                  Select the percentage fee that will be added to each ticket sold
                </p>
                <FormField
                  control={form.control}
                  name="platformFeePercentage"
                  render={({ field }) => (
                    <FormItem>
                      <p className="mb-3">Fee Percentage: {field.value}%</p>
                      <div className="space-y-3 px-2">
                        <Slider
                          value={[field.value]}
                          onValueChange={value => {
                            field.onChange(value[0]);
                            setPlatformFeePercentage(value[0]);
                          }}
                          max={15}
                          min={0.1}
                          step={0.1}
                          className="w-full mb-2"
                        />
                        <div className="flex space-x-4 justify-between">
                          {[0, 5, 10, 15].map(percentage => {
                            const isActive = field.value === percentage;
                            return (
                              <button
                                key={percentage}
                                type="button"
                                onClick={() => {
                                  field.onChange(percentage);
                                  setPlatformFeePercentage(percentage);
                                }}
                                className={`px-3 py-1.5 rounded-md text-sm font-medium transition border ${
                                  isActive
                                    ? 'border-primary bg-primary/10 text-primary dark:text-white'
                                    : 'border-muted bg-background hover:bg-muted'
                                }`}
                              >
                                {percentage}%
                              </button>
                            );
                          })}
                        </div>
                        {field.value > 0 && <RevenueCalculator feePercentage={field.value} />}
                      </div>
                    </FormItem>
                  )}
                />
              </div>

              {/* Refund policy */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Refund Policy</CardTitle>
                  <CardDescription>Set your refund policy for ticket purchases</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="isRefundable"
                    render={({ field }) => (
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium">Offer Refunds</label>
                          <p className="text-sm text-muted-foreground">
                            Set your refund policy for ticket purchases
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => field.onChange(!field.value)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                            field.value ? 'bg-primary' : 'bg-muted'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                              field.value ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    )}
                  />
                  {isRefundableValue && (
                    <div className="space-y-4 pt-2">
                      <FormField
                        control={form.control}
                        name="refundPolicy"
                        render={({ field }) => (
                          <div className="space-y-2">
                            <label htmlFor="refundPolicy" className="text-sm font-medium">
                              Refund Policy Details
                            </label>
                            <textarea
                              id="refundPolicy"
                              {...field}
                              placeholder="E.g., Full refund available up to 7 days before the event."
                              maxLength={100}
                              rows={3}
                              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                            />
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span>Describe your refund terms for attendees</span>
                              <span
                                className={
                                  field.value?.length === 100 ? 'text-orange-500 font-medium' : ''
                                }
                              >
                                {field.value?.length || 0}/100
                              </span>
                            </div>
                            {errors.refundPolicy?.message && (
                              <p className="text-sm text-destructive">
                                {typeof errors.refundPolicy.message === 'string'
                                  ? errors.refundPolicy.message
                                  : 'Invalid input'}
                              </p>
                            )}
                          </div>
                        )}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Merchandise */}
              <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
                <div className="mb-6">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    Event Buy-Ups
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    List event merchandise, special packages and offers for sale at your event
                  </p>
                </div>
                <MerchandiseForm merchandise={merchandise} onMerchandiseChange={setMerchandise} />
              </div>

              {/* Payout */}
              <Card>
                <CardHeader>
                  <CardTitle>Payout</CardTitle>
                  <CardDescription>
                    Connect your bank account to receive payments from ticket sales
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col sm:flex-row items-center justify-between p-4 border rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <Wallet className="h-5 w-5 text-primary dark:text-white" />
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
                      className="bg-primary hover:bg-primary/90 mt-3 sm:mt-0"
                      onClick={() => window.open('https://connect.stripe.com/setup', '_blank')}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Account
                      <ExternalLink className="h-3 w-3 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Additional media */}
              <AdditionalMediaUploader
                media={eventMedia}
                onUpload={handleMediaUpload}
                onRemove={removeMedia}
                onCaptionUpdate={updateMediaCaption}
                disabled={createLoading || imageUploading}
                onMediaSelect={handleMediaFromPicker}
              />

              {/* Invitations */}
              <Card>
                <CardHeader>
                  <CardTitle>Invite People</CardTitle>
                  <CardDescription>
                    Invite people to your event by email address or upload a CSV file for bulk
                    invites
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <InviteFollowers onInvitesChange={setInvitedFollowers} />
                  {validationErrors.invitations && (
                    <p className="text-sm text-destructive flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                      {validationErrors.invitations}
                    </p>
                  )}

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Bulk Upload</label>
                    <p className="text-xs text-muted-foreground">
                      Upload a CSV file with email addresses (one per line)
                    </p>
                    <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 relative">
                      {csvUploading ? (
                        <div className="flex items-center justify-center gap-3">
                          <Loader2 className="h-6 w-6  text-primary dark:text-white dark:text-white animate-spin" />
                          <p className="text-sm text-muted-foreground">Processing CSV file...</p>
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-col items-center justify-center gap-2">
                            <FileText className="h-8 w-8 text-muted-foreground" />
                            <div className="text-center">
                              <p className="text-sm text-muted-foreground mb-1">
                                Drop CSV file here or click to upload
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Format: one email per line
                              </p>
                            </div>
                          </div>
                          <input
                            type="file"
                            accept=".csv,text/csv"
                            onChange={handleCsvUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            disabled={csvUploading}
                          />
                        </>
                      )}
                    </div>

                    {csvError && (
                      <div className="p-3 bg-destructive/10 border border-destructive rounded-md">
                        <p className="text-sm text-destructive flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                          {csvError}
                        </p>
                      </div>
                    )}

                    {csvData.length > 0 && !csvError && (
                      <div className="p-3 bg-green-500/10 border border-green-500 rounded-md">
                        <p className="text-sm text-green-600 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                          Successfully extracted {csvData.length} email
                          {csvData.length > 1 ? 's' : ''} from CSV file
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <EventSettingsToggles form={form} />

              {/* Submit */}
              <div className="flex space-x-4 pt-6">
                <Button
                  type="button"
                  className="flex-1"
                  variant="outline"
                  disabled={isDisabled}
                  onClick={handleDraft}
                >
                  {isSavingDraft ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save as Draft'
                  )}
                </Button>
                <Button type="submit" className="flex-1" disabled={isDisabled}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    'Publish Event'
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </>
  );
});

PaidEventForm.displayName = 'PaidEventForm';
export default PaidEventForm;

// import React, { useState } from 'react';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { z } from 'zod';
// import { format } from 'date-fns';
// import {
//   CalendarIcon,
//   MapPin,
//   Clock,
//   Users,
//   Image as ImageIcon,
//   Palette,
//   DollarSign,
//   Plus,
//   Trash2,
//   Upload,
//   FileText,
//   X,
//   Play,
//   Percent,
//   Mail,
//   MessageCircle,
//   Megaphone,
//   TrendingUp,
//   Star,
// } from 'lucide-react';
// import { cn } from '@/lib/utils';
// import { Input } from '@/components/ui/Input';
// import { useToast } from '@/hooks/useToast';
// import { ImageDesignTool } from '@/components/groups/components/ImageDesignTool';
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
// import { RadioGroup, RadioGroupItem } from '@/components/ui/RadioGroup';
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/Select';
// import {
//   Form,
//   FormControl,
//   FormDescription,
//   FormField,
//   FormItem,
//   FormLabel,
//   FormMessage,
// } from '@/components/ui/Form';
// import { Button } from '@/components/ui/Button';
// import { Badge } from '@/components/ui/Badge';
// import { Slider } from '@/components/ui/Slider';
// import { Textarea } from '@/components/ui/TextArea';
// import { Popover, PopoverTrigger, PopoverContent } from '@radix-ui/react-popover';
// import { Switch } from '@radix-ui/react-switch';
// import InviteFollowers from './InviteFollowers';
// import { Calendar } from '@/components/ui/Calendar';

// const tierSchema = z.object({
//   id: z.string(),
//   name: z.string().min(1, 'Tier name is required'),
//   description: z.string().min(1, 'Tier description is required'),
//   price: z.string().min(1, 'Tier price is required'),
//   capacity: z.string().optional(),
//   salesEndDate: z.date().optional(),
// });

// const eventSchema = z.object({
//   title: z
//     .string()
//     .min(1, 'Event title is required')
//     .max(100, 'Title must be less than 100 characters'),
//   description: z
//     .string()
//     .min(10, 'Description must be at least 10 characters')
//     .max(500, 'Description must be less than 500 characters'),
//   additionalDetails: z.string().optional(),
//   date: z
//     .date()
//     .nullable()
//     .refine(val => val !== null, { message: 'Event date is required' }),
//   time: z.string().min(1, 'Start time is required'),
//   endTime: z.string().min(1, 'End time is required'),
//   location: z.string().min(1, 'Event location is required'),
//   category: z.string().min(1, 'Event category is required'),
//   isPrivate: z.boolean().default(true),
//   showAttendeeCount: z.boolean().default(true),
//   offersRefunds: z.boolean().default(false),
//   refundPolicy: z.string().optional(),
//   maxAttendees: z.string().optional(),
//   image: z.string().optional(),
//   isFree: z.boolean().default(false),
//   admissionTiers: z.array(tierSchema).optional(),
//   feePercentage: z.number().min(0).max(10).default(10),
// });

// type TierData = z.infer<typeof tierSchema>;
// type EventFormData = z.infer<typeof eventSchema>;

// interface MerchandiseItem {
//   id: string;
//   name: string;
//   description: string;
//   price: string;
//   quantity: string;
//   image?: string;
// }

// interface EventSession {
//   id: string;
//   date: Date | undefined;
//   startTime: string;
//   endTime: string;
// }

// const RevenueCalculator = ({ feePercentage }: { feePercentage: number }) => {
//   const [totalTicketSales, setTotalTicketSales] = useState(22000);

//   const platformFee = (totalTicketSales * feePercentage) / 100;
//   const yourShare = platformFee * 0.5;

//   const formatCurrency = (amount: number) => {
//     return new Intl.NumberFormat('en-US', {
//       style: 'currency',
//       currency: 'USD',
//       minimumFractionDigits: 0,
//       maximumFractionDigits: 0,
//     }).format(amount);
//   };

//   return (
//     <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
//       <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-3">
//         Revenue Sharing Example
//       </p>
//       <div className="overflow-x-auto">
//         <table className="w-full text-sm">
//           <thead>
//             <tr className="border-b border-blue-200 dark:border-blue-700">
//               <th className="text-left py-2 text-blue-900 dark:text-blue-100">
//                 Total Ticket Sales
//               </th>
//               <th className="text-left py-2 text-blue-900 dark:text-blue-100">
//                 Platform Fee ({feePercentage}%)
//               </th>
//               <th className="text-left py-2 text-blue-900 dark:text-blue-100">Your Share (50%)</th>
//             </tr>
//           </thead>
//           <tbody>
//             <tr>
//               <td className="py-2 text-blue-800 dark:text-blue-200">
//                 <Input
//                   type="number"
//                   value={totalTicketSales}
//                   onChange={e => setTotalTicketSales(Number(e.target.value) || 0)}
//                   className="w-24 h-8 text-sm border-blue-300 dark:border-blue-600 bg-white dark:bg-blue-900/50"
//                   min="0"
//                   step="1000"
//                 />
//               </td>
//               <td className="py-2 text-blue-800 dark:text-blue-200">
//                 {formatCurrency(platformFee)}
//               </td>
//               <td className="py-2 font-medium text-blue-900 dark:text-blue-100">
//                 {formatCurrency(yourShare)}
//               </td>
//             </tr>
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// };

// const CreateEvent = () => {
//   const { toast } = useToast();
//   const [imagePreview, setImagePreview] = React.useState<string>('');
//   const [showDesignTool, setShowDesignTool] = React.useState(false);
//   const [invitedUserIds, setInvitedUserIds] = React.useState<string[]>([]);
//   const [admissionTiers, setAdmissionTiers] = React.useState<TierData[]>([]);
//   const [eventMedia, setEventMedia] = React.useState<
//     Array<{
//       id: string;
//       type: 'image' | 'video';
//       url: string;
//       name: string;
//       caption: string;
//     }>
//   >([]);
//   const [merchandise, setMerchandise] = React.useState<MerchandiseItem[]>([]);
//   const [selectedCategories, setSelectedCategories] = React.useState<string[]>([]);
//   const [needsTicketedSeats, setNeedsTicketedSeats] = React.useState<string>('no');
//   const [highlights, setHighlights] = React.useState<string[]>([]);
//   const [hostType, setHostType] = React.useState<'user' | 'group'>('user');
//   const [selectedGroupId, setSelectedGroupId] = React.useState<string>('');
//   const [eventSessions, setEventSessions] = React.useState<EventSession[]>([
//     { id: '1', date: undefined, startTime: '', endTime: '' },
//   ]);
//   const [eventLocationType, setEventLocationType] = React.useState<'in-person' | 'virtual'>(
//     'in-person'
//   );
//   const [virtualPlatform, setVirtualPlatform] = React.useState<string>('');

//   const form = useForm<EventFormData>({
//     resolver: zodResolver(eventSchema) as any,
//     defaultValues: {
//       title: '',
//       description: '',
//       time: '',
//       endTime: '',
//       location: '',
//       category: '',
//       isPrivate: true,
//       showAttendeeCount: true,
//       offersRefunds: false,
//       refundPolicy: '',
//       maxAttendees: '',
//       image: '',
//       isFree: false,
//       admissionTiers: [],
//       feePercentage: 10,
//     },
//   });

//   const watchIsFree = form.watch('isFree');
//   const watchOffersRefunds = form.watch('offersRefunds');

//   const onSubmit = (data: EventFormData) => {
//     const eventData = {
//       ...data,
//       categories: selectedCategories,
//       admissionTiers: admissionTiers,
//       eventMedia: eventMedia,
//     };
//     console.log('Event data:', eventData);
//     console.log('Invited users:', invitedUserIds);
//     console.log('Event media:', eventMedia);
//     console.log('Selected categories:', selectedCategories);
//     toast({
//       title: 'Event Created!',
//       description: `"${data.title}" has been successfully created${invitedUserIds.length > 0 ? ` with ${invitedUserIds.length} invitations sent.` : '.'}`,
//     });
//     // Here you would typically send the data to your backend
//   };

//   const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
//     const file = event.target.files?.[0];
//     if (file) {
//       const reader = new FileReader();
//       reader.onload = e => {
//         const result = e.target?.result as string;
//         setImagePreview(result);
//         form.setValue('image', result);
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const handleImageCreated = (imageDataUrl: string) => {
//     setImagePreview(imageDataUrl);
//     form.setValue('image', imageDataUrl);
//     setShowDesignTool(false);
//     toast({
//       title: 'Image Created!',
//       description: 'Your custom event image has been created successfully.',
//     });
//   };

//   const addTier = () => {
//     const newTier: TierData = {
//       id: Date.now().toString(),
//       name: '',
//       description: '',
//       price: '',
//       capacity: '',
//       salesEndDate: undefined,
//     };
//     setAdmissionTiers(prev => [...prev, newTier]);
//   };

//   const addDefaultTiers = () => {
//     const defaultTiers: TierData[] = [
//       {
//         id: '1',
//         name: 'Early Bird',
//         description: 'Limited time discount for early supporters',
//         price: '25.00',
//         capacity: '100',
//         salesEndDate: undefined,
//       },
//       {
//         id: '2',
//         name: 'General Admission',
//         description: 'Standard entry to the event',
//         price: '35.00',
//         capacity: '300',
//         salesEndDate: undefined,
//       },
//       {
//         id: '3',
//         name: 'VIP',
//         description: 'Premium experience with exclusive perks and priority seating',
//         price: '75.00',
//         capacity: '50',
//         salesEndDate: undefined,
//       },
//     ];
//     setAdmissionTiers(defaultTiers);
//   };

//   const removeTier = (tierId: string) => {
//     setAdmissionTiers(prev => prev.filter(tier => tier.id !== tierId));
//   };

//   const updateTier = (tierId: string, field: keyof TierData, value: string) => {
//     setAdmissionTiers(prev =>
//       prev.map(tier => (tier.id === tierId ? { ...tier, [field]: value } : tier))
//     );
//   };

//   const updateTierDate = (tierId: string, date: Date | undefined) => {
//     setAdmissionTiers(prev =>
//       prev.map(tier => (tier.id === tierId ? { ...tier, salesEndDate: date } : tier))
//     );
//   };

//   const addMerchandiseItem = () => {
//     const newItem: MerchandiseItem = {
//       id: Date.now().toString(),
//       name: '',
//       description: '',
//       price: '',
//       quantity: '',
//       image: undefined,
//     };
//     setMerchandise(prev => [...prev, newItem]);
//   };

//   const removeMerchandiseItem = (itemId: string) => {
//     setMerchandise(prev => prev.filter(item => item.id !== itemId));
//   };

//   const updateMerchandiseItem = (itemId: string, field: keyof MerchandiseItem, value: string) => {
//     setMerchandise(prev =>
//       prev.map(item => (item.id === itemId ? { ...item, [field]: value } : item))
//     );
//   };

//   const handleMerchandiseImageUpload = (
//     event: React.ChangeEvent<HTMLInputElement>,
//     itemId: string
//   ) => {
//     const file = event.target.files?.[0];
//     if (file) {
//       const reader = new FileReader();
//       reader.onload = e => {
//         const result = e.target?.result as string;
//         updateMerchandiseItem(itemId, 'image', result);
//       };
//       reader.readAsDataURL(file);
//     }
//   };

//   const addHighlight = () => {
//     if (highlights.length < 5) {
//       setHighlights(prev => [...prev, '']);
//     }
//   };

//   const removeHighlight = (index: number) => {
//     setHighlights(prev => prev.filter((_, i) => i !== index));
//   };

//   const updateHighlight = (index: number, value: string) => {
//     if (value.length <= 30) {
//       setHighlights(prev => prev.map((highlight, i) => (i === index ? value : highlight)));
//     }
//   };

//   const handleCsvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
//     const file = event.target.files?.[0];
//     if (!file) return;

//     if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
//       toast({
//         title: 'Invalid File Type',
//         description: 'Please upload a CSV file.',
//         variant: 'destructive',
//       });
//       return;
//     }

//     const reader = new FileReader();
//     reader.onload = e => {
//       const text = e.target?.result as string;
//       parseCsvAndAddInvites(text);
//     };
//     reader.readAsText(file);

//     // Reset the input
//     event.target.value = '';
//   };

//   const parseCsvAndAddInvites = (csvText: string) => {
//     const lines = csvText.split('\n').filter(line => line.trim());
//     const newInvites: string[] = [];
//     const errors: string[] = [];

//     lines.forEach((line, index) => {
//       // Remove quotes and trim whitespace
//       const email = line.replace(/[",]/g, '').trim();
//       if (!email) return;

//       if (isValidEmail(email)) {
//         // Check if already exists in current invites or new invites
//         if (!invitedUserIds.includes(email) && !newInvites.includes(email)) {
//           newInvites.push(email);
//         }
//       } else {
//         errors.push(`Line ${index + 1}: "${email}" is not a valid email address`);
//       }
//     });

//     if (newInvites.length > 0) {
//       setInvitedUserIds(prev => [...prev, ...newInvites]);
//       toast({
//         title: 'CSV Processed',
//         description: `Added ${newInvites.length} invite(s) from CSV file.`,
//       });
//     }

//     if (errors.length > 0) {
//       const maxErrors = 3;
//       const errorMessage = errors.slice(0, maxErrors).join('\n');
//       const additionalErrors =
//         errors.length > maxErrors ? `\n... and ${errors.length - maxErrors} more errors` : '';

//       toast({
//         title: 'Some entries were skipped',
//         description: errorMessage + additionalErrors,
//         variant: 'destructive',
//       });
//     }
//   };

//   const isValidEmail = (email: string) => {
//     return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
//   };

//   const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
//     const files = event.target.files;
//     if (!files) return;

//     const remainingSlots = 5 - eventMedia.length;
//     if (remainingSlots <= 0) {
//       toast({
//         title: 'Upload Limit Reached',
//         description: 'You can only upload up to 5 media files. Remove some to upload more.',
//         variant: 'destructive',
//       });
//       event.target.value = '';
//       return;
//     }

//     const filesToProcess = Array.from(files).slice(0, remainingSlots);
//     const skippedCount = files.length - filesToProcess.length;

//     filesToProcess.forEach(file => {
//       if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
//         const reader = new FileReader();
//         reader.onload = e => {
//           const url = e.target?.result as string;
//           const newMedia = {
//             id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
//             type: file.type.startsWith('video/') ? ('video' as const) : ('image' as const),
//             url,
//             name: file.name,
//             caption: '',
//           };
//           setEventMedia(prev => [...prev, newMedia]);
//         };
//         reader.readAsDataURL(file);
//       } else {
//         toast({
//           title: 'Invalid File Type',
//           description: 'Please upload only images or videos.',
//           variant: 'destructive',
//         });
//       }
//     });

//     if (skippedCount > 0) {
//       toast({
//         title: 'Some Files Skipped',
//         description: `${skippedCount} file(s) skipped due to the 5 media limit.`,
//       });
//     }

//     // Reset the input
//     event.target.value = '';
//   };

//   const removeMedia = (mediaId: string) => {
//     setEventMedia(prev => prev.filter(media => media.id !== mediaId));
//   };

//   const updateMediaCaption = (mediaId: string, caption: string) => {
//     setEventMedia(prev =>
//       prev.map(media => (media.id === mediaId ? { ...media, caption } : media))
//     );
//   };

//   return (
//     <div className="max-w-7xl mx-auto space-y-8">
//       <div className="text-center">
//         <h1 className="text-3xl font-bold bg-gradient-to-r from-attend-purple-light to-attend-purple  text-primary dark:text-white dark:text-white bg-clip-text">
//           Create New Event
//         </h1>
//         <p className="text-muted-foreground mt-2">
//           Share your event with the world or keep it private for your close friends
//         </p>
//       </div>

//       {showDesignTool ? (
//         <ImageDesignTool
//           onImageCreated={handleImageCreated}
//           onClose={() => setShowDesignTool(false)}
//         />
//       ) : (
//         <>
//           {/* Host Selection */}
//           <Card>
//             <CardHeader>
//               <CardTitle>Host</CardTitle>
//               <CardDescription>Choose who will be hosting this event</CardDescription>
//             </CardHeader>
//             <CardContent>
//               <RadioGroup
//                 value={hostType}
//                 onValueChange={value => setHostType(value as 'user' | 'group')}
//               >
//                 <div className="space-y-3">
//                   <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent cursor-pointer">
//                     <RadioGroupItem value="user" id="host-user" />
//                     <label htmlFor="host-user" className="flex-1 cursor-pointer">
//                       <div className="font-medium">Me</div>
//                       <div className="text-sm text-muted-foreground">
//                         Host this event as yourself
//                       </div>
//                     </label>
//                   </div>
//                   <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent cursor-pointer">
//                     <RadioGroupItem value="group" id="host-group" />
//                     <label htmlFor="host-group" className="flex-1 cursor-pointer">
//                       <div className="font-medium">Group</div>
//                       <div className="text-sm text-muted-foreground">
//                         Host this event on behalf of a group
//                       </div>
//                     </label>
//                   </div>
//                 </div>
//               </RadioGroup>

//               {hostType === 'group' && (
//                 <div className="mt-4">
//                   <label className="text-sm font-medium">Select Group</label>
//                   <Select value={selectedGroupId} onValueChange={setSelectedGroupId}>
//                     <SelectTrigger className="mt-2">
//                       <SelectValue placeholder="Choose a group" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="group1">Tech Enthusiasts</SelectItem>
//                       <SelectItem value="group2">Music Lovers</SelectItem>
//                       <SelectItem value="group3">Fitness Community</SelectItem>
//                       <SelectItem value="group4">Book Club</SelectItem>
//                     </SelectContent>
//                   </Select>
//                   <p className="text-xs text-muted-foreground mt-2">
//                     Only groups you manage will appear in this list
//                   </p>
//                 </div>
//               )}
//             </CardContent>
//           </Card>

//           {/* Event Type - In-Person or Virtual */}
//           <Card>
//             <CardHeader>
//               <CardTitle>Event Type</CardTitle>
//               <CardDescription>
//                 Choose whether your event will be in-person or virtual
//               </CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <RadioGroup
//                 value={eventLocationType}
//                 onValueChange={value => {
//                   setEventLocationType(value as 'in-person' | 'virtual');
//                   if (value === 'in-person') {
//                     setVirtualPlatform('');
//                   }
//                 }}
//                 className="flex gap-4"
//               >
//                 <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent cursor-pointer">
//                   <RadioGroupItem value="in-person" id="event-type-in-person" />
//                   <label htmlFor="event-type-in-person" className="flex-1 cursor-pointer">
//                     <div className="font-medium">In-Person</div>
//                     <div className="text-sm text-muted-foreground">
//                       Attendees will meet at a physical location
//                     </div>
//                   </label>
//                 </div>
//                 <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-accent cursor-pointer">
//                   <RadioGroupItem value="virtual" id="event-type-virtual" />
//                   <label htmlFor="event-type-virtual" className="flex-1 cursor-pointer">
//                     <div className="font-medium">Virtual</div>
//                     <div className="text-sm text-muted-foreground">Attendees will join online</div>
//                   </label>
//                 </div>
//               </RadioGroup>

//               {eventLocationType === 'virtual' && (
//                 <div className="space-y-2">
//                   <label className="text-sm font-medium">Virtual Platform</label>
//                   <Select value={virtualPlatform} onValueChange={setVirtualPlatform}>
//                     <SelectTrigger>
//                       <SelectValue placeholder="Select a platform" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="briteside">Briteside Video Platform</SelectItem>
//                       <SelectItem value="zoom">Zoom</SelectItem>
//                       <SelectItem value="other">Other</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//               )}
//             </CardContent>
//           </Card>

//           <Card>
//             <CardHeader>
//               <CardTitle>Event Details</CardTitle>
//               <CardDescription>Fill in the information about your event</CardDescription>
//             </CardHeader>
//             <CardContent>
//               <Form {...form}>
//                 <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
//                   {/* Event Cover Media Gallery */}
//                   <div className="space-y-2">
//                     <label className="text-sm font-medium">Event Cover Media Gallery</label>
//                     <p className="text-xs text-muted-foreground">
//                       Upload up to 5 images or videos for your event cover
//                     </p>

//                     <div className="space-y-4">
//                       {/* Uploaded Media Grid */}
//                       {eventMedia.length > 0 && (
//                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                           {eventMedia.map(media => (
//                             <Card key={media.id} className="relative overflow-hidden">
//                               <CardContent className="p-3">
//                                 <div className="relative aspect-video rounded-lg overflow-hidden bg-muted mb-3">
//                                   {media.type === 'image' ? (
//                                     <img
//                                       src={media.url}
//                                       alt={media.name}
//                                       className="w-full h-full object-cover"
//                                     />
//                                   ) : (
//                                     <video
//                                       src={media.url}
//                                       className="w-full h-full object-cover"
//                                       controls
//                                     >
//                                       <source src={media.url} />
//                                     </video>
//                                   )}
//                                   <Button
//                                     type="button"
//                                     variant="destructive"
//                                     size="sm"
//                                     className="absolute top-2 right-2"
//                                     onClick={() => removeMedia(media.id)}
//                                   >
//                                     <X className="h-4 w-4" />
//                                   </Button>
//                                   <Badge className="absolute top-2 left-2" variant="secondary">
//                                     {media.type === 'video' ? (
//                                       <Play className="h-3 w-3 mr-1" />
//                                     ) : (
//                                       <ImageIcon className="h-3 w-3 mr-1" />
//                                     )}
//                                     {media.type}
//                                   </Badge>
//                                 </div>
//                                 <div className="space-y-2">
//                                   <p className="text-xs font-medium truncate">{media.name}</p>
//                                   <Input
//                                     placeholder="Add a caption (optional)..."
//                                     value={media.caption}
//                                     onChange={e => updateMediaCaption(media.id, e.target.value)}
//                                     className="text-sm"
//                                   />
//                                 </div>
//                               </CardContent>
//                             </Card>
//                           ))}
//                         </div>
//                       )}

//                       {/* Upload Button */}
//                       {eventMedia.length < 5 && (
//                         <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors">
//                           <div className="space-y-4">
//                             <div className="flex justify-center gap-2">
//                               <ImageIcon className="h-8 w-8 text-muted-foreground" />
//                               <Play className="h-8 w-8 text-muted-foreground" />
//                             </div>
//                             <div className="flex justify-center">
//                               <label htmlFor="media-upload" className="cursor-pointer">
//                                 <Button type="button" variant="outline" asChild>
//                                   <span>
//                                     <Upload className="h-4 w-4 mr-2" />
//                                     Upload Media ({eventMedia.length}/5)
//                                   </span>
//                                 </Button>
//                               </label>
//                             </div>
//                             <input
//                               id="media-upload"
//                               type="file"
//                               accept="image/*,video/*"
//                               multiple
//                               onChange={handleMediaUpload}
//                               className="hidden"
//                             />
//                             <p className="text-sm text-muted-foreground">
//                               Drag and drop or click to upload images and videos
//                             </p>
//                           </div>
//                         </div>
//                       )}

//                       {eventMedia.length >= 5 && (
//                         <div className="p-3 bg-muted rounded-lg text-center">
//                           <p className="text-sm text-muted-foreground">
//                             Maximum of 5 media files reached. Remove a file to upload another.
//                           </p>
//                         </div>
//                       )}
//                     </div>
//                   </div>

//                   {/* Event Categories */}
//                   <div className="space-y-4">
//                     <div>
//                       <label className="text-sm font-medium">Event Categories</label>
//                       <p className="text-xs text-muted-foreground mt-1">
//                         Select up to 3 categories that best describe your event
//                       </p>
//                     </div>

//                     <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
//                       {[
//                         { value: 'music', label: 'Music', icon: '🎵' },
//                         { value: 'concert', label: 'Concert', icon: '🎤' },
//                         { value: 'party', label: 'Party', icon: '🎉' },
//                         { value: 'club', label: 'Club', icon: '🪩' },
//                         { value: 'sports', label: 'Sports', icon: '⚽' },
//                         { value: 'food', label: 'Food & Drink', icon: '🍴' },
//                         { value: 'arts', label: 'Arts & Culture', icon: '🎨' },
//                         { value: 'exhibition', label: 'Exhibition', icon: '🖼️' },
//                         { value: 'popup', label: 'Pop Up', icon: '🏪' },
//                         { value: 'business', label: 'Business', icon: '💼' },
//                         { value: 'tech', label: 'Technology', icon: '💻' },
//                         { value: 'social', label: 'Social', icon: '👥' },
//                         { value: 'education', label: 'Education', icon: '📚' },
//                         { value: 'health', label: 'Health & Wellness', icon: '🏃' },
//                         { value: 'entertainment', label: 'Entertainment', icon: '🎭' },
//                         { value: 'religious', label: 'Religious', icon: '🙏' },
//                         { value: 'charity', label: 'Charity', icon: '❤️' },
//                         { value: 'other', label: 'Other', icon: '✨' },
//                       ].map(category => {
//                         const isSelected = selectedCategories.includes(category.value);
//                         const isDisabled = !isSelected && selectedCategories.length >= 3;

//                         return (
//                           <button
//                             key={category.value}
//                             type="button"
//                             onClick={() => {
//                               if (isSelected) {
//                                 setSelectedCategories(prev =>
//                                   prev.filter(c => c !== category.value)
//                                 );
//                               } else if (selectedCategories.length < 3) {
//                                 setSelectedCategories(prev => [...prev, category.value]);
//                               } else {
//                                 toast({
//                                   title: 'Maximum Categories Reached',
//                                   description: 'You can select up to 3 categories only.',
//                                   variant: 'destructive',
//                                 });
//                               }
//                             }}
//                             disabled={isDisabled}
//                             className={cn(
//                               'relative border rounded-lg p-3 text-left transition-all',
//                               'hover:shadow-sm',
//                               isSelected
//                                 ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/20'
//                                 : 'border-muted-foreground/20 hover:border-purple-300',
//                               isDisabled && 'opacity-50 cursor-not-allowed'
//                             )}
//                           >
//                             <div className="flex items-center gap-2">
//                               <span className="text-xl">{category.icon}</span>
//                               <span className="text-sm font-medium">{category.label}</span>
//                             </div>
//                             {isSelected && (
//                               <div className="absolute top-2 right-2">
//                                 <div className="w-4 h-4 rounded-full bg-purple-600 flex items-center justify-center">
//                                   <svg
//                                     className="w-3 h-3 text-primary dark:text-white"
//                                     fill="none"
//                                     viewBox="0 0 24 24"
//                                     stroke="currentColor"
//                                   >
//                                     <path
//                                       strokeLinecap="round"
//                                       strokeLinejoin="round"
//                                       strokeWidth={2}
//                                       d="M5 13l4 4L19 7"
//                                     />
//                                   </svg>
//                                 </div>
//                               </div>
//                             )}
//                           </button>
//                         );
//                       })}
//                     </div>

//                     {selectedCategories.length > 0 && (
//                       <div className="flex flex-wrap gap-2">
//                         <span className="text-sm text-muted-foreground">Selected:</span>
//                         {selectedCategories.map(cat => {
//                           const category = [
//                             { value: 'music', label: 'Music' },
//                             { value: 'concert', label: 'Concert' },
//                             { value: 'party', label: 'Party' },
//                             { value: 'club', label: 'Club' },
//                             { value: 'sports', label: 'Sports' },
//                             { value: 'food', label: 'Food & Drink' },
//                             { value: 'arts', label: 'Arts & Culture' },
//                             { value: 'exhibition', label: 'Exhibition' },
//                             { value: 'popup', label: 'Pop Up' },
//                             { value: 'business', label: 'Business' },
//                             { value: 'tech', label: 'Technology' },
//                             { value: 'social', label: 'Social' },
//                             { value: 'education', label: 'Education' },
//                             { value: 'health', label: 'Health & Wellness' },
//                             { value: 'entertainment', label: 'Entertainment' },
//                             { value: 'religious', label: 'Religious' },
//                             { value: 'charity', label: 'Charity' },
//                             { value: 'other', label: 'Other' },
//                           ].find(c => c.value === cat);

//                           return (
//                             <Badge key={cat} variant="secondary" className="gap-1">
//                               {category?.label}
//                               <button
//                                 type="button"
//                                 onClick={() =>
//                                   setSelectedCategories(prev => prev.filter(c => c !== cat))
//                                 }
//                                 className="ml-1 hover:text-destructive"
//                               >
//                                 <X className="h-3 w-3" />
//                               </button>
//                             </Badge>
//                           );
//                         })}
//                       </div>
//                     )}
//                   </div>

//                   {/* Title */}
//                   <FormField
//                     control={form.control}
//                     name="title"
//                     render={({ field }) => (
//                       <FormItem>
//                         <FormLabel>Event Title</FormLabel>
//                         <FormControl>
//                           <Input placeholder="Enter event title..." {...field} />
//                         </FormControl>
//                         <FormMessage />
//                       </FormItem>
//                     )}
//                   />

//                   {/* Description */}
//                   <FormField
//                     control={form.control}
//                     name="description"
//                     render={({ field }) => (
//                       <FormItem>
//                         <FormLabel>Description</FormLabel>
//                         <FormControl>
//                           <Textarea
//                             placeholder="Describe your event..."
//                             className="min-h-[100px]"
//                             {...field}
//                           />
//                         </FormControl>
//                         <FormDescription>Tell people what your event is about</FormDescription>
//                         <FormMessage />
//                       </FormItem>
//                     )}
//                   />

//                   {/* Why you should attend */}
//                   <FormField
//                     control={form.control}
//                     name="additionalDetails"
//                     render={({ field }) => (
//                       <FormItem>
//                         <FormLabel>Why you should attend (Optional)</FormLabel>
//                         <FormControl>
//                           <Textarea
//                             placeholder="Tell people why they should attend this event..."
//                             className="min-h-[80px]"
//                             {...field}
//                           />
//                         </FormControl>
//                         <FormDescription>
//                           Highlight key benefits, special features, or compelling reasons to attend
//                         </FormDescription>
//                         <FormMessage />
//                       </FormItem>
//                     )}
//                   />

//                   {/* Highlights Section */}
//                   <Card>
//                     <CardHeader>
//                       <CardTitle>Event Highlights</CardTitle>
//                       <CardDescription>
//                         Add up to 5 important things attendees should know about your event (30
//                         characters each)
//                       </CardDescription>
//                     </CardHeader>
//                     <CardContent className="space-y-4">
//                       <div className="space-y-3">
//                         {highlights.map((highlight, index) => (
//                           <div key={index} className="flex gap-2 items-start">
//                             <div className="flex-1">
//                               <Input
//                                 placeholder={`Highlight ${index + 1}...`}
//                                 value={highlight}
//                                 onChange={e => updateHighlight(index, e.target.value)}
//                                 maxLength={30}
//                               />
//                               <p className="text-xs text-muted-foreground mt-1">
//                                 {highlight.length}/30 characters
//                               </p>
//                             </div>
//                             <Button
//                               type="button"
//                               variant="ghost"
//                               size="icon"
//                               onClick={() => removeHighlight(index)}
//                               className="text-destructive hover:text-destructive"
//                             >
//                               <X className="h-4 w-4" />
//                             </Button>
//                           </div>
//                         ))}

//                         {highlights.length === 0 && (
//                           <div className="text-center py-6 border-2 border-dashed border-muted-foreground/25 rounded-lg">
//                             <p className="text-sm text-muted-foreground">No highlights added yet</p>
//                             <p className="text-xs text-muted-foreground mt-1">
//                               Add key points that make your event special
//                             </p>
//                           </div>
//                         )}

//                         {highlights.length < 5 && (
//                           <Button
//                             type="button"
//                             onClick={addHighlight}
//                             variant="outline"
//                             className="w-full"
//                           >
//                             <Plus className="h-4 w-4 mr-2" />
//                             Add Highlight ({highlights.length}/5)
//                           </Button>
//                         )}
//                       </div>
//                     </CardContent>
//                   </Card>

//                   {/* Date and Time */}
//                   <div className="space-y-4">
//                     <label className="text-sm font-medium">Date & Time</label>

//                     {eventSessions.map((session, index) => (
//                       <Card key={session.id} className="relative">
//                         <CardContent className="p-4">
//                           {eventSessions.length > 1 && (
//                             <div className="flex justify-between items-center mb-3">
//                               <span className="text-sm font-medium">Session {index + 1}</span>
//                               <Button
//                                 type="button"
//                                 variant="ghost"
//                                 size="sm"
//                                 onClick={() => {
//                                   setEventSessions(prev => prev.filter(s => s.id !== session.id));
//                                 }}
//                                 className="h-8 w-8 p-0 text-destructive hover:text-destructive"
//                               >
//                                 <Trash2 className="h-4 w-4" />
//                               </Button>
//                             </div>
//                           )}

//                           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                             <div className="flex flex-col space-y-2">
//                               <label className="text-sm font-medium">Date</label>
//                               <Popover>
//                                 <PopoverTrigger asChild>
//                                   <Button
//                                     variant="outline"
//                                     className={cn(
//                                       'w-full pl-3 text-left font-normal',
//                                       !session.date && 'text-muted-foreground'
//                                     )}
//                                   >
//                                     {session.date ? (
//                                       format(session.date, 'PPP')
//                                     ) : (
//                                       <span>Pick a date</span>
//                                     )}
//                                     <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
//                                   </Button>
//                                 </PopoverTrigger>
//                                 <PopoverContent className="w-auto p-0" align="start">
//                                   <Calendar
//                                     mode="single"
//                                     selected={session.date}
//                                     onSelect={date => {
//                                       setEventSessions(prev =>
//                                         prev.map(s => (s.id === session.id ? { ...s, date } : s))
//                                       );
//                                     }}
//                                     disabled={date => date < new Date()}
//                                     initialFocus
//                                     className={cn('p-3 pointer-events-auto')}
//                                   />
//                                 </PopoverContent>
//                               </Popover>
//                             </div>

//                             <div className="flex flex-col space-y-2">
//                               <label className="text-sm font-medium">Start Time</label>
//                               <div className="relative">
//                                 <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//                                 <Input
//                                   type="time"
//                                   className="pl-10"
//                                   value={session.startTime}
//                                   onChange={e => {
//                                     setEventSessions(prev =>
//                                       prev.map(s =>
//                                         s.id === session.id
//                                           ? { ...s, startTime: e.target.value }
//                                           : s
//                                       )
//                                     );
//                                   }}
//                                 />
//                               </div>
//                             </div>

//                             <div className="flex flex-col space-y-2">
//                               <label className="text-sm font-medium">End Time</label>
//                               <div className="relative">
//                                 <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//                                 <Input
//                                   type="time"
//                                   className="pl-10"
//                                   value={session.endTime}
//                                   onChange={e => {
//                                     setEventSessions(prev =>
//                                       prev.map(s =>
//                                         s.id === session.id ? { ...s, endTime: e.target.value } : s
//                                       )
//                                     );
//                                   }}
//                                 />
//                               </div>
//                             </div>
//                           </div>
//                         </CardContent>
//                       </Card>
//                     ))}

//                     <Button
//                       type="button"
//                       variant="outline"
//                       onClick={() => {
//                         setEventSessions(prev => [
//                           ...prev,
//                           {
//                             id: Date.now().toString(),
//                             date: undefined,
//                             startTime: '',
//                             endTime: '',
//                           },
//                         ]);
//                       }}
//                       className="w-full"
//                     >
//                       <Plus className="h-4 w-4 mr-2" />
//                       Add Another Date/Time
//                     </Button>
//                   </div>

//                   {/* Location */}
//                   <FormField
//                     control={form.control}
//                     name="location"
//                     render={({ field }) => (
//                       <FormItem>
//                         <FormLabel>Location</FormLabel>
//                         <FormControl>
//                           <div className="relative">
//                             <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//                             <Input placeholder="Enter location..." className="pl-10" {...field} />
//                           </div>
//                         </FormControl>
//                         <FormMessage />
//                       </FormItem>
//                     )}
//                   />

//                   {/* Admission Section */}
//                   <div className="space-y-4">
//                     <div className="space-y-4">
//                       <div className="flex items-center justify-between">
//                         <h3 className="text-lg font-medium">Admission Tiers</h3>
//                         <Button type="button" onClick={addTier} variant="outline" size="sm">
//                           <Plus className="h-4 w-4 mr-2" />
//                           Add Tier
//                         </Button>
//                       </div>

//                       {admissionTiers.length === 0 && (
//                         <div className="text-center py-8 border-2 border-dashed border-muted-foreground/25 rounded-lg">
//                           <p className="text-muted-foreground mb-2">
//                             No admission tiers created yet
//                           </p>
//                           <p className="text-sm text-muted-foreground mb-4">
//                             Get started with pre-made tiers or create your own
//                           </p>
//                           <div className="flex gap-2 justify-center">
//                             <Button
//                               type="button"
//                               onClick={addDefaultTiers}
//                               variant="outline"
//                               size="sm"
//                             >
//                               Use Default Tiers
//                             </Button>
//                             <Button type="button" onClick={addTier} variant="outline" size="sm">
//                               <Plus className="h-4 w-4 mr-2" />
//                               Create Custom Tier
//                             </Button>
//                           </div>
//                         </div>
//                       )}

//                       {admissionTiers.map((tier, index) => (
//                         <Card key={tier.id} className="p-4">
//                           <div className="space-y-4">
//                             <div className="flex items-center justify-between">
//                               <h4 className="font-medium">Tier {index + 1}</h4>
//                               <Button
//                                 type="button"
//                                 onClick={() => removeTier(tier.id)}
//                                 variant="ghost"
//                                 size="sm"
//                                 className="text-destructive hover:text-destructive"
//                               >
//                                 <Trash2 className="h-4 w-4" />
//                               </Button>
//                             </div>

//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                               <div>
//                                 <label className="text-sm font-medium">Tier Name</label>
//                                 <Input
//                                   placeholder="e.g., General Admission, VIP"
//                                   value={tier.name}
//                                   onChange={e => updateTier(tier.id, 'name', e.target.value)}
//                                 />
//                               </div>
//                               <div>
//                                 <label className="text-sm font-medium">Price</label>
//                                 <div className="relative">
//                                   <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//                                   <Input
//                                     type="number"
//                                     placeholder="0.00"
//                                     className="pl-10"
//                                     step="0.01"
//                                     min="0"
//                                     value={tier.price}
//                                     onChange={e => updateTier(tier.id, 'price', e.target.value)}
//                                   />
//                                 </div>
//                               </div>
//                             </div>

//                             <div>
//                               <label className="text-sm font-medium">Description</label>
//                               <Textarea
//                                 placeholder="Describe what's included in this tier..."
//                                 value={tier.description}
//                                 onChange={e => updateTier(tier.id, 'description', e.target.value)}
//                                 rows={2}
//                               />
//                             </div>

//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                               <div>
//                                 <label className="text-sm font-medium">Capacity (Optional)</label>
//                                 <div className="relative">
//                                   <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//                                   <Input
//                                     type="number"
//                                     placeholder="No limit"
//                                     className="pl-10"
//                                     value={tier.capacity}
//                                     onChange={e => updateTier(tier.id, 'capacity', e.target.value)}
//                                   />
//                                 </div>
//                                 <p className="text-xs text-muted-foreground mt-1">
//                                   Maximum number of tickets for this tier
//                                 </p>
//                               </div>

//                               <div>
//                                 <label className="text-sm font-medium">
//                                   Sales End Date (Optional)
//                                 </label>
//                                 <Popover>
//                                   <PopoverTrigger asChild>
//                                     <Button
//                                       variant="outline"
//                                       className={cn(
//                                         'w-full pl-3 text-left font-normal',
//                                         !tier.salesEndDate && 'text-muted-foreground'
//                                       )}
//                                     >
//                                       {tier.salesEndDate ? (
//                                         format(tier.salesEndDate, 'PPP')
//                                       ) : (
//                                         <span>Pick a date</span>
//                                       )}
//                                       <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
//                                     </Button>
//                                   </PopoverTrigger>
//                                   <PopoverContent className="w-auto p-0" align="start">
//                                     <Calendar
//                                       mode="single"
//                                       selected={tier.salesEndDate}
//                                       onSelect={date => updateTierDate(tier.id, date)}
//                                       disabled={date => date < new Date()}
//                                       initialFocus
//                                       className={cn('p-3 pointer-events-auto')}
//                                     />
//                                   </PopoverContent>
//                                 </Popover>
//                                 <p className="text-xs text-muted-foreground mt-1">
//                                   When sales for this tier should end
//                                 </p>
//                               </div>
//                             </div>
//                           </div>
//                         </Card>
//                       ))}

//                       {/* Fee Percentage Section */}
//                       <Card className="p-4">
//                         <div className="space-y-4">
//                           <div className="flex items-center gap-2">
//                             <Percent className="h-4 w-4 text-muted-foreground" />
//                             <h4 className="font-medium">Event Operations and Platform Fees</h4>
//                           </div>
//                           <p className="text-sm text-muted-foreground">
//                             Select the percentage fee that will be added to each ticket sold
//                           </p>

//                           <FormField
//                             control={form.control}
//                             name="feePercentage"
//                             render={({ field }) => (
//                               <FormItem>
//                                 <FormLabel>Fee Percentage: {field.value}%</FormLabel>
//                                 <FormControl>
//                                   <div className="px-2">
//                                     <Slider
//                                       value={[field.value]}
//                                       onValueChange={value => field.onChange(value[0])}
//                                       max={10}
//                                       min={0}
//                                       step={0.1}
//                                       className="w-full"
//                                     />
//                                     <div className="flex justify-between text-xs text-muted-foreground mt-1">
//                                       <span>0%</span>
//                                       <span>5%</span>
//                                       <span>10%</span>
//                                     </div>
//                                   </div>
//                                 </FormControl>
//                                 <FormDescription>
//                                   This fee will be added to the ticket price and helps cover event
//                                   operations and platform costs. 50% of this revenue will be
//                                   deposited to your account within 14 days of your event to
//                                   reimburse you for some of your event costs. Event organizers who
//                                   choose to charge a percentage enjoy preferred event listings and
//                                   visibility on the Briteside platform.
//                                   <RevenueCalculator feePercentage={field.value} />
//                                 </FormDescription>
//                                 <FormMessage />
//                               </FormItem>
//                             )}
//                           />
//                         </div>
//                       </Card>
//                     </div>
//                   </div>

//                   {/* Max Attendees */}
//                   <FormField
//                     control={form.control}
//                     name="maxAttendees"
//                     render={({ field }) => (
//                       <FormItem>
//                         <FormLabel>Maximum Attendees (Optional)</FormLabel>
//                         <FormControl>
//                           <div className="relative">
//                             <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//                             <Input
//                               type="number"
//                               placeholder="No limit"
//                               className="pl-10"
//                               {...field}
//                             />
//                           </div>
//                         </FormControl>
//                         <FormDescription>Leave empty for unlimited attendees</FormDescription>
//                         <FormMessage />
//                       </FormItem>
//                     )}
//                   />

//                   {/* Merchandise Section */}
//                   <Card>
//                     <CardHeader>
//                       <CardTitle className="flex items-center gap-2">
//                         <DollarSign className="h-5 w-5 text-green-600" />
//                         Event Buy-Ups
//                       </CardTitle>
//                       <CardDescription>
//                         List event merchandise, special packages and offers for sale at your event
//                       </CardDescription>
//                     </CardHeader>
//                     <CardContent className="space-y-4">
//                       <div className="space-y-4">
//                         {merchandise.map(item => (
//                           <Card key={item.id} className="p-4">
//                             <div className="flex items-start justify-between mb-4">
//                               <h4 className="font-medium text-sm">Merchandise Item</h4>
//                               <Button
//                                 type="button"
//                                 variant="ghost"
//                                 size="sm"
//                                 onClick={() => removeMerchandiseItem(item.id)}
//                                 className="text-destructive hover:text-destructive h-8 w-8 p-0"
//                               >
//                                 <Trash2 className="h-4 w-4" />
//                               </Button>
//                             </div>

//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                               <div className="space-y-4">
//                                 <div>
//                                   <label className="text-sm font-medium">Item Name</label>
//                                   <Input
//                                     placeholder="T-shirt, Mug, Poster..."
//                                     value={item.name}
//                                     onChange={e =>
//                                       updateMerchandiseItem(item.id, 'name', e.target.value)
//                                     }
//                                   />
//                                 </div>

//                                 <div>
//                                   <label className="text-sm font-medium">Description</label>
//                                   <Textarea
//                                     placeholder="Describe the merchandise item..."
//                                     value={item.description}
//                                     onChange={e =>
//                                       updateMerchandiseItem(item.id, 'description', e.target.value)
//                                     }
//                                     rows={2}
//                                   />
//                                 </div>

//                                 <div className="grid grid-cols-2 gap-3">
//                                   <div>
//                                     <label className="text-sm font-medium">Price ($)</label>
//                                     <div className="relative">
//                                       <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//                                       <Input
//                                         type="number"
//                                         placeholder="0.00"
//                                         className="pl-10"
//                                         step="0.01"
//                                         min="0"
//                                         value={item.price}
//                                         onChange={e =>
//                                           updateMerchandiseItem(item.id, 'price', e.target.value)
//                                         }
//                                       />
//                                     </div>
//                                   </div>

//                                   <div>
//                                     <label className="text-sm font-medium">Quantity</label>
//                                     <Input
//                                       type="number"
//                                       placeholder="100"
//                                       min="1"
//                                       value={item.quantity}
//                                       onChange={e =>
//                                         updateMerchandiseItem(item.id, 'quantity', e.target.value)
//                                       }
//                                     />
//                                   </div>
//                                 </div>
//                               </div>

//                               <div>
//                                 <label className="text-sm font-medium mb-2 block">Item Image</label>
//                                 <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 relative">
//                                   {item.image ? (
//                                     <div className="relative">
//                                       <img
//                                         src={item.image}
//                                         alt="Merchandise item"
//                                         className="w-full h-32 object-cover rounded-lg"
//                                       />
//                                       <Button
//                                         type="button"
//                                         variant="ghost"
//                                         size="sm"
//                                         onClick={() => updateMerchandiseItem(item.id, 'image', '')}
//                                         className="absolute top-2 right-2 h-6 w-6 p-0 bg-white/80 hover:bg-white"
//                                       >
//                                         <X className="h-3 w-3" />
//                                       </Button>
//                                     </div>
//                                   ) : (
//                                     <div className="flex flex-col items-center justify-center gap-2 h-32">
//                                       <ImageIcon className="h-8 w-8 text-muted-foreground" />
//                                       <p className="text-sm text-muted-foreground text-center">
//                                         Click to upload item image
//                                       </p>
//                                     </div>
//                                   )}
//                                   <input
//                                     type="file"
//                                     accept="image/*"
//                                     onChange={e => handleMerchandiseImageUpload(e, item.id)}
//                                     className=" inset-0 w-full h-full opacity-0 cursor-pointer"
//                                   />
//                                 </div>
//                               </div>
//                             </div>
//                           </Card>
//                         ))}

//                         {merchandise.length === 0 && (
//                           <div className="text-center py-8 border-2 border-dashed border-muted-foreground/25 rounded-lg">
//                             <p className="text-muted-foreground mb-2">
//                               No merchandise items added yet
//                             </p>
//                             <p className="text-sm text-muted-foreground mb-4">
//                               Add items that attendees can purchase at your event
//                             </p>
//                           </div>
//                         )}

//                         <Button
//                           type="button"
//                           onClick={addMerchandiseItem}
//                           variant="outline"
//                           className="w-full"
//                         >
//                           <Plus className="h-4 w-4 mr-2" />
//                           Add Buy-Up Offer
//                         </Button>
//                       </div>
//                     </CardContent>
//                   </Card>

//                   {/* Invite Section */}
//                   <Card>
//                     <CardHeader>
//                       <CardTitle>Invite People</CardTitle>
//                       <CardDescription>
//                         Invite people to your event by email address or upload a CSV file for bulk
//                         invites
//                       </CardDescription>
//                     </CardHeader>
//                     <CardContent className="space-y-4">
//                       <div className="space-y-4">
//                         <div>
//                           <label className="text-sm font-medium">Manual Invite</label>
//                           <InviteFollowers onInvitesChange={setInvitedUserIds} />
//                         </div>

//                         <div className="space-y-2">
//                           <label className="text-sm font-medium">Bulk Upload</label>
//                           <p className="text-xs text-muted-foreground">
//                             Upload a CSV file with email addresses (one per line)
//                           </p>
//                           <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4">
//                             <div className="flex items-center justify-center gap-2">
//                               <FileText className="h-8 w-8 text-muted-foreground" />
//                               <div className="text-center">
//                                 <p className="text-sm text-muted-foreground mb-1">
//                                   Drop CSV file here or click to upload
//                                 </p>
//                                 <p className="text-xs text-muted-foreground">
//                                   Format: one email per line
//                                 </p>
//                               </div>
//                               <input
//                                 type="file"
//                                 accept=".csv,text/csv"
//                                 onChange={handleCsvUpload}
//                                 className=" inset-0 w-full h-full opacity-0 cursor-pointer"
//                               />
//                             </div>
//                           </div>
//                         </div>

//                         {invitedUserIds.length > 0 && (
//                           <div className="space-y-2">
//                             <label className="text-sm font-medium">
//                               Invited People ({invitedUserIds.length})
//                             </label>
//                             <div className="bg-muted p-3 rounded-lg max-h-32 overflow-y-auto">
//                               <div className="flex flex-wrap gap-1">
//                                 {invitedUserIds.map((email, index) => (
//                                   <span
//                                     key={index}
//                                     className="text-xs bg-background px-2 py-1 rounded"
//                                   >
//                                     {email}
//                                   </span>
//                                 ))}
//                               </div>
//                             </div>
//                           </div>
//                         )}
//                       </div>
//                     </CardContent>
//                   </Card>

//                   {/* Privacy Setting */}
//                   <FormField
//                     control={form.control}
//                     name="isPrivate"
//                     render={({ field }) => (
//                       <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
//                         <div className="space-y-0.5">
//                           <FormLabel className="text-base">Public Event</FormLabel>
//                           <FormDescription>
//                             {field.value
//                               ? 'Anyone can attend'
//                               : 'Only invited people can see and join this event'}
//                           </FormDescription>
//                         </div>
//                         <FormControl>
//                           <Switch checked={field.value} onCheckedChange={field.onChange} />
//                         </FormControl>
//                       </FormItem>
//                     )}
//                   />

//                   {/* Show Attendee Count Setting */}
//                   <FormField
//                     control={form.control}
//                     name="showAttendeeCount"
//                     render={({ field }) => (
//                       <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
//                         <div className="space-y-0.5">
//                           <FormLabel className="text-base">Show Attendee Count</FormLabel>
//                           <FormDescription>
//                             {field.value
//                               ? 'Display the number of people who bought tickets or RSVPd'
//                               : 'Keep attendee count private'}
//                           </FormDescription>
//                         </div>
//                         <FormControl>
//                           <Switch checked={field.value} onCheckedChange={field.onChange} />
//                         </FormControl>
//                       </FormItem>
//                     )}
//                   />

//                   {/* Refund Policy Section */}
//                   <Card>
//                     <CardHeader>
//                       <CardTitle>Refund Policy</CardTitle>
//                       <CardDescription>Set your refund policy for ticket purchases</CardDescription>
//                     </CardHeader>
//                     <CardContent className="space-y-4">
//                       <FormField
//                         control={form.control}
//                         name="offersRefunds"
//                         render={({ field }) => (
//                           <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
//                             <div className="space-y-0.5">
//                               <FormLabel className="text-base">Offer Refunds</FormLabel>
//                               <FormDescription>
//                                 {field.value
//                                   ? 'Refunds are available for this event'
//                                   : 'No refunds will be offered'}
//                               </FormDescription>
//                             </div>
//                             <FormControl>
//                               <Switch checked={field.value} onCheckedChange={field.onChange} />
//                             </FormControl>
//                           </FormItem>
//                         )}
//                       />

//                       {watchOffersRefunds && (
//                         <FormField
//                           control={form.control}
//                           name="refundPolicy"
//                           render={({ field }) => (
//                             <FormItem>
//                               <FormLabel>Refund Policy Details</FormLabel>
//                               <FormControl>
//                                 <Textarea
//                                   placeholder="Describe your refund policy (e.g., Full refund up to 7 days before the event, 50% refund up to 48 hours before...)"
//                                   className="min-h-[100px]"
//                                   {...field}
//                                 />
//                               </FormControl>
//                               <FormDescription>
//                                 Explain the terms and conditions for refunds
//                               </FormDescription>
//                               <FormMessage />
//                             </FormItem>
//                           )}
//                         />
//                       )}
//                     </CardContent>
//                   </Card>

//                   {/* Media Section */}
//                   <Card>
//                     <CardHeader>
//                       <CardTitle>Add Additional Media</CardTitle>
//                       <CardDescription>
//                         Upload images and videos to showcase your event and engage attendees
//                       </CardDescription>
//                     </CardHeader>
//                     <CardContent className="space-y-4">
//                       <div className="space-y-4">
//                         <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6">
//                           <div className="text-center">
//                             <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
//                             <div className="space-y-2">
//                               <p className="text-sm text-muted-foreground">
//                                 Drop images and videos here or click to upload
//                               </p>
//                               <p className="text-xs text-muted-foreground">
//                                 Supports JPG, PNG, MP4, MOV files
//                               </p>
//                             </div>
//                             <input
//                               type="file"
//                               accept="image/*,video/*"
//                               multiple
//                               onChange={handleMediaUpload}
//                               className=" inset-0 w-full h-full opacity-0 cursor-pointer"
//                             />
//                           </div>
//                         </div>

//                         {eventMedia.length > 0 && (
//                           <div className="space-y-4">
//                             <h4 className="text-sm font-medium">
//                               Uploaded Media ({eventMedia.length})
//                             </h4>
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                               {eventMedia.map(media => (
//                                 <div key={media.id} className="space-y-3 border rounded-lg p-4">
//                                   <div className="relative aspect-video rounded-lg overflow-hidden bg-muted">
//                                     {media.type === 'video' ? (
//                                       <div className="relative w-full h-full">
//                                         <video
//                                           src={media.url}
//                                           className="w-full h-full object-cover"
//                                           controls={false}
//                                           muted
//                                         />
//                                         <div className="absolute inset-0 flex items-center justify-center bg-black/30">
//                                           <div className="flex items-center justify-center w-12 h-12 bg-white/90 rounded-full">
//                                             <Play className="h-6 w-6 text-black ml-1" />
//                                           </div>
//                                         </div>
//                                       </div>
//                                     ) : (
//                                       <img
//                                         src={media.url}
//                                         alt={media.name}
//                                         className="w-full h-full object-cover"
//                                       />
//                                     )}

//                                     <Button
//                                       type="button"
//                                       variant="destructive"
//                                       size="sm"
//                                       onClick={() => removeMedia(media.id)}
//                                       className="absolute top-2 right-2"
//                                     >
//                                       <X className="h-4 w-4" />
//                                     </Button>

//                                     <div className="absolute bottom-2 left-2">
//                                       <Badge variant="secondary" className="text-xs">
//                                         {media.type === 'video' ? 'Video' : 'Image'}
//                                       </Badge>
//                                     </div>
//                                   </div>

//                                   <div className="space-y-2">
//                                     <p className="text-sm font-medium truncate">{media.name}</p>
//                                     <Textarea
//                                       placeholder="Add a caption for this media..."
//                                       value={media.caption}
//                                       onChange={e => updateMediaCaption(media.id, e.target.value)}
//                                       rows={2}
//                                       className="text-sm"
//                                     />
//                                   </div>
//                                 </div>
//                               ))}
//                             </div>
//                           </div>
//                         )}
//                       </div>
//                     </CardContent>
//                   </Card>

//                   <div className="flex gap-4 pt-6">
//                     <Button type="submit" className="flex-1">
//                       Create Event
//                     </Button>
//                     <Button type="button" variant="outline" className="flex-1">
//                       Save as Draft
//                     </Button>
//                   </div>
//                 </form>
//               </Form>
//             </CardContent>
//           </Card>
//         </>
//       )}
//     </div>
//   );
// };

// export default CreateEvent;
