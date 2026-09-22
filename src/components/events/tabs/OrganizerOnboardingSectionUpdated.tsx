/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { useOrganizer } from '@/hooks/useOrganizer';
import {
  ArrowLeft,
  Building2,
  CheckCircle,
  Facebook,
  Globe,
  Instagram,
  Linkedin,
  Twitter,
  Upload,
  Youtube,
} from 'lucide-react';

import { useImageUpload } from '@/hooks/useImageUpload';
import { useToast } from '@/contexts/ToastContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/Form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/TextArea';

const CreateOrganizerSchema = z.object({
  organizerName: z.string().min(1, 'Organizer name is required').max(100),
  businessType: z.string().min(1, 'Business type is required'),
  description: z.string().min(1, 'Description is required').max(500),
  website: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  contactPhone: z.string().min(1, 'Contact is required'),
  address: z.string().min(1, 'Address is required'),
  email: z.string().email('Please enter a valid email'),
  instagram: z.string().optional(),
  twitter: z.string().optional(),
  facebook: z.string().optional(),
  linkedin: z.string().optional(),
  youtube: z.string().optional(),
});

type OrganizerProfileFormData = z.infer<typeof CreateOrganizerSchema>;

const businessTypes = [
  { value: 'individual', label: 'Individual / Solo Organizer' },
  { value: 'nonprofit', label: 'Non-Profit Organization' },
  { value: 'corporation', label: 'Corporation' },
  { value: 'llc', label: 'LLC' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'venue', label: 'Venue / Entertainment Space' },
  { value: 'agency', label: 'Event Agency' },
  { value: 'promoter', label: 'Promoter / Production Company' },
  { value: 'other', label: 'Other' },
];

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

  const form = useForm<CreateOrganizerInput>({
    resolver: zodResolver(CreateOrganizerSchema),
    defaultValues: {
      organizerName: '',
      businessType: '',
      description: '',
      website: '',
      contactPhone: '',
      address: '',
      email: '',
      instagram: '',
      twitter: '',
      facebook: '',
      linkedin: '',
      youtube: '',
    },
  });

  const { handleSubmit, reset, watch } = form;

  const aboutValue = watch('description') || '';

  const [profileImage, setProfileImage] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedLogoFile(file);
    setProfileImage(URL.createObjectURL(file));
  };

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
          businessName: data.organizerName,
          businessDescription: data.description,
          businessType: data.businessType,
          businessAddress: data.address,
          contactEmail: data.email,
          contactPhone: data.contactPhone,
          websiteUrl: data.website,
          logoUrl,
          coverImageUrl,
          specialities,
        });

        reset();
        setSpecialities([]);
        setSelectedLogoFile(null);
        setProfileImage(null);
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
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <Button variant="ghost" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Create Organizer Profile</h1>
        <p className="text-muted-foreground">
          Set up your organizer profile to host events on Briteside
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Tell us about your organization</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="organizerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Organizer Name*</FormLabel>
                    <FormControl>
                      <Input
                        className="bg-background"
                        placeholder="Enter your organizer or business name"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="businessType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Type*</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your business type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {businessTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description*</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Give a brief description of your organization..."
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <p className="text-xs text-muted-foreground mt-1">
                      {field.value?.length || 0}/500 characters
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Profile Image Upload */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Profile Image</label>
                <div className="flex items-center gap-4">
                  {profileImage ? (
                    <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-border">
                      <img
                        src={profileImage}
                        alt="Profile preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center border-2 border-dashed border-muted-foreground/25">
                      <Upload className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1">
                    <label htmlFor="profile-image" className="cursor-pointer">
                      <Button type="button" variant="outline" asChild>
                        <span>
                          <Upload className="h-4 w-4 mr-2" />
                          {profileImage ? 'Change Image' : 'Upload Image'}
                        </span>
                      </Button>
                    </label>
                    <input
                      id="profile-image"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      Recommended: Square image, at least 400x400px
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
              <CardDescription>How attendees can reach you</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email*</FormLabel>
                    <FormControl>
                      <Input
                        className="bg-background"
                        type="email"
                        placeholder="contact@example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="contactPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Phone*</FormLabel>
                    <FormControl>
                      <Input
                        className="bg-background"
                        type="tel"
                        placeholder="+1 (555) 123-4567"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address*</FormLabel>
                    <FormControl>
                      <Input
                        className="bg-background"
                        placeholder="123 Main St, City, State ZIP"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website (Optional)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          className="pl-10 bg-background"
                          placeholder="https://yourwebsite.com"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Social Media Links */}
          <Card>
            <CardHeader>
              <CardTitle>Social Media Links</CardTitle>
              <CardDescription>Connect your social profiles (all optional)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="instagram"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Instagram</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Instagram className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          className="pl-10 bg-background"
                          placeholder="@yourusername"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="twitter"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Twitter / X</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Twitter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          className="pl-10 bg-background"
                          placeholder="@yourusername"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="facebook"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Facebook</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Facebook className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          className="pl-10 bg-background"
                          placeholder="facebook.com/yourpage"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="linkedin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>LinkedIn</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          className="pl-10 bg-background"
                          placeholder="linkedin.com/company/yourcompany"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="youtube"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>YouTube</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Youtube className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          className="pl-10 bg-background"
                          placeholder="youtube.com/@yourchannel"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              // className="px-4 py-3 bg-green-500  text-primary dark:text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {isSubmitting
                ? logoUploading
                  ? 'Uploading Logo...'
                  : coverUploading
                    ? 'Uploading Covers...'
                    : 'Creating Profile...'
                : 'Create Organizer Profile'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default OrganizerOnboardingSection;
