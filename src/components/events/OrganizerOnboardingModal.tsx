'use client';

import React, { useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useOrganizer } from '@/hooks/useOrganizer';
import { X, Building2, CheckCircle } from 'lucide-react';
import ImageUpload from '@/components/ui/ImageUpload';
import { useImageUpload } from '@/hooks/useImageUpload';

const CreateOrganizerSchema = z.object({
  businessName: z.string().min(2, 'Business name must be at least 2 characters'),
  businessDescription: z.string().optional(),
  websiteUrl: z.url('Please enter a valid URL').optional().or(z.literal('')),
  contactEmail: z.email('Please enter a valid email').optional().or(z.literal('')),
  contactPhone: z.string().optional(),
  businessAddress: z.string().optional(),
  businessType: z.enum(['individual', 'company', 'nonprofit', 'other']).optional(),
});

type CreateOrganizerInput = z.infer<typeof CreateOrganizerSchema>;

interface OrganizerOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const OrganizerOnboardingModal = React.memo(
  ({ isOpen, onClose, onSuccess }: OrganizerOnboardingModalProps) => {
    const { createOrganizer } = useOrganizer();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedLogoFile, setSelectedLogoFile] = useState<File | null>(null);
    const { uploadFile, uploading: logoUploading } = useImageUpload();

    const {
      register,
      handleSubmit,
      formState: { errors },
      reset,
    } = useForm<CreateOrganizerInput>({
      resolver: zodResolver(CreateOrganizerSchema),
    });

    const onSubmit = useCallback(
      async (data: CreateOrganizerInput) => {
        try {
          setIsSubmitting(true);
          setError(null);

          // Upload logo if selected
          let logoUrl: string | undefined;
          if (selectedLogoFile) {
            logoUrl = await uploadFile(selectedLogoFile, 'organizer');
          }

          const organizerData = {
            ...data,
            logoUrl,
          };

          await createOrganizer(organizerData);

          reset();
          onSuccess();
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to create organizer account');
        } finally {
          setIsSubmitting(false);
        }
      },
      [createOrganizer, reset, onSuccess, selectedLogoFile, uploadFile]
    );

    const handleClose = useCallback(() => {
      if (!isSubmitting) {
        reset();
        setError(null);
        onClose();
      }
    }, [isSubmitting, reset, onClose]);

    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                  <Building2 className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Become an Event Organizer</h2>
                  <p className="text-gray-600">
                    Set up your organizer profile to start creating events
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                disabled={isSubmitting}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Benefits */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">What you&lsquo;ll get:</h3>
              <ul className="space-y-1 text-sm text-blue-800">
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Create and manage unlimited events
                </li>
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Access to event analytics and insights
                </li>
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Professional organizer profile
                </li>
                <li className="flex items-center">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Ticket sales and revenue management
                </li>
              </ul>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business/Organization Name *
                </label>
                <input
                  {...register('businessName')}
                  type="text"
                  placeholder="Enter your business or organization name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.businessName && (
                  <p className="mt-1 text-sm text-red-600">{errors.businessName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Type
                </label>
                <select
                  {...register('businessType')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select business type</option>
                  <option value="individual">Individual/Freelancer</option>
                  <option value="company">Company/Corporation</option>
                  <option value="nonprofit">Non-profit Organization</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Description
                </label>
                <textarea
                  {...register('businessDescription')}
                  rows={3}
                  placeholder="Tell us about your business or organization"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Logo
                </label>
                <ImageUpload
                  onFileSelect={setSelectedLogoFile}
                  previewFile={selectedLogoFile}
                  onRemove={() => setSelectedLogoFile(null)}
                  disabled={isSubmitting || logoUploading}
                  className="aspect-square max-w-xs"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Website</label>
                  <input
                    {...register('websiteUrl')}
                    type="url"
                    placeholder="https://yourwebsite.com"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  {errors.websiteUrl && (
                    <p className="mt-1 text-sm text-red-600">{errors.websiteUrl.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Phone
                  </label>
                  <input
                    {...register('contactPhone')}
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Business Address
                </label>
                <input
                  {...register('businessAddress')}
                  type="text"
                  placeholder="Enter your business address"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Email
                </label>
                <input
                  {...register('contactEmail')}
                  type="email"
                  placeholder="business@example.com"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.contactEmail && (
                  <p className="mt-1 text-sm text-red-600">{errors.contactEmail.message}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex justify-end space-x-4 pt-6 border-t border-input">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isSubmitting}
                  className="px-6 py-2 border border-input rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || logoUploading}
                  className="px-6 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting
                    ? logoUploading
                      ? 'Uploading Logo...'
                      : 'Creating Account...'
                    : 'Create Organizer Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }
);

OrganizerOnboardingModal.displayName = 'OrganizerOnboardingModal';

export default OrganizerOnboardingModal;
