/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, DollarSign, ExternalLink, Plus, Users, Wallet } from 'lucide-react';
import { useImageUpload } from '@/hooks/useImageUpload';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';
import { useGroupCategories } from '@/hooks/useCategories';
import { useGoogleMaps } from '@/hooks/useGoogleMaps';

import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { FeaturedContentItem, GroupFormData, LocationState, MediaItem } from '@/types/group';
import { BasicInfoCard } from '../forms/groupForm/BasicInfoCard';
import { MediaGalleryCard } from '../forms/groupForm/MediaGalleryCard';
import { FeaturedContentCard } from '../forms/groupForm/FeaturedContentCard';
import { CoverImageCard } from '../forms/groupForm/CoverImageCard';
import { LocationPrivacyCard } from '../forms/groupForm/LocationPrivacyCard';
import { TagsCard } from '../forms/groupForm/TagCard';
import { InvitePeopleCard } from '../forms/groupForm/InvitePeopleCard';
import { GroupPreviewCard } from '../forms/groupForm/GroupPreviewCard';
import { SubscriptionTiersManager } from '../subscription/SubscriptionTiersManager';

// ─── Types ────────────────────────────────────────────────────────────────────
interface GroupFull {
  id: string;
  name: string;
  slug?: string;
  description: string;
  coverImageUrl: string | null;
  isPublic: boolean;
  requiresApproval: boolean;
  maxMembers: number;
  categoryId: string;
  isPaid: boolean;
  subscriptionPrice: number | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  postalCode: string | null;
  latitude: number | null;
  longitude: number | null;
  googlePlaceId: string | null;
  tags?: {
    tag: string;
    id: string;
    name: string;
  }[];
  media?: { id: string; mediaUrl: string; mediaType: string; caption?: string }[];
  featuredContent?: FeaturedContentItem[];
}

interface EditGroupFormProps {
  groupId: string;
  slug?: string;
}

function validateForm(
  formData: GroupFormData,
  coverImageUrl: string | null,
  location: LocationState | null
): string | null {
  if (!formData.name.trim()) return 'Group name is required.';
  if (formData.name.trim().length < 3) return 'Group name must be at least 3 characters.';
  if (!formData.description.trim()) return 'Description is required.';
  if (!formData.categoryId) return 'Please select a category.';
  if (!coverImageUrl) return 'A cover image is required. Please upload one.';
  if (!location?.city?.trim() || !location?.country?.trim())
    return 'City and country are required.';
  if (formData.isPaid) {
    const price = parseFloat(formData.subscriptionPrice);
    if (isNaN(price) || price <= 0)
      return 'Please enter a valid subscription price greater than $0.';
  }
  return null;
}

export default function EditGroupForm({ groupId, slug }: EditGroupFormProps) {
  const router = useRouter();
  const toast = useToast();

  const { uploadFile, uploading: imageUploading } = useImageUpload();
  const { groupCategories, loading: categoriesLoading } = useGroupCategories();
  const { resolveLocation } = useGoogleMaps({
    apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<string | null>(null);
  const [group, setGroup] = useState<GroupFull | null>(null);

  const [formData, setFormData] = useState<GroupFormData>({
    name: '',
    description: '',
    categoryId: '',
    groupType: 'public',
    isPaid: false,
    subscriptionPrice: '',
    maxMembers: '50',
    newTag: '',
    tags: [],
  });

  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(null);
  const [groupMedia, setGroupMedia] = useState<MediaItem[]>([]);
  const [featuredContent, setFeaturedContent] = useState<FeaturedContentItem[]>([]);
  const [location, setLocation] = useState<LocationState | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [invitedUserIds, setInvitedUserIds] = useState<string[]>([]);
  const [invitedEmails, setInvitedEmails] = useState<string[]>([]);

  // ── Load group data ───────────────────────────────────────────────────────
  // Only run once on mount using the slug/groupId for the initial fetch.
  // After load, all mutations use group.id (UUID).
  useEffect(() => {
    const fetchGroup = async () => {
      try {
        const identifier = slug || groupId;
        const res = await apiClient.get(`/groups/slug/${identifier}`);
        const data: GroupFull = res?.data?.group ?? res?.group;
        setGroup(data);

        let groupType: GroupFormData['groupType'] = 'public';
        if (!data.isPublic) groupType = 'private';
        else if (data.requiresApproval) groupType = 'request';

        setFormData({
          name: String(data.name ?? ''),
          description: String(data.description ?? ''),
          categoryId: String(data.categoryId ?? ''),
          groupType,
          isPaid: Boolean(data.isPaid),
          subscriptionPrice: data.subscriptionPrice != null ? String(data.subscriptionPrice) : '',
          maxMembers: String(data.maxMembers ?? 50),
          newTag: '',
          tags: Array.isArray(data.tags)
            ? data.tags
                .map(t => (typeof t === 'string' ? t : (t.name ?? t.tag ?? '')))
                .filter(Boolean)
            : [],
        });

        setCoverImageUrl(data.coverImageUrl ?? null);
        setCoverPreviewUrl(data.coverImageUrl ?? null);

        if (data.city || data.country || data.address) {
          const parts = [data.city, data.state, data.country].filter(Boolean);
          setLocation({
            address: data.address ?? parts.join(', '),
            latitude: Number(data.latitude ?? 0),
            longitude: Number(data.longitude ?? 0),
            googlePlaceId: data.googlePlaceId ?? undefined,
            city: data.city ?? '',
            state: data.state ?? '',
            country: data.country ?? '',
            postalCode: data.postalCode ?? undefined,
          });
        }

        if (data.media?.length) {
          setGroupMedia(
            data.media.map(m => ({
              id: m.id,
              previewUrl: m.mediaUrl,
              name: m.mediaUrl.split('/').pop() ?? 'media',
              type: m.mediaType as 'image' | 'video',
              caption: m.caption ?? '',
              file: null as unknown as File,
            }))
          );
        }

        if (data.featuredContent?.length) {
          setFeaturedContent(data.featuredContent);
        }
      } catch (err) {
        console.error('Failed to load group:', err);
        toast.error('Error', 'Failed to load group data');
      } finally {
        setLoading(false);
      }
    };

    fetchGroup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentionally empty — fetch only once on mount

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleFormChange = <K extends keyof GroupFormData>(key: K, value: GroupFormData[K]) => {
    setFormData(prev => {
      const next = { ...prev, [key]: value };
      // Paid groups must not be public — coerce to private when isPaid is turned on
      if (key === 'isPaid' && value === true && next.groupType === 'public') {
        next.groupType = 'private';
      }
      return next;
    });
    if (formErrors) setFormErrors(null);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const preview = URL.createObjectURL(file);
    setCoverPreviewUrl(preview);
    setCoverImageUrl(null);
    try {
      const url = await uploadFile(file, 'organizer');
      setCoverImageUrl(url);
    } catch {
      toast.error('Upload failed', 'Could not upload cover image.');
      URL.revokeObjectURL(preview);
      setCoverPreviewUrl(group?.coverImageUrl ?? null);
    }
  };

  const handleCoverRemove = () => {
    if (coverPreviewUrl && coverPreviewUrl !== group?.coverImageUrl) {
      URL.revokeObjectURL(coverPreviewUrl);
    }
    setCoverPreviewUrl(null);
    setCoverImageUrl(null);
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, 5 - groupMedia.length);
    setGroupMedia(prev => [
      ...prev,
      ...files.map(file => ({
        id: crypto.randomUUID(),
        previewUrl: URL.createObjectURL(file),
        name: file.name,
        type: (file.type.startsWith('video/') ? 'video' : 'image') as 'image' | 'video',
        caption: '',
        file,
      })),
    ]);
    e.target.value = '';
  };

  const handleMediaRemove = (id: string) => {
    setGroupMedia(prev => {
      const item = prev.find(m => m.id === id);
      if (item?.file) URL.revokeObjectURL(item.previewUrl);
      return prev.filter(m => m.id !== id);
    });
  };

  const handleMediaCaption = (id: string, caption: string) =>
    setGroupMedia(prev => prev.map(m => (m.id === id ? { ...m, caption } : m)));

  const addFeaturedItem = () => {
    if (featuredContent.length >= 10) return;
    setFeaturedContent(prev => [
      ...prev,
      {
        id: crypto.randomUUID(),
        title: '',
        description: '',
        url: '',
        isPinned: false,
        previewUrl: null,
        mediaUrl: null,
        mediaType: null,
        file: null,
      },
    ]);
  };

  const removeFeaturedItem = (id: string) => {
    setFeaturedContent(prev => {
      const item = prev.find(f => f.id === id);
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
      return prev.filter(f => f.id !== id);
    });
  };

  const updateFeaturedField = <K extends keyof FeaturedContentItem>(
    id: string,
    key: K,
    value: FeaturedContentItem[K]
  ) => setFeaturedContent(prev => prev.map(f => (f.id === id ? { ...f, [key]: value } : f)));

  const handleFeaturedMediaUpload = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const preview = URL.createObjectURL(file);
    const mediaType = (file.type.startsWith('video/') ? 'video' : 'image') as 'image' | 'video';
    setFeaturedContent(prev =>
      prev.map(f => {
        if (f.id !== id) return f;
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
        return { ...f, previewUrl: preview, mediaType, file, mediaUrl: null };
      })
    );
    try {
      const url = await uploadFile(file, 'organizer');
      setFeaturedContent(prev => prev.map(f => (f.id === id ? { ...f, mediaUrl: url } : f)));
    } catch {
      toast.error('Upload failed', 'Could not upload featured content media.');
      setFeaturedContent(prev =>
        prev.map(f => {
          if (f.id !== id) return f;
          if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
          return { ...f, previewUrl: null, mediaType: null, file: null, mediaUrl: null };
        })
      );
    }
  };

  const removeFeaturedMedia = (id: string) => {
    setFeaturedContent(prev =>
      prev.map(f => {
        if (f.id !== id) return f;
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
        return { ...f, previewUrl: null, mediaUrl: null, mediaType: null, file: null };
      })
    );
  };

  const handleLocationSelect = useCallback(
    async (loc: {
      lat: number;
      lng: number;
      address?: string;
      placeId?: string;
      city?: string;
      state?: string;
      country?: string;
      postalCode?: string;
    }) => {
      if (formErrors) setFormErrors(null);

      const resolved = loc.placeId
        ? await resolveLocation({ placeId: loc.placeId })
        : await resolveLocation({ lat: loc.lat, lng: loc.lng });

      if (resolved) {
        setLocation({
          address: resolved.address,
          latitude: Number(resolved.latitude),
          longitude: Number(resolved.longitude),
          googlePlaceId: resolved.placeId,
          city: resolved.city,
          state: resolved.state,
          country: resolved.country,
          postalCode: resolved.postalCode,
        });
      } else {
        setLocation({
          address: loc.address ?? `${loc.lat}, ${loc.lng}`,
          latitude: Number(loc.lat),
          longitude: Number(loc.lng),
          googlePlaceId: loc.placeId,
          city: loc.city,
          state: loc.state,
          country: loc.country,
          postalCode: loc.postalCode,
        });
      }
      setShowMap(false);
    },
    [resolveLocation, formErrors]
  );

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || (file.type !== 'text/csv' && !file.name.endsWith('.csv'))) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const lines = (ev.target?.result as string).split('\n').filter(l => l.trim());
      const newEmails: string[] = [];
      lines.forEach(line => {
        const email = line.replace(/[",]/g, '').trim();
        if (
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
          !invitedEmails.includes(email) &&
          !newEmails.includes(email)
        )
          newEmails.push(email);
      });
      if (newEmails.length > 0) {
        setInvitedEmails(prev => [...prev, ...newEmails]);
        toast.success(`CSV processed: ${newEmails.length} invite(s) added`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAddTag = () => {
    const tag = formData.newTag.trim();
    if (!tag || formData.tags.includes(tag)) return;
    setFormData(prev => ({ ...prev, tags: [...prev.tags, tag], newTag: '' }));
  };

  const handleRemoveTag = (tag: string) =>
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));

  const handleAddTagsFromSaved = (newTags: string[]) => {
    setFormData(prev => {
      const existing = new Set(prev.tags.map(t => t.toLowerCase()));
      const toAdd: string[] = [];
      newTags.forEach(name => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const lower = trimmed.toLowerCase();
        if (!existing.has(lower)) {
          existing.add(lower);
          toAdd.push(trimmed);
        }
      });
      if (toAdd.length === 0) return prev;
      return { ...prev, tags: [...prev.tags, ...toAdd] };
    });
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationError = validateForm(formData, coverImageUrl, location);
    if (validationError) {
      setFormErrors(validationError);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!location || !group) return;

    // Always use group.id (UUID) — never slug — for mutation API calls
    const realGroupId = group.id;

    try {
      setSaving(true);
      setFormErrors(null);

      const mediaPayload = await Promise.all(
        groupMedia.map(async m => {
          const mediaUrl = m.file ? await uploadFile(m.file, 'organizer') : m.previewUrl;
          return {
            mediaUrl,
            mediaType: m.type,
            ...(m.caption ? { caption: m.caption } : {}),
          };
        })
      );

      const featuredContentPayload = featuredContent
        .filter(f => f.title.trim())
        .map(f => ({
          title: f.title.trim(),
          description: f.description?.trim() || undefined,
          mediaUrl: f.mediaUrl || undefined,
          mediaType: f.mediaType || undefined,
          url: f.url?.trim() || undefined,
          isPinned: f.isPinned,
        }));

      const payload: Record<string, unknown> = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        categoryId: formData.categoryId,
        coverImageUrl: coverImageUrl!,
        isPublic: formData.groupType !== 'private',
        requiresApproval: formData.groupType === 'request',
        maxMembers: formData.maxMembers ? parseInt(formData.maxMembers, 10) : undefined,
        ...(group.isPaid ? { subscriptionPrice: parseFloat(formData.subscriptionPrice) || 0 } : {}),
        address:
          location.address?.trim() ||
          [location.city, location.state, location.country].filter(Boolean).join(', ') ||
          null,
        latitude: Number(location.latitude),
        longitude: Number(location.longitude),
        googlePlaceId: location.googlePlaceId ?? null,
        city: location.city ?? null,
        state: location.state ?? null,
        country: location.country ?? null,
        postalCode: location.postalCode ?? null,
        ...(mediaPayload.length > 0 ? { media: mediaPayload } : {}),
        ...(featuredContentPayload.length > 0 ? { featuredContent: featuredContentPayload } : {}),
      };

      // Use UUID for both calls
      const res = await apiClient.put(`/groups/${realGroupId}`, payload);
      await apiClient.post(`/groups/groups-tags/${realGroupId}/tags`, { tags: formData.tags });

      // Use the new slug from the response for redirect
      const updatedSlug = res?.data?.group?.slug ?? res?.data?.slug ?? slug ?? groupId;
      toast.success('Group updated successfully');
      router.push(`/groups/${updatedSlug}`);
    } catch (err: any) {
      console.error('Update group error:', err);
      const message =
        err?.response?.data?.message || err?.message || 'Failed to update group. Please try again.';
      setFormErrors(message);
      toast.error('Error', message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  const selectedCategory = groupCategories.find(c => c.id === formData.categoryId);
  const isSubmitting = saving || imageUploading;
  const isPaid = group?.isPaid ?? false;

  // ── Loading skeleton ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="h-40 rounded-xl bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-6 w-6 text-primary" />
          <h1 className="text-3xl font-bold">Edit Group</h1>
        </div>
      </div>
      <p className="text-muted-foreground">Update your group details and settings</p>

      {formErrors && (
        <div className="flex items-start gap-3 p-4 bg-destructive/10 border border-destructive/30 rounded-lg text-sm text-destructive">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{formErrors}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Basic Info */}
        <BasicInfoCard
          formData={formData}
          categories={groupCategories}
          categoriesLoading={categoriesLoading}
          disabled={isSubmitting}
          onChange={handleFormChange}
        />

        {/* 2. Media Gallery */}
        <MediaGalleryCard
          items={groupMedia}
          disabled={isSubmitting}
          onUpload={handleMediaUpload}
          onRemove={handleMediaRemove}
          onCaptionChange={handleMediaCaption}
        />

        {/* 3. Featured Content */}
        <FeaturedContentCard
          items={featuredContent}
          disabled={isSubmitting}
          imageUploading={imageUploading}
          onAdd={addFeaturedItem}
          onRemove={removeFeaturedItem}
          onFieldChange={updateFeaturedField}
          onMediaUpload={handleFeaturedMediaUpload}
          onMediaRemove={removeFeaturedMedia}
        />

        {/* 4. Cover Image */}
        <CoverImageCard
          previewUrl={coverPreviewUrl}
          uploadedUrl={coverImageUrl}
          imageUploading={imageUploading}
          disabled={isSubmitting}
          onUpload={handleCoverUpload}
          onRemove={handleCoverRemove}
        />

        {/* 5. Location & Privacy */}
        <LocationPrivacyCard
          location={location}
          groupType={formData.groupType}
          disabled={isSubmitting}
          isPaid={formData.isPaid}
          onLocationChange={setLocation}
          onGroupTypeChange={v => handleFormChange('groupType', v)}
        />

        {/* 6. Tags — pass group.id (UUID), never slug */}
        <TagsCard
          newTag={formData.newTag}
          tags={formData.tags}
          disabled={isSubmitting}
          groupId={group?.id}
          onNewTagChange={v => handleFormChange('newTag', v)}
          onAdd={handleAddTag}
          onRemove={handleRemoveTag}
          onAddTagsFromSaved={handleAddTagsFromSaved}
        />

        {/* 7. Invite People */}
        <InvitePeopleCard
          invitedEmails={invitedEmails}
          invitedUserIds={invitedUserIds}
          disabled={isSubmitting}
          onCsvUpload={handleCsvUpload}
          onInvitesChange={setInvitedUserIds}
        />

        {/* 8. Payout — paid groups only */}
        {isPaid && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-5 w-5 text-primary" />
                Payout Settings
              </CardTitle>
              <CardDescription>
                Manage how you receive subscription payments from members
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between p-4 border border-border rounded-lg bg-muted/40">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-full">
                    <Wallet className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Receive payouts securely</p>
                    <p className="text-xs text-muted-foreground">
                      Connect with Stripe to receive funds directly to your bank account
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => window.open('https://connect.stripe.com/setup', '_blank')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Connect Stripe
                  <ExternalLink className="h-3 w-3 ml-1" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 9. Subscription Tiers — paid groups only */}
        {isPaid && group?.id && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Subscription Tiers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <SubscriptionTiersManager groupId={group.id} />
            </CardContent>
          </Card>
        )}

        {/* 10. Live Preview */}
        <GroupPreviewCard
          formData={formData}
          coverPreviewUrl={coverPreviewUrl}
          location={location}
          selectedCategory={selectedCategory}
        />

        <div className="flex gap-4">
          <Button type="submit" className="flex-1" disabled={isSubmitting}>
            {saving ? (imageUploading ? 'Uploading…' : 'Saving Changes…') : 'Save Changes'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(`/groups/${group?.slug}/settings`)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
