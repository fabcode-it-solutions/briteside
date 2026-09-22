'use client';

import React, { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Loader2, Plus, Users } from 'lucide-react';
import Draggable from 'react-draggable';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';
import { useGroupCategories } from '@/hooks/useCategories';
import { useUserStore } from '@/stores/userStore';
import { useImageUpload } from '@/hooks/useImageUpload';
import { BasicInfoCard } from './BasicInfoCard';
import { MediaGalleryCard } from './MediaGalleryCard';
import { FeaturedContentCard } from './FeaturedContentCard';
import { CoverImageCard } from './CoverImageCard';
import { LocationPrivacyCard } from './LocationPrivacyCard';
import { CostCard } from './CostCard';
import { InvitePeopleCard } from './InvitePeopleCard';
import { GroupPreviewCard } from './GroupPreviewCard';
import {
  DraftQuestion,
  FeaturedContentItem,
  GroupFormData,
  LocationState,
  MediaItem,
} from '@/types/group';
import { TagsCard } from './TagCard';
import { Button } from '@/components/ui/Button';
import OrganizerRequiredModal from '@/components/organizer/profile/OrganizerRequiredModal';
import { MembershipQuestionsCard } from './MembershipQuestionsCard';

function validateForm(
  formData: GroupFormData,
  coverFile: File | null,
  location: LocationState | null
): string[] {
  const errors: string[] = [];
  if (!formData.name.trim()) errors.push('Group name is required.');
  else if (formData.name.trim().length < 3)
    errors.push('Group name must be at least 3 characters.');
  if (!formData.description.trim()) errors.push('Description is required.');
  if (!formData.categoryId) errors.push('Please select a category.');
  if (!coverFile) errors.push('A cover image is required. Please upload one.');
  if (!location?.city?.trim() || !location?.country?.trim())
    errors.push('City and country are required.');
  if (formData.isPaid) {
    const price = parseFloat(formData.subscriptionPrice);
    if (isNaN(price) || price <= 0)
      errors.push('Please enter a valid subscription price greater than $0.');
  }
  return errors;
}

// ─── DraggableMediaItem ───────────────────────────────────────────────────────

interface DraggableMediaItemProps {
  item: MediaItem;
  index: number;
  total: number;
  cardWidth: number;
  gap: number;
  disabled: boolean;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onRemove: (id: string) => void;
  onCaptionChange: (id: string, caption: string) => void;
}

function DraggableMediaItem({
  item,
  index,
  total,
  cardWidth,
  gap,
  disabled,
  onReorder,
  onRemove,
  onCaptionChange,
}: DraggableMediaItemProps) {
  const nodeRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleStop = (_e: unknown, data: { x: number }) => {
    setIsDragging(false);
    const stride = cardWidth + gap;
    const delta = Math.round(data.x / stride);
    if (delta === 0) return;
    const toIndex = Math.max(0, Math.min(total - 1, index + delta));
    if (toIndex !== index) onReorder(index, toIndex);
  };

  return (
    <Draggable
      nodeRef={nodeRef}
      axis="x"
      bounds="parent"
      disabled={disabled}
      position={{ x: 0, y: 0 }}
      onStart={() => setIsDragging(true)}
      onStop={handleStop}
    >
      <div
        ref={nodeRef}
        style={{
          width: cardWidth,
          flexShrink: 0,
          position: 'relative',
          cursor: disabled ? 'default' : isDragging ? 'grabbing' : 'grab',
          opacity: isDragging ? 0.7 : 1,
          zIndex: isDragging ? 50 : 'auto',
          userSelect: 'none',
          transition: 'all 0.2s ease',
        }}
        className="group"
      >
        <div className="rounded-xl overflow-hidden bg-zinc-900 border border-white/10 shadow-md hover:shadow-xl transition-all">
          <div className="relative aspect-video bg-black">
            {item.type === 'video' ? (
              <video src={item.previewUrl} className="w-full h-full object-cover" muted />
            ) : (
              <img src={item.previewUrl} alt={item.name} className="w-full h-full object-cover" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-70" />
            <button
              type="button"
              disabled={disabled}
              onMouseDown={e => e.stopPropagation()}
              onClick={() => onRemove(item.id)}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-destructive text-destructive-foreground hover:bg-destructive/90 h-9 rounded-md px-3 absolute top-2 right-2"
            >
              ✕
            </button>
          </div>
          <div className="p-2">
            <input
              type="text"
              value={item.caption}
              onChange={e => onCaptionChange(item.id, e.target.value)}
              placeholder="Add caption..."
              disabled={disabled}
              onMouseDown={e => e.stopPropagation()}
              className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 md:text-sm placeholder:text-muted-foreground focus:outline-none focus:border-green-500 focus:ring-0 focus-visible:outline-none focus-visible:border-green-500 focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-50 text-sm"
            />
          </div>
        </div>
      </div>
    </Draggable>
  );
}

// ─── Main form ────────────────────────────────────────────────────────────────

export default function CreateGroupForm() {
  const router = useRouter();
  const toast = useToast();
  const isOrganizer = useUserStore(s => s.isOrganizer());
  const [organizerCreated, setOrganizerCreated] = useState(false);
  const [modalDismissed, setModalDismissed] = useState(false);
  const showModal = !isOrganizer && !organizerCreated && !modalDismissed;

  const { uploadFile } = useImageUpload();
  const { groupCategories, loading: categoriesLoading } = useGroupCategories();

  const [submitting, setSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState('');
  const [formErrors, setFormErrors] = useState<string[]>([]);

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

  // ── Cover image ────────────────────────────────────────────────────────────
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverDragOver, setCoverDragOver] = useState(false);
  const coverDragCounter = useRef(0);

  // ── Media gallery ──────────────────────────────────────────────────────────
  const [groupMedia, setGroupMedia] = useState<MediaItem[]>([]);
  const [mediaDragOver, setMediaDragOver] = useState(false);
  const mediaDragCounter = useRef(0);

  const CARD_WIDTH = 390;
  const CARD_GAP = 6;

  const [featuredContent, setFeaturedContent] = useState<FeaturedContentItem[]>([]);
  const [location, setLocation] = useState<LocationState | null>({
    city: '',
    state: '',
    country: '',
    address: '',
  });
  const [invitedUserIds, setInvitedUserIds] = useState<string[]>([]);
  const [invitedEmails, setInvitedEmails] = useState<string[]>([]);
  const [draftQuestions, setDraftQuestions] = useState<DraftQuestion[]>([]);

  const handleFormChange = <K extends keyof GroupFormData>(key: K, value: GroupFormData[K]) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    if (formErrors.length) setFormErrors([]);
  };

  // ── Cover image ────────────────────────────────────────────────────────────

  const applyCoverFile = useCallback(
    (file: File) => {
      if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
      setCoverPreviewUrl(URL.createObjectURL(file));
      setCoverFile(file);
      if (formErrors.length) setFormErrors([]);
    },
    [coverPreviewUrl, formErrors.length]
  );

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    applyCoverFile(file);
  };

  const handleCoverRemove = () => {
    if (coverPreviewUrl) URL.revokeObjectURL(coverPreviewUrl);
    setCoverPreviewUrl(null);
    setCoverFile(null);
  };

  const handleCoverDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    coverDragCounter.current += 1;
    setCoverDragOver(true);
  };
  const handleCoverDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    coverDragCounter.current -= 1;
    if (coverDragCounter.current <= 0) {
      coverDragCounter.current = 0;
      setCoverDragOver(false);
    }
  };
  const handleCoverDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };
  const handleCoverDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    coverDragCounter.current = 0;
    setCoverDragOver(false);
    const file = Array.from(e.dataTransfer.files).find(f => f.type.startsWith('image/'));
    if (file) applyCoverFile(file);
  };

  // ── Media gallery ──────────────────────────────────────────────────────────

  const applyMediaFiles = useCallback(
    (files: File[]) => {
      const toAdd = files.slice(0, 5 - groupMedia.length);
      setGroupMedia(prev => [
        ...prev,
        ...toAdd.map(file => ({
          id: crypto.randomUUID(),
          previewUrl: URL.createObjectURL(file),
          name: file.name,
          type: (file.type.startsWith('video/') ? 'video' : 'image') as 'image' | 'video',
          caption: '',
          file,
        })),
      ]);
    },
    [groupMedia.length]
  );

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    applyMediaFiles(files);
  };

  const handleMediaRemove = (id: string) => {
    setGroupMedia(prev => {
      const item = prev.find(m => m.id === id);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return prev.filter(m => m.id !== id);
    });
  };

  const handleMediaCaption = (id: string, caption: string) =>
    setGroupMedia(prev => prev.map(m => (m.id === id ? { ...m, caption } : m)));

  const handleMediaReorder = (fromIndex: number, toIndex: number) => {
    setGroupMedia(prev => {
      const items = [...prev];
      const [moved] = items.splice(fromIndex, 1);
      items.splice(toIndex, 0, moved);
      return items;
    });
  };

  const handleMediaZoneDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    mediaDragCounter.current += 1;
    setMediaDragOver(true);
  };
  const handleMediaZoneDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    mediaDragCounter.current -= 1;
    if (mediaDragCounter.current <= 0) {
      mediaDragCounter.current = 0;
      setMediaDragOver(false);
    }
  };
  const handleMediaZoneDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };
  const handleMediaZoneDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    mediaDragCounter.current = 0;
    setMediaDragOver(false);
    if (groupMedia.length >= 5) return;
    const files = Array.from(e.dataTransfer.files).filter(
      f => f.type.startsWith('image/') || f.type.startsWith('video/')
    );
    if (files.length) applyMediaFiles(files);
  };

  // ── Featured content ───────────────────────────────────────────────────────

  const addFeaturedItem = () => {
    if (featuredContent.length >= 5) return;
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

  const handleFeaturedMediaUpload = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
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

  // ── Invites ────────────────────────────────────────────────────────────────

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

  // ── Tags ───────────────────────────────────────────────────────────────────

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

  const handleAddTag = () => {
    const tag = formData.newTag.trim();
    if (!tag || formData.tags.includes(tag)) return;
    setFormData(prev => ({ ...prev, tags: [...prev.tags, tag], newTag: '' }));
  };

  const handleRemoveTag = (tag: string) =>
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));

  const handleEditTag = (oldTag: string, newTag: string) =>
    setFormData(prev => ({ ...prev, tags: prev.tags.map(t => (t === oldTag ? newTag : t)) }));

  // ── Submit ─────────────────────────────────────────────────────────────────
  const addressParts = [
    location?.city?.trim(),
    location?.state?.trim(),
    location?.country?.trim(),
  ].filter(Boolean);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isOrganizer && !organizerCreated) {
      setModalDismissed(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const errors = validateForm(formData, coverFile, location);
    if (errors.length) {
      setFormErrors(errors);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      setSubmitting(true);
      setFormErrors([]);

      setSubmitStep('Uploading cover image…');
      const coverImageUrl = await uploadFile(coverFile!, 'organizer');

      const mediaPayload: { mediaUrl: string; mediaType: string; caption?: string }[] = [];
      if (groupMedia.length > 0) {
        for (let i = 0; i < groupMedia.length; i++) {
          const m = groupMedia[i];
          setSubmitStep(`Uploading media (${i + 1} / ${groupMedia.length})…`);
          const url = await uploadFile(m.file, 'organizer');
          mediaPayload.push({ mediaUrl: url, mediaType: m.type, caption: m.caption || undefined });
        }
      }

      const featuredContentPayload: {
        title: string;
        description?: string;
        mediaUrl?: string;
        mediaType?: string;
        url?: string;
        isPinned: boolean;
      }[] = [];
      const featuredWithTitles = featuredContent.filter(f => f.title.trim());
      if (featuredWithTitles.length > 0) {
        setSubmitStep('Uploading featured content…');
        for (const f of featuredWithTitles) {
          let mediaUrl = f.mediaUrl ?? undefined;
          if (f.file && !mediaUrl) mediaUrl = await uploadFile(f.file, 'organizer');
          featuredContentPayload.push({
            title: f.title.trim(),
            description: f.description.trim() || undefined,
            mediaUrl,
            mediaType: f.mediaType ?? undefined,
            url: f.url.trim() || undefined,
            isPinned: f.isPinned,
          });
        }
      }

      setSubmitStep('Creating your group…');
      const payload: Record<string, unknown> = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        categoryId: formData.categoryId,
        coverImageUrl,
        isPublic: formData.groupType !== 'private',
        requiresApproval: formData.groupType === 'request',
        maxMembers: formData.maxMembers ? parseInt(formData.maxMembers, 10) : undefined,
        isPaid: formData.isPaid,
        subscriptionPrice: formData.isPaid ? parseFloat(formData.subscriptionPrice) || 0 : null,
        city: location?.city?.trim() || '',
        state: location?.state?.trim() || undefined,
        country: location?.country?.trim() || undefined,
        media: mediaPayload.length > 0 ? mediaPayload : undefined,
        featuredContent: featuredContentPayload.length > 0 ? featuredContentPayload : undefined,
        address: addressParts.join(', ') || null,
      };

      const response = await apiClient.post('/groups', payload);
      const slug = response?.data?.group?.slug;
      const id = response?.data?.group?.id;

      if (id && formData.tags.length > 0) {
        setSubmitStep('Saving tags…');
        await apiClient.post(`/groups/groups-tags/${id}/tags`, { tags: formData.tags });
      }

      const activeQuestions = draftQuestions.filter(q => q.isActive && q.questionText.trim());
      if (id && activeQuestions.length > 0) {
        setSubmitStep('Saving membership questions…');
        for (const q of activeQuestions) {
          await apiClient.post(`/groupQuestions/${id}/questions`, {
            questionText: q.questionText.trim(),
            sortOrder: q.sortOrder,
            isActive: q.isActive,
            meta: q.meta,
          });
        }
      }

      toast.success('Group created successfully!');
      router.push(`/groups/${slug}`);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Failed to create group. Please try again.';
      setFormErrors([message]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toast.error('Error', message);
    } finally {
      setSubmitting(false);
      setSubmitStep('');
    }
  };

  const selectedCategory = groupCategories.find(c => c.id === formData.categoryId);
  const needsOrganizer = !isOrganizer && !organizerCreated;

  return (
    <>
      {submitting && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4"
          style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
        >
          <Loader2 className="h-10 w-10 animate-spin" style={{ color: '#22c55e' }} />
          <p className=" text-primary dark:text-white font-semibold text-lg">
            {submitStep || 'Processing…'}
          </p>
          <p className="text-slate-400 text-sm">Please don&rsquo;t close this page</p>
        </div>
      )}

      <OrganizerRequiredModal
        open={showModal}
        onOpenChange={open => {
          if (!open) setModalDismissed(true);
        }}
        onContinue={() => router.push('/create-organizer-profile')}
      />

      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="p-2 rounded-lg transition-colors hover:bg-white/5 text-muted-foreground hover:text-foreground"
            aria-label="Go back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <Users className="h-6 w-6 text-primary" />
          <h1 className="text-3xl font-bold">Create a New Group</h1>
        </div>
        <p className="text-primary">
          Start a community around your interests and connect with like-minded people
        </p>

        {!isOrganizer && !organizerCreated && modalDismissed && (
          <div
            className="flex items-center justify-between gap-4 p-4 rounded-xl text-sm"
            style={{
              background: 'rgba(251,191,36,0.08)',
              border: '1px solid rgba(251,191,36,0.2)',
            }}
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0" style={{ color: '#fbbf24' }} />
              <span className="font-medium" style={{ color: '#fcd34d' }}>
                You&rsquo;ll need an Organizer Profile before you can publish this group.
              </span>
            </div>
          </div>
        )}

        {formErrors.length > 0 && (
          <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-lg text-sm text-destructive space-y-1">
            {formErrors.map((err, i) => (
              <div key={i} className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <BasicInfoCard
            formData={formData}
            categories={groupCategories}
            categoriesLoading={categoriesLoading}
            disabled={submitting}
            onChange={handleFormChange}
          />

          {/* ── Media gallery ─────────────────────────────────────────────── */}
          <div
            className={`relative rounded-xl border-2 border-dashed transition-all duration-150 ${
              mediaDragOver ? 'border-primary bg-primary/5' : 'border-transparent'
            }`}
            onDragEnter={handleMediaZoneDragEnter}
            onDragLeave={handleMediaZoneDragLeave}
            onDragOver={handleMediaZoneDragOver}
            onDrop={handleMediaZoneDrop}
          >
            {mediaDragOver && (
              <div className="absolute inset-0 z-20 flex items-center justify-center rounded-xl pointer-events-none">
                <div className="px-4 py-2 rounded-lg bg-primary/10 border border-primary/40  text-primary dark:text-white text-sm font-medium">
                  Drop to add media ({5 - groupMedia.length} slot
                  {5 - groupMedia.length !== 1 ? 's' : ''} remaining)
                </div>
              </div>
            )}

            <MediaGalleryCard
              items={[]}
              totalCount={groupMedia.length}
              disabled={submitting}
              onUpload={handleMediaUpload}
              onRemove={handleMediaRemove}
              onCaptionChange={handleMediaCaption}
            />

            {groupMedia.length > 0 && (
              <div
                className="px-4 pb-5 overflow-x-auto mt-2 grid grid-cols-2"
                style={{ gap: CARD_GAP, minHeight: 218 }}
              >
                {groupMedia.map((item, index) => (
                  <DraggableMediaItem
                    key={item.id}
                    item={item}
                    index={index}
                    total={groupMedia.length}
                    cardWidth={CARD_WIDTH}
                    gap={CARD_GAP}
                    disabled={submitting}
                    onReorder={handleMediaReorder}
                    onRemove={handleMediaRemove}
                    onCaptionChange={handleMediaCaption}
                  />
                ))}
              </div>
            )}
          </div>

          <FeaturedContentCard
            items={featuredContent}
            disabled={submitting}
            imageUploading={false}
            onAdd={addFeaturedItem}
            onRemove={removeFeaturedItem}
            onFieldChange={updateFeaturedField}
            onMediaUpload={handleFeaturedMediaUpload}
            onMediaRemove={removeFeaturedMedia}
          />

          {/* ── Cover image ───────────────────────────────────────────────── */}
          <div
            className={`rounded-xl border-2 border-dashed transition-all duration-150 ${
              coverDragOver ? 'border-primary bg-primary/5' : 'border-transparent'
            }`}
            onDragEnter={handleCoverDragEnter}
            onDragLeave={handleCoverDragLeave}
            onDragOver={handleCoverDragOver}
            onDrop={handleCoverDrop}
          >
            <CoverImageCard
              previewUrl={coverPreviewUrl}
              uploadedUrl={null}
              imageUploading={false}
              disabled={submitting}
              onUpload={handleCoverUpload}
              onRemove={handleCoverRemove}
            />
            {coverDragOver && (
              <div className="flex items-center justify-center pb-3 pointer-events-none">
                <span className=" text-primary dark:text-white text-xs font-medium">
                  Drop image to set as cover
                </span>
              </div>
            )}
          </div>

          <LocationPrivacyCard
            location={location}
            groupType={formData.groupType}
            disabled={submitting}
            onLocationChange={setLocation}
            onGroupTypeChange={v => handleFormChange('groupType', v)}
          />

          <CostCard
            isPaid={formData.isPaid}
            subscriptionPrice={formData.subscriptionPrice}
            disabled={submitting}
            onIsPaidChange={v => handleFormChange('isPaid', v)}
            onPriceChange={v => handleFormChange('subscriptionPrice', v)}
          />

          <TagsCard
            newTag={formData.newTag}
            tags={formData.tags}
            disabled={submitting}
            useUserTags
            onNewTagChange={v => handleFormChange('newTag', v)}
            onAdd={handleAddTag}
            onRemove={handleRemoveTag}
            onAddTagsFromSaved={handleAddTagsFromSaved}
          />

          <InvitePeopleCard
            invitedEmails={invitedEmails}
            invitedUserIds={invitedUserIds}
            disabled={submitting}
            onCsvUpload={handleCsvUpload}
            onInvitesChange={setInvitedUserIds}
          />

          {formData.groupType !== 'public' && (
            <MembershipQuestionsCard
              questions={draftQuestions}
              disabled={submitting}
              onChange={setDraftQuestions}
            />
          )}

          <GroupPreviewCard
            formData={formData}
            coverPreviewUrl={coverPreviewUrl}
            location={location}
            selectedCategory={selectedCategory}
          />

          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={submitting}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={submitting || needsOrganizer}
              title={needsOrganizer ? 'Create an Organizer Profile first' : undefined}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {submitStep || 'Processing…'}
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Group
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
