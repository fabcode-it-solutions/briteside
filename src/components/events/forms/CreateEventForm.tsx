'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateEventSchema, CreateEventInput } from '@/types/event';
import { useRouter } from 'next/navigation';
import { useOrganizer } from '@/hooks/useOrganizer';
import { Calendar, Users, DollarSign, Building2, CheckCircle } from 'lucide-react';
import { ZodError } from 'zod';
import OrganizerOnboardingModal from '../OrganizerOnboardingModal';
import ImageUpload from '@/components/ui/ImageUpload';
import { useImageUpload } from '@/hooks/useImageUpload';
import { apiClient } from '@/lib/api-client';
import { useUserStore } from '@/stores/userStore';

const CreateEventForm = React.memo(() => {
  const router = useRouter();
  const { loading: organizerLoading } = useOrganizer();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const { uploadFile, uploading: imageUploading } = useImageUpload();
  const isOrganizer = useUserStore(s => s.isOrganizer());
  const { refetch: refetchOrganizer } = useOrganizer();
  useEffect(() => {
    refetchOrganizer();
  }, []);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateEventInput>({
    // @ts-expect-error: Unreachable code error
    resolver: zodResolver(CreateEventSchema),
    defaultValues: {
      eventType: 'public',
      isFree: false,
    },
  });

  useEffect(() => {
    if (!organizerLoading && !isOrganizer) {
      setShowOnboarding(true);
    }
  }, [organizerLoading, isOrganizer]);

  const handleOrganizerCreated = useCallback(() => {
    setShowOnboarding(false);
  }, []);

  const onSubmit: SubmitHandler<CreateEventInput> = useCallback(
    async (data: CreateEventInput) => {
      try {
        setIsSubmitting(true);
        setError(null);
        setSuccess(null);
        let coverImageUrl: string | undefined;
        if (selectedImageFile) {
          coverImageUrl = await uploadFile(selectedImageFile, 'event');
        }

        const eventData = {
          ...data,
          coverImageUrl,
        };

        const result = await apiClient.post('/events', eventData);
        setSuccess('Event created successfully! Redirecting...');
        setTimeout(() => {
          router.push(`/events/${result.data.event.id}/edit`);
        }, 2000);
      } catch (err) {
        if (err instanceof ZodError) {
          setError(err.issues[0].message);
        } else if (err instanceof Error) {
          setError(err.message || 'An unexpected error occurred. Please try again.');
        } else {
          setError('An unknown error occurred. Please check your connection and try again.');
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [router, selectedImageFile, uploadFile]
  );

  if (organizerLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-input p-6 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-2/3 mb-6" />
          <div className="space-y-6">
            <div className="h-12 bg-gray-200 rounded" />
            <div className="h-24 bg-gray-200 rounded" />
            <div className="grid grid-cols-2 gap-6">
              <div className="h-12 bg-gray-200 rounded" />
              <div className="h-12 bg-gray-200 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!isOrganizer) {
    return (
      <>
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-input p-6 text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Organizer Account Required</h2>
            <p className="text-gray-600 mb-6">
              You need to set up an organizer profile before creating events.
            </p>
            <button
              onClick={() => setShowOnboarding(true)}
              className="px-6 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700"
            >
              Create Organizer Account
            </button>
          </div>
        </div>
        <OrganizerOnboardingModal
          isOpen={showOnboarding}
          onClose={() => router.push('/events')}
          onSuccess={handleOrganizerCreated}
        />
      </>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border border-input p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Create New Event</h1>
          <p className="text-gray-600">Fill in the basic details to get started</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
            <p className="text-green-700 text-sm">{success}</p>
          </div>
        )}

        {/* @ts-expect-error: Unreachable code error */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Event Title *</label>
            <input
              {...register('title')}
              type="text"
              placeholder="Enter event title"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isSubmitting || imageUploading}
            />
            {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              {...register('description')}
              rows={4}
              placeholder="Describe your event"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isSubmitting || imageUploading}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="inline w-4 h-4 mr-1" />
                Start Date & Time *
              </label>
              <input
                {...register('startDate')}
                type="datetime-local"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isSubmitting || imageUploading}
              />
              {errors.startDate && (
                <p className="mt-1 text-sm text-red-600">{errors.startDate.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="inline w-4 h-4 mr-1" />
                End Date & Time *
              </label>
              <input
                {...register('endDate')}
                type="datetime-local"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isSubmitting || imageUploading}
              />
              {errors.endDate && (
                <p className="mt-1 text-sm text-red-600">{errors.endDate.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Event Type</label>
              <select
                {...register('eventType')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isSubmitting || imageUploading}
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Users className="inline w-4 h-4 mr-1" />
                Capacity
              </label>
              <input
                {...register('capacity', { valueAsNumber: true })}
                type="number"
                min="1"
                placeholder="Maximum attendees"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isSubmitting || imageUploading}
              />
              {errors.capacity && (
                <p className="mt-1 text-sm text-red-600">{errors.capacity.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Event Cover Image
            </label>
            <ImageUpload
              onFileSelect={setSelectedImageFile}
              previewFile={selectedImageFile}
              onRemove={() => setSelectedImageFile(null)}
              disabled={isSubmitting || imageUploading}
            />
          </div>

          <div className="flex items-center">
            <input
              {...register('isFree')}
              type="checkbox"
              id="isFree"
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              disabled={isSubmitting || imageUploading}
            />
            <label htmlFor="isFree" className="ml-2 block text-sm text-gray-700">
              <DollarSign className="inline w-4 h-4 mr-1" />
              This is a free event
            </label>
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t border-input">
            <button
              type="button"
              disabled={isSubmitting || imageUploading}
              onClick={() => router.back()}
              className="px-6 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting || imageUploading}
              className="px-6 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {(isSubmitting || imageUploading) && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              )}
              {isSubmitting
                ? imageUploading
                  ? 'Uploading Image...'
                  : 'Creating Event...'
                : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

CreateEventForm.displayName = 'CreateEventForm';

export default CreateEventForm;
