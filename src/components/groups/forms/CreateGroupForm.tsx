'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { Users, Info, MapPin, FileText, Loader2 } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';
import { useGroupCategories } from '@/hooks/useCategories';
import GoogleMap from '@/components/ui/GoogleMap';
import { InviteFollowers } from '@/components/social/InviteFollowers';
import { Badge } from '@/components/ui/Badge';
import { useGroupTags } from '@/hooks/useGroups';
import { MediaGalleryCard } from '@/components/groups/forms/groupForm/MediaGalleryCard';
import { MediaItem } from '@/types/group';

type location = {
  lat: number;
  lng: number;
  address?: string;
  placeId?: string;
};

const CreateGroupSchema = z.object({
  name: z.string().min(3, 'Group name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  isPublic: z.boolean(),
  requiresApproval: z.boolean(),
  maxMembers: z.number().min(2).max(1000),
  categoryId: z.string().min(1, 'Please select a category'),
  tags: z.array(z.string()).optional(),
  invitedEmails: z.array(z.string().email()).optional(),
  location: z
    .object({
      lat: z.number(),
      lng: z.number(),
      address: z.string().optional(),
      placeId: z.string().optional(),
    })
    .optional(),
});

type CreateGroupInput = z.infer<typeof CreateGroupSchema>;

export default function CreateGroupForm() {
  const router = useRouter();
  const toast = useToast();
  const { error: showError } = useToast();

  const [loading, setLoading] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const { groupCategories, loading: categoriesLoading } = useGroupCategories();

  // ── Media Gallery state ───────────────────────────────────────────────────
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);

  // ── Tags ──────────────────────────────────────────────────────────────────
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [createdGroupId, setCreatedGroupId] = useState<string | null>(null);
  const [createdGroupSlug, setCreatedGroupSlug] = useState<string | null>(null);
  const [pendingTagPersist, setPendingTagPersist] = useState(false);
  const [tagsToPersist, setTagsToPersist] = useState<string[]>([]);
  const hasPersistedTagsRef = React.useRef(false);

  const { addTags } = useGroupTags(createdGroupId ?? ''); // ✅ uses UUID

  // ── Invites ───────────────────────────────────────────────────────────────
  const [invitedEmails, setInvitedEmails] = useState<string[]>([]);
  const [invitedUserIds, setInvitedUserIds] = useState<string[]>([]);

  // ── Location ──────────────────────────────────────────────────────────────
  const [showMap, setShowMap] = useState(false);
  const [location, setLocation] = useState<{
    lat: number;
    lng: number;
    address?: string;
    placeId?: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    watch,
  } = useForm<CreateGroupInput>({
    resolver: zodResolver(CreateGroupSchema),
    defaultValues: {
      isPublic: true,
      requiresApproval: false,
      maxMembers: 50,
      tags: [],
      invitedEmails: [],
      location: undefined,
    },
  });

  // ── Persist tags after group creation ─────────────────────────────────────
  React.useEffect(() => {
    if (!pendingTagPersist || !createdGroupId) return;
    if (hasPersistedTagsRef.current) return;
    hasPersistedTagsRef.current = true;

    let cancelled = false;
    (async () => {
      try {
        await addTags(tagsToPersist); // ✅ uses UUID via createdGroupId
      } catch (err) {
        console.warn('Failed to persist tags after group creation', err);
      } finally {
        if (cancelled) return;
        setPendingTagPersist(false);
        setTagsToPersist([]);
        setLoading(false);
        router.push(`/groups/${createdGroupSlug}`); // ✅ redirect using slug
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pendingTagPersist, createdGroupId, createdGroupSlug, addTags, tagsToPersist, router]);

  // ── Tags ──────────────────────────────────────────────────────────────────
  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags(prev => [...prev, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(prev => prev.filter(t => t !== tagToRemove));
  };

  // ── CSV invite upload ──────────────────────────────────────────────────────
  const parseCsvAndAddInvites = (csvText: string) => {
    const lines = csvText.split('\n').filter(line => line.trim());
    const newInvites: string[] = [];

    lines.forEach(line => {
      const email = line.replace(/[",]/g, '').trim();
      if (!email) return;
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (!invitedEmails.includes(email) && !newInvites.includes(email)) {
          newInvites.push(email);
        }
      }
    });

    if (newInvites.length > 0) {
      setInvitedEmails(prev => [...prev, ...newInvites]);
      toast.success(`CSV processed: ${newInvites.length} invite(s) added`);
    }
  };

  const handleCsvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) return;
    const reader = new FileReader();
    reader.onload = e => parseCsvAndAddInvites(e.target?.result as string);
    reader.readAsText(file);
    event.target.value = '';
  };

  // ── Location ──────────────────────────────────────────────────────────────
  const onLocationSelect = (loc: location) => {
    setLocation(loc);
    setValue('location', loc as location);
    setShowMap(false);
  };

  // ── Media Gallery handlers ─────────────────────────────────────────────────
  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;

    const remaining = 5 - mediaItems.length;
    const toAdd = files.slice(0, remaining);

    const newItems: MediaItem[] = toAdd.map(file => ({
      id: `${Date.now()}-${Math.random()}`,
      file,
      previewUrl: URL.createObjectURL(file),
      name: file.name,
      type: file.type.startsWith('video/') ? 'video' : 'image',
      caption: '',
    }));

    setMediaItems(prev => [...prev, ...newItems]);

    if (files.length > remaining) {
      toast.error(`Only ${remaining} more file(s) can be added (max 5).`);
    }

    e.target.value = '';
  };

  const handleRemoveMedia = (id: string) => {
    setMediaItems(prev => {
      const item = prev.find(m => m.id === id);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return prev.filter(m => m.id !== id);
    });
  };

  const handleCaptionChange = (id: string, caption: string) => {
    setMediaItems(prev => prev.map(m => (m.id === id ? { ...m, caption } : m)));
  };

  const uploadAllMedia = async (): Promise<
    Array<{ mediaUrl: string; mediaType: string; caption?: string }>
  > => {
    const filesToUpload = mediaItems.filter(m => m.file);
    if (filesToUpload.length === 0) return [];

    setUploadingMedia(true);
    try {
      const formData = new FormData();
      filesToUpload.forEach(m => formData.append('files', m.file as File));
      formData.append('folder', 'groups');

      const res = await apiClient.upload('/upload/multiple', formData);
      const uploaded: Array<{ url: string; mediaType?: string }> = res?.data ?? [];

      return uploaded.map((result, idx) => ({
        mediaUrl: result.url,
        mediaType: filesToUpload[idx]?.type ?? 'image',
        ...(filesToUpload[idx]?.caption ? { caption: filesToUpload[idx].caption } : {}),
      }));
    } finally {
      setUploadingMedia(false);
    }
  };

  // ── Submit ─────────────────────────────────────────────────────────────────
  const onSubmit = async (data: CreateGroupInput) => {
    let deferLoadingReset = false;
    try {
      setLoading(true);

      const mediaPayload = await uploadAllMedia();
      const { tags: _ignoredTags, ...dataWithoutTags } = data;
      const payload: unknown = {
        ...dataWithoutTags,
        ...(mediaPayload.length > 0 ? { media: mediaPayload } : {}),
      };

      const response = await apiClient.post('/groups', payload);
      const group = response?.data?.group;
      const slug = group?.slug; // ✅ for routing
      const id = group?.id; // ✅ for addTags (needs UUID)

      if (slug && tags.length > 0) {
        deferLoadingReset = true;
        hasPersistedTagsRef.current = false;
        setTagsToPersist(tags);
        setCreatedGroupId(id); // ✅ UUID — used by addTags API
        setCreatedGroupSlug(slug); // ✅ slug — used for redirect
        setPendingTagPersist(true);
        toast.success('Group created successfully');
        return;
      }

      toast.success('Group created successfully');
      router.push(`/groups/${slug}`); // ✅ always push slug
    } catch (err) {
      console.error('Failed to create group:', err);
      showError('Error', 'Failed to create group');
    } finally {
      if (!deferLoadingReset) setLoading(false);
    }
  };

  const isPublic = watch('isPublic');
  const isBusy = loading || uploadingMedia;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-2">Create a New Group</h1>
        <p className="text-primary">
          Start a Community around your interests and connect with like-minded people.
        </p>
      </div>

      <div className="bg-background rounded-xl shadow-sm border border-border p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* ── Media Gallery ─────────────────────────────────────────────── */}
          <MediaGalleryCard
            items={mediaItems}
            disabled={isBusy}
            onUpload={handleMediaUpload}
            onRemove={handleRemoveMedia}
            onCaptionChange={handleCaptionChange}
          />

          {/* ── Group Name ────────────────────────────────────────────────── */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Group Name *</label>
            <input
              {...register('name')}
              type="text"
              placeholder="Enter group name"
              className="w-full px-4 py-3 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
          </div>

          {/* ── Description ───────────────────────────────────────────────── */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Description *</label>
            <textarea
              {...register('description')}
              rows={4}
              placeholder="What's your group about?"
              className="w-full px-4 py-3 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          {/* ── Category ──────────────────────────────────────────────────── */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Category *</label>
            <select
              {...register('categoryId')}
              className="w-full px-4 py-3 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
              disabled={categoriesLoading}
            >
              <option value="">
                {categoriesLoading ? 'Loading categories...' : 'Select a category'}
              </option>
              {groupCategories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="mt-1 text-sm text-red-600">{errors.categoryId.message}</p>
            )}
          </div>

          {/* ── Location ──────────────────────────────────────────────────── */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                readOnly
                value={location?.address ?? ''}
                placeholder="Pick a location on the map or search..."
                className="w-full px-4 py-3 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground pl-10"
              />
            </div>
            <div className="flex gap-2 mt-2">
              <button
                type="button"
                className="px-3 py-2 border border-border rounded-md"
                onClick={() => setShowMap(true)}
              >
                Pick on Map
              </button>
              {location && (
                <button
                  type="button"
                  className="px-3 py-2 border border-border rounded-md"
                  onClick={() => {
                    setLocation(null);
                    setValue('location', undefined);
                  }}
                >
                  Clear
                </button>
              )}
            </div>
            {showMap && (
              <div className="mt-3">
                <GoogleMap
                  searchable
                  draggableMarker
                  onLocationSelect={loc => onLocationSelect(loc)}
                />
              </div>
            )}
          </div>

          {/* ── Tags ──────────────────────────────────────────────────────── */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-foreground mb-2">Tags</label>
            <div className="flex gap-2">
              <input
                placeholder="Search or add tag"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                disabled={isBusy}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                className="w-full px-4 py-3 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground"
              />
              <button
                type="button"
                onClick={handleAddTag}
                disabled={isBusy}
                className="px-4 py-2 border border-border rounded-md"
              >
                Add
              </button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {tags.map(tag => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="cursor-pointer"
                    onClick={() => handleRemoveTag(tag)}
                  >
                    {tag} ×
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* ── Invite People ─────────────────────────────────────────────── */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-foreground mb-2">Invite People</label>
            <InviteFollowers onInvitesChange={ids => setInvitedUserIds(ids)} />
            <div className="mt-2">
              <label className="text-sm font-medium">Bulk Upload</label>
              <p className="text-xs text-muted-foreground">
                Upload a CSV file with email addresses (one per line)
              </p>
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 mt-2">
                <div className="flex items-center justify-center gap-2">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground mb-1">
                      Drop CSV file here or click to upload
                    </p>
                    <p className="text-xs text-muted-foreground">Format: one email per line</p>
                  </div>
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleCsvUpload}
                    className="w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              </div>
              {invitedEmails.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {invitedEmails.map((email, i) => (
                    <span key={i} className="text-xs bg-background px-2 py-1 rounded">
                      {email}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Max Members ───────────────────────────────────────────────── */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              <Users className="inline w-4 h-4 mr-1" />
              Maximum Members *
            </label>
            <input
              {...register('maxMembers', { valueAsNumber: true })}
              type="number"
              min="2"
              max="1000"
              placeholder="Enter maximum number of members"
              className="w-full px-4 py-3 bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
            />
            {errors.maxMembers && (
              <p className="mt-1 text-sm text-red-600">{errors.maxMembers.message}</p>
            )}
          </div>

          {/* ── Privacy Settings ──────────────────────────────────────────── */}
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
              <div>
                <label className="block text-sm font-medium text-foreground">Public Group</label>
                <p className="text-xs text-muted-foreground">Anyone can find and join this group</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" {...register('isPublic')} className="sr-only peer" />
                <div className="w-11 h-6 bg-input peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-ring rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-background after:border-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
              </label>
            </div>

            {isPublic && (
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Requires Approval
                  </label>
                  <p className="text-xs text-muted-foreground">New members need approval to join</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    {...register('requiresApproval')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-input peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-ring rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-background after:border-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
                </label>
              </div>
            )}
          </div>

          {/* ── Community Guidelines notice ───────────────────────────────── */}
          <div className="flex items-start p-4 bg-primary/10 rounded-lg">
            <Info className="w-5 h-5  text-primary dark:text-white mt-0.5 mr-3 flex-shrink-0" />
            <div className="text-sm text-primary-700">
              <p className="font-medium mb-1">Community Guidelines</p>
              <p className="text-primary">
                By creating a group, you agree to our community guidelines and terms of service.
                Make sure your group follows our policies.
              </p>
            </div>
          </div>

          {/* ── Submit ────────────────────────────────────────────────────── */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-border">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2 border border-border rounded-lg text-foreground hover:bg-muted"
              disabled={isBusy}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="flex items-center gap-2 px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
              {uploadingMedia
                ? `Uploading ${mediaItems.length} image${mediaItems.length !== 1 ? 's' : ''}…`
                : loading
                  ? 'Creating Group…'
                  : 'Create Group'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
