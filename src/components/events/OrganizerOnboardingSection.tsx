/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useOrganizer } from '@/hooks/useOrganizer';
import { Building2, CheckCircle } from 'lucide-react';
import ImageUpload from '@/components/ui/ImageUpload';
import { useImageUpload } from '@/hooks/useImageUpload';
import { useToast } from '@/contexts/ToastContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';

const CreateOrganizerSchema = z.object({
  businessName: z.string().min(2, 'Business name must be at least 2 characters'),
  businessDescription: z.string().optional(),
  about: z.string().max(500, 'About must be 500 characters or less').optional(),
  websiteUrl: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  contactEmail: z.string().email('Please enter a valid email').optional().or(z.literal('')),
  contactPhone: z
    .string()
    .regex(/^\+?[0-9]{7,15}$/, 'Enter a valid phone number (e.g. +1234567890)')
    .optional()
    .or(z.literal('')),
  businessAddress: z.string().optional(),
  businessType: z.enum(['individual', 'company', 'nonprofit', 'other']).optional(),
});

export type CreateOrganizerInput = z.infer<typeof CreateOrganizerSchema>;

interface OrganizerOnboardingSectionProps {
  onSuccess: () => void;
}

const inputClass =
  'w-full px-3 py-2 border border-input rounded-lg bg-transparent text-base md:text-sm placeholder:text-muted-foreground focus:outline-none focus:border-green-500 focus:ring-0 focus-visible:outline-none focus-visible:border-green-500 focus-visible:ring-0';

const labelClass = 'block text-xs font-medium  text-primary dark:text-white mb-1';

const OrganizerOnboardingSection: React.FC<OrganizerOnboardingSectionProps> = ({ onSuccess }) => {
  const router = useRouter();
  const { createOrganizer } = useOrganizer();
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedLogoFile, setSelectedLogoFile] = useState<File | null>(null);
  const { uploadFile: uploadLogo, uploading: logoUploading } = useImageUpload();

  const [coverFiles, setCoverFiles] = useState<File[]>([]);
  const { uploadFile: uploadCover, uploading: coverUploading } = useImageUpload();

  const [specialities, setSpecialities] = useState<string[]>([]);
  const [specialityInput, setSpecialityInput] = useState('');
  const [businessType, setBusinessType] = useState<string>('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm<CreateOrganizerInput>({
    resolver: zodResolver(CreateOrganizerSchema),
  });

  const aboutValue = watch('about') || '';

  const addSpeciality = () => {
    const val = specialityInput.trim();
    if (val && !specialities.includes(val)) {
      setSpecialities(prev => [...prev, val]);
    }
    setSpecialityInput('');
  };

  const removeSpeciality = (tag: string) => {
    setSpecialities(prev => prev.filter(s => s !== tag));
  };

  const handleCoverSelect = (file: File | null) => {
    if (!file) return;
    setCoverFiles(prev => [...prev, file]);
  };

  const removeCoverFile = (index: number) => {
    setCoverFiles(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = useCallback(
    async (data: CreateOrganizerInput) => {
      try {
        setIsSubmitting(true);
        setError(null);

        let logoUrl: string | undefined;
        if (selectedLogoFile) {
          logoUrl = await uploadLogo(selectedLogoFile, 'organizer');
        }

        const coverImageUrl: string[] = [];
        for (const file of coverFiles) {
          const url = await uploadCover(file, 'organizer');
          coverImageUrl.push(url);
        }

        await createOrganizer({
          ...data,
          logoUrl,
          coverImageUrl,
          specialities,
        });

        reset();
        setSpecialities([]);
        setSelectedLogoFile(null);
        setCoverFiles([]);
        setBusinessType('');
        toast.success('Organizer account created successfully!');
        onSuccess();
        router.back();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to create organizer account';
        setError(message);
        toast.error(message);
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      createOrganizer,
      reset,
      onSuccess,
      router,
      selectedLogoFile,
      coverFiles,
      specialities,
      uploadLogo,
      uploadCover,
      toast,
    ]
  );

  const isLoading = isSubmitting || logoUploading || coverUploading;

  return (
    <section className="mb-6 p-4 bg-background rounded-xl shadow-sm border border-input">
      {/* Header */}
      <div className="flex items-center mb-4">
        <div className="w-10 h-10 bg-background rounded-lg flex items-center justify-center mr-3">
          <Building2 className="w-5 h-5 text-green-500" />
        </div>
        <div>
          <h2 className="text-lg font-semibold  text-primary dark:text-white mb-0.5">
            Become an Event Organizer
          </h2>
          <p className="text-xs text-[#94a3b8]">
            Set up your organizer profile to start creating events
          </p>
        </div>
      </div>

      {/* Benefits */}
      <div className="mb-4 p-2 bg-[#0f172a] rounded-lg">
        <h3 className="font-semibold text-[#94a3b8] mb-1 text-sm">What you&apos;ll get:</h3>
        <ul className="space-y-0.5 text-xs text-[#94a3b8]">
          {[
            'Create and manage unlimited events',
            'Access to event analytics and insights',
            'Professional organizer profile',
            'Ticket sales and revenue management',
          ].map(item => (
            <li key={item} className="flex items-center">
              <CheckCircle className="w-3 h-3 mr-1 flex-shrink-0" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 p-2 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-xs text-red-700">{error}</p>
        </div>
      )}

      <form
        onSubmit={e => {
          e.stopPropagation();
          handleSubmit(onSubmit)(e);
        }}
        className="space-y-4"
      >
        {/* Business Name */}
        <div>
          <label className={labelClass}>Business/Organization Name *</label>
          <input
            {...register('businessName')}
            type="text"
            placeholder="Enter your business or organization name"
            className={inputClass}
          />
          {errors.businessName && (
            <p className="mt-0.5 text-xs text-red-600">{errors.businessName.message}</p>
          )}
        </div>

        {/* Business Type — ✅ using Select component */}
        <div>
          <label className={labelClass}>Business Type</label>
          <Select
            value={businessType}
            onValueChange={val => {
              setBusinessType(val);
              setValue('businessType', val as CreateOrganizerInput['businessType']);
            }}
          >
            <SelectTrigger className="w-full border-input bg-transparent text-sm focus:border-green-500 focus:ring-0">
              <SelectValue placeholder="Select business type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="individual">Individual/Freelancer</SelectItem>
              <SelectItem value="company">Company/Corporation</SelectItem>
              <SelectItem value="nonprofit">Non-profit Organization</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Business Description */}
        <div>
          <label className={labelClass}>Business Description</label>
          <textarea
            {...register('businessDescription')}
            rows={2}
            placeholder="Tell us about your business or organization"
            className={inputClass}
          />
        </div>

        {/* About */}
        <div>
          <label className={labelClass}>
            About{' '}
            <span className="text-muted-foreground font-normal">({aboutValue.length}/500)</span>
          </label>
          <textarea
            {...register('about')}
            rows={2}
            placeholder="A short bio or tagline shown on your public organizer profile"
            className={inputClass}
          />
          {errors.about && <p className="mt-0.5 text-xs text-red-600">{errors.about.message}</p>}
        </div>

        {/* Specialities */}
        <div>
          <label className={labelClass}>Specialities</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={specialityInput}
              onChange={e => setSpecialityInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSpeciality();
                }
              }}
              placeholder="e.g. Music, Sports, Tech — press Enter to add"
              className={inputClass}
            />
            <button
              type="button"
              onClick={addSpeciality}
              className="px-3 py-2 text-sm bg-green-500  text-primary dark:text-white rounded-lg hover:bg-green-700 whitespace-nowrap"
            >
              Add
            </button>
          </div>
          {specialities.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {specialities.map(tag => (
                <span
                  key={tag}
                  className="flex items-center gap-1 px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full border border-green-500/30"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeSpeciality(tag)}
                    className="hover:text-red-400 ml-0.5 leading-none"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Logo */}
        <div>
          <label className={labelClass}>Business Logo</label>
          <ImageUpload
            onFileSelect={setSelectedLogoFile}
            previewFile={selectedLogoFile}
            onRemove={() => setSelectedLogoFile(null)}
            disabled={isLoading}
          />
        </div>

        {/* Cover Images — ✅ no thumbnails, just file count badge */}
        <div>
          <label className={labelClass}>
            Cover Images{' '}
            {coverFiles.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/30">
                {coverFiles.length} selected
              </span>
            )}
          </label>

          <ImageUpload
            onFileSelect={handleCoverSelect}
            previewFile={null}
            onRemove={() => {}}
            disabled={isLoading}
          />

          {/* ✅ File name list with remove — no thumbnails */}
          {coverFiles.length > 0 && (
            <ul className="mt-2 space-y-1">
              {coverFiles.map((file, index) => (
                <li
                  key={`${file.name}-${index}`}
                  className="flex items-center justify-between px-3 py-1.5 rounded-lg text-xs"
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <span className="text-[#94a3b8] truncate max-w-[80%]">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => removeCoverFile(index)}
                    className="text-red-400 hover:text-red-300 ml-2 shrink-0"
                    aria-label="Remove file"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Website & Phone */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Website</label>
            <input
              {...register('websiteUrl')}
              type="url"
              placeholder="https://yourwebsite.com"
              className={inputClass}
            />
            {errors.websiteUrl && (
              <p className="mt-0.5 text-xs text-red-600">{errors.websiteUrl.message}</p>
            )}
          </div>
          <div>
            <label className={labelClass}>Contact Phone</label>
            <input
              {...register('contactPhone')}
              type="tel"
              placeholder="+1 (555) 1234567890"
              className={inputClass}
            />
            {errors.contactPhone && (
              <p className="mt-0.5 text-xs text-red-600">{errors.contactPhone.message}</p>
            )}
          </div>
        </div>

        {/* Business Address */}
        <div>
          <label className={labelClass}>Business Address</label>
          <input
            {...register('businessAddress')}
            type="text"
            placeholder="Enter your business address"
            className={inputClass}
          />
        </div>

        {/* Contact Email */}
        <div>
          <label className={labelClass}>Contact Email</label>
          <input
            {...register('contactEmail')}
            type="email"
            placeholder="business@example.com"
            className={inputClass}
          />
          {errors.contactEmail && (
            <p className="mt-0.5 text-xs text-red-600">{errors.contactEmail.message}</p>
          )}
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4 border-t border-input">
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-3 bg-green-500  text-primary dark:text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {isSubmitting
              ? logoUploading
                ? 'Uploading Logo...'
                : coverUploading
                  ? 'Uploading Covers...'
                  : 'Creating Account...'
              : 'Create Organizer Account'}
          </button>
        </div>
      </form>
    </section>
  );
};

export default OrganizerOnboardingSection;
