/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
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
  Globe,
  Instagram,
  Linkedin,
  Twitter,
  Upload,
  Youtube,
  Facebook,
  Loader2,
  CheckCircle2,
  X,
  Plus,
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
import { Badge } from '@/components/ui/Badge';

const EditOrganizerSchema = z.object({
  organizerName: z.string().min(1, 'Organizer name is required').max(100),
  businessType: z.string().min(1, 'Business type is required'),
  description: z.string().min(1, 'Description is required').max(500),
  website: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  contactPhone: z.string().min(1, 'Contact phone is required'),
  address: z.string().min(1, 'Address is required'),
  email: z.string().email('Please enter a valid email'),
  instagram: z.string().optional(),
  twitter: z.string().optional(),
  facebook: z.string().optional(),
  linkedin: z.string().optional(),
  youtube: z.string().optional(),
});

type EditOrganizerFormData = z.infer<typeof EditOrganizerSchema>;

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

interface EditOrganizerSectionProps {
  onSuccess?: () => void;
}

const EditOrganizerSection: React.FC<EditOrganizerSectionProps> = ({ onSuccess }) => {
  const router = useRouter();
  const { organizer, loading: organizerLoading, updateOrganizer, refetch } = useOrganizer();
  const toast = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Logo state
  const [selectedLogoFile, setSelectedLogoFile] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const { uploadFile: uploadLogo, uploading: logoUploading } = useImageUpload();

  // Cover images state
  const [existingCoverUrls, setExistingCoverUrls] = useState<string[]>([]);
  const [newCoverFiles, setNewCoverFiles] = useState<File[]>([]);
  const [newCoverPreviews, setNewCoverPreviews] = useState<string[]>([]);
  const { uploadFile: uploadCover, uploading: coverUploading } = useImageUpload();

  // Specialities state
  const [specialities, setSpecialities] = useState<string[]>([]);
  const [specialityInput, setSpecialityInput] = useState('');

  const form = useForm<EditOrganizerFormData>({
    resolver: zodResolver(EditOrganizerSchema),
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

  // ── Pre-fill all fields when organizer data loads ──────────────────────────
  useEffect(() => {
    if (!organizer) return;

    form.reset({
      organizerName: organizer.businessName ?? '',
      businessType: (organizer as any).businessType ?? '',
      description: (organizer as any).businessDescription ?? '',
      website: (organizer as any).websiteUrl ?? organizer.website ?? '',
      contactPhone: organizer.contactPhone ?? '',
      address: (organizer as any).businessAddress ?? organizer.businessAddress ?? '',
      email: organizer.contactEmail ?? '',
      instagram: (organizer as any).socialLinks?.instagram ?? (organizer as any).instagram ?? '',
      twitter: (organizer as any).socialLinks?.twitter ?? (organizer as any).twitter ?? '',
      facebook: (organizer as any).socialLinks?.facebook ?? (organizer as any).facebook ?? '',
      linkedin: (organizer as any).socialLinks?.linkedin ?? (organizer as any).linkedin ?? '',
      youtube: (organizer as any).socialLinks?.youtube ?? (organizer as any).youtube ?? '',
    });

    // Pre-fill logo preview
    if (organizer.logoUrl) {
      setProfileImagePreview(organizer.logoUrl);
    }

    // Pre-fill existing cover images
    const covers = (organizer as any).coverImageUrl;
    if (Array.isArray(covers)) {
      setExistingCoverUrls(covers);
    } else if (typeof covers === 'string' && covers) {
      setExistingCoverUrls([covers]);
    }

    // Pre-fill specialities
    const specs = (organizer as any).specialities;
    if (Array.isArray(specs)) {
      setSpecialities(specs);
    }
  }, [organizer, form]);

  // ── Logo upload handler ────────────────────────────────────────────────────
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedLogoFile(file);
    setProfileImagePreview(URL.createObjectURL(file));
  };

  // ── Cover image handlers ───────────────────────────────────────────────────
  const handleCoverAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewCoverFiles(prev => [...prev, file]);
    setNewCoverPreviews(prev => [...prev, URL.createObjectURL(file)]);
    // reset input so same file can be re-selected
    e.target.value = '';
  };

  const removeExistingCover = (index: number) => {
    setExistingCoverUrls(prev => prev.filter((_, i) => i !== index));
  };

  const removeNewCover = (index: number) => {
    setNewCoverFiles(prev => prev.filter((_, i) => i !== index));
    setNewCoverPreviews(prev => prev.filter((_, i) => i !== index));
  };

  // ── Specialities handlers ──────────────────────────────────────────────────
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

  // ── Submit ─────────────────────────────────────────────────────────────────
  const onSubmit = useCallback(
    async (data: EditOrganizerFormData) => {
      try {
        setIsSubmitting(true);

        // Upload new logo if changed
        let logoUrl: string | undefined = organizer?.logoUrl ?? undefined;
        if (selectedLogoFile) {
          logoUrl = await uploadLogo(selectedLogoFile, 'organizer');
        }

        // Upload new cover files and merge with kept existing ones
        const uploadedNewCovers: string[] = [];
        for (const file of newCoverFiles) {
          const url = await uploadCover(file, 'organizer');
          uploadedNewCovers.push(url);
        }
        const finalCoverUrls = [...existingCoverUrls, ...uploadedNewCovers];

        await updateOrganizer({
          businessName: data.organizerName,
          businessDescription: data.description,
          businessType: data.businessType,
          businessAddress: data.address,
          contactEmail: data.email,
          contactPhone: data.contactPhone,
          websiteUrl: data.website,
          logoUrl,
          coverImageUrl: finalCoverUrls,
          specialities,
        });

        toast.success('Organizer profile updated successfully!');
        onSuccess?.();
        refetch();
        await new Promise(r => setTimeout(r, 500));
        router.back();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to update organizer profile';
        toast.error(message);
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      organizer,
      selectedLogoFile,
      newCoverFiles,
      existingCoverUrls,
      specialities,
      updateOrganizer,
      uploadLogo,
      uploadCover,
      toast,
      onSuccess,
      router,
    ]
  );

  const isLoading = isSubmitting || logoUploading || coverUploading;

  if (organizerLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
          <div className="h-6 w-48 rounded bg-muted animate-pulse" />
        </div>
        {[1, 2, 3].map(i => (
          <div key={i} className="rounded-xl border border-border p-6 mb-6 space-y-4">
            <div className="h-5 w-32 rounded bg-muted animate-pulse" />
            <div className="h-10 w-full rounded bg-muted animate-pulse" />
            <div className="h-10 w-full rounded bg-muted animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      {/* Header */}
      <Button variant="ghost" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Edit Organizer Profile</h1>
        <p className="text-muted-foreground">Update your organizer profile details</p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* ── Basic Information ─────────────────────────────────────────── */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Update your organization details</CardDescription>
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
                    <Select onValueChange={field.onChange} value={field.value}>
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

              {/* ── Profile / Logo Image ─────────────────────────────────── */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Profile Image</label>
                <div className="flex items-center gap-4">
                  {profileImagePreview ? (
                    <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-border shrink-0">
                      <img
                        src={profileImagePreview}
                        alt="Profile preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center border-2 border-dashed border-muted-foreground/25 shrink-0">
                      <Upload className="h-8 w-8 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1">
                    <label htmlFor="edit-profile-image" className="cursor-pointer">
                      <Button type="button" variant="outline" asChild>
                        <span>
                          <Upload className="h-4 w-4 mr-2" />
                          {profileImagePreview ? 'Change Image' : 'Upload Image'}
                        </span>
                      </Button>
                    </label>
                    <input
                      id="edit-profile-image"
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                      className="hidden"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      Recommended: Square image, at least 400×400px
                    </p>
                  </div>
                </div>
              </div>

              {/* ── Cover Images ─────────────────────────────────────────── */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Cover Images</label>
                <p className="text-xs text-muted-foreground">
                  Up to 5 images shown on your organizer profile page
                </p>

                {/* Grid of existing + new covers */}
                {(existingCoverUrls.length > 0 || newCoverPreviews.length > 0) && (
                  <div className="grid grid-cols-3 gap-2">
                    {existingCoverUrls.map((url, i) => (
                      <div
                        key={`existing-${i}`}
                        className="relative aspect-[4/3] rounded-lg overflow-hidden border border-border group"
                      >
                        <img
                          src={url}
                          alt={`Cover ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeExistingCover(i)}
                          className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-3.5 w-3.5 text-white" />
                        </button>
                      </div>
                    ))}
                    {newCoverPreviews.map((url, i) => (
                      <div
                        key={`new-${i}`}
                        className="relative aspect-[4/3] rounded-lg overflow-hidden border border-primary/50 group"
                      >
                        <img
                          src={url}
                          alt={`New cover ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <Badge
                          variant="default"
                          className="absolute top-1 left-1 text-[10px] px-1.5 py-0"
                        >
                          New
                        </Badge>
                        <button
                          type="button"
                          onClick={() => removeNewCover(i)}
                          className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-3.5 w-3.5 text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add cover button — hidden when at 5 covers */}
                {existingCoverUrls.length + newCoverFiles.length < 5 && (
                  <label htmlFor="edit-cover-image" className="cursor-pointer inline-block">
                    <Button type="button" variant="outline" size="sm" asChild>
                      <span>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Cover Image
                      </span>
                    </Button>
                    <input
                      id="edit-cover-image"
                      type="file"
                      accept="image/*"
                      onChange={handleCoverAdd}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* ── Specialities ─────────────────────────────────────────── */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Specialities</label>
                {specialities.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {specialities.map(tag => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="flex items-center gap-1 pl-2.5 pr-1.5 py-1"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => removeSpeciality(tag)}
                          className="ml-0.5 rounded-full hover:bg-muted-foreground/20 p-0.5 transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <Input
                    className="bg-background"
                    placeholder="e.g. Music, Tech, Conferences"
                    value={specialityInput}
                    onChange={e => setSpecialityInput(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSpeciality();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addSpeciality} size="sm">
                    Add
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Press Enter or click Add to add a speciality
                </p>
              </div>
            </CardContent>
          </Card>

          {/* ── Contact Information ───────────────────────────────────────── */}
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

          {/* ── Social Media Links ────────────────────────────────────────── */}
          <Card>
            <CardHeader>
              <CardTitle>Social Media Links</CardTitle>
              <CardDescription>Connect your social profiles (all optional)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                {
                  name: 'instagram' as const,
                  label: 'Instagram',
                  icon: Instagram,
                  placeholder: '@yourusername',
                },
                {
                  name: 'twitter' as const,
                  label: 'Twitter / X',
                  icon: Twitter,
                  placeholder: '@yourusername',
                },
                {
                  name: 'facebook' as const,
                  label: 'Facebook',
                  icon: Facebook,
                  placeholder: 'facebook.com/yourpage',
                },
                {
                  name: 'linkedin' as const,
                  label: 'LinkedIn',
                  icon: Linkedin,
                  placeholder: 'linkedin.com/company/yourcompany',
                },
                {
                  name: 'youtube' as const,
                  label: 'YouTube',
                  icon: Youtube,
                  placeholder: 'youtube.com/@yourchannel',
                },
              ].map(({ name, label, icon: Icon, placeholder }) => (
                <FormField
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{label}</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            className="pl-10 bg-background"
                            placeholder={placeholder}
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
            </CardContent>
          </Card>

          {/* ── Submit ────────────────────────────────────────────────────── */}
          <div className="flex justify-end gap-4 pb-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {logoUploading
                    ? 'Uploading Logo…'
                    : coverUploading
                      ? 'Uploading Covers…'
                      : 'Saving…'}
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default EditOrganizerSection;
