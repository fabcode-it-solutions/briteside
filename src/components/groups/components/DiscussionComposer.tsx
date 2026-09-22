/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Send, X, PenLine } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/Dialog';
import { useUserStore } from '@/stores/userStore';
import LocationPickerModal from '@/components/social/chat/LocationPickerModal';
import { AttachmentSelector } from './AttachmentSelector';

interface CreateDiscussionPayload {
  title: string;
  content: string;
  groupId: string;
  mediaUrls: string[];
  metadata?: {
    location?: {
      lat: number;
      lng: number;
      address: string;
    } | null;
  } | null;
}

interface Props {
  groupId: string;
  createDiscussion: (payload: CreateDiscussionPayload) => Promise<void>;
  uploadFile: (file: File, type: 'profile' | 'event' | 'organizer' | 'groups') => Promise<string>;
  imageUploading: boolean;
}

const MAX_FILES = 5;

const isVideoFile = (file: File) => file.type.startsWith('video/');

// ─── Location pill ─────────────────────────────────────────────────────────────
function LocationPill({ address, onRemove }: { address: string; onRemove: () => void }) {
  return (
    <div
      className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs w-fit"
      style={{
        background: 'rgba(34,197,94,0.08)',
        border: '1px solid rgba(34,197,94,0.2)',
        color: '#86efac',
      }}
    >
      📍 {address}
      <button onClick={onRemove} aria-label="Remove location">
        <X className="h-3 w-3 opacity-60 hover:opacity-100" />
      </button>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────
export function DiscussionComposer({
  groupId,
  createDiscussion,
  uploadFile,
  imageUploading,
}: Props) {
  const user = useUserStore(state => state.user);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [posting, setPosting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [location, setLocation] = useState<{ lat: number; lng: number; address: string } | null>(
    null
  );
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  useEffect(() => {
    return () => {
      previewUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const handleFileSelect = (file: File) => {
    if (selectedFiles.length >= MAX_FILES) {
      setFormError(`Maximum ${MAX_FILES} files allowed.`);
      return;
    }
    const preview = URL.createObjectURL(file);
    setSelectedFiles(prev => [...prev, file]);
    setPreviewUrls(prev => [...prev, preview]);
    setFormError(null);
  };

  const handleLocationSelect = (loc: { lat: number; lng: number; address: string }) => {
    setLocation(loc);
    setFormError(null);
  };

  const removeFile = (index: number) => {
    URL.revokeObjectURL(previewUrls[index]);
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const resetForm = () => {
    previewUrls.forEach(url => URL.revokeObjectURL(url));
    setTitle('');
    setContent('');
    setSelectedFiles([]);
    setPreviewUrls([]);
    setLocation(null);
    setFormError(null);
  };

  const handlePost = async () => {
    if (posting) return;
    setFormError(null);

    if (!title.trim()) return setFormError('Title is required.');
    if (!content.trim()) return setFormError('Description is required.');

    setPosting(true);
    try {
      const mediaUrls = await Promise.all(selectedFiles.map(file => uploadFile(file, 'event')));

      await createDiscussion({
        title: title.trim(),
        content: content.trim(),
        groupId,
        mediaUrls,
        metadata: location ? { location } : null,
      });

      resetForm();
      setOpen(false);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ??
        err?.message ??
        'Failed to post discussion. Please try again.';
      setFormError(message);
    } finally {
      setPosting(false);
    }
  };

  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() || 'U'
    : 'U';

  const isSubmitDisabled = posting || imageUploading || !title.trim() || !content.trim();

  return (
    <>
      <Card
        className="rounded-2xl"
        style={{
          background: 'rgba(34,197,94,0.05)',
          border: '1px solid rgba(34,197,94,0.15)',
          boxShadow: '0 2px 16px rgba(34,197,94,0.05)',
        }}
      >
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Avatar
              className="h-9 w-9 flex-shrink-0 ring-2"
              style={{ '--tw-ring-color': 'rgba(34,197,94,0.25)' } as React.CSSProperties}
            >
              <AvatarImage src={user?.image ?? undefined} alt={user?.firstName ?? 'You'} />
              <AvatarFallback
                className="text-xs font-bold"
                style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e' }}
              >
                {initials}
              </AvatarFallback>
            </Avatar>

            <button
              onClick={() => setOpen(true)}
              className="flex-1 flex items-center gap-2 text-left rounded-xl px-4 py-2.5 text-sm transition-all"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1.5px dashed rgba(34,197,94,0.25)',
                color: '#475569',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(34,197,94,0.06)';
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(34,197,94,0.4)';
                (e.currentTarget as HTMLButtonElement).style.color = '#64748b';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)';
                (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(34,197,94,0.25)';
                (e.currentTarget as HTMLButtonElement).style.color = '#475569';
              }}
            >
              <PenLine
                className="h-4 w-4 flex-shrink-0"
                style={{ color: '#22c55e', opacity: 0.7 }}
              />
              ✍️ Share something with the group...
            </button>
          </div>
        </CardContent>
      </Card>
      <Dialog
        open={open}
        onOpenChange={v => {
          if (!v) resetForm();
          setOpen(v);
        }}
      >
        <DialogContent
          className="max-w-lg rounded-2xl p-6  text-primary dark:text-white border-0"
          style={{
            background: '#0f1117',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <DialogHeader className="mb-5">
            <DialogTitle className="text-lg font-semibold" style={{ color: '#f1f5f9' }}>
              Share with the group
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium dark:text-white">
                Title <span className="text-red-400">*</span>
              </label>
              <input
                placeholder="Give your post a title..."
                value={title}
                onChange={e => setTitle(e.target.value)}
                disabled={posting}
                className="w-full rounded-lg px-3 py-2.5 text-sm outline-none transition-all disabled:opacity-50"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.09)',
                  color: '#f1f5f9',
                }}
                onFocus={e => (e.currentTarget.style.borderColor = 'rgba(34,197,94,0.5)')}
                onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.09)')}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium dark:text-white">
                What do you want to share? <span className="text-red-400">*</span>
              </label>
              <textarea
                placeholder="Write something..."
                value={content}
                onChange={e => setContent(e.target.value)}
                disabled={posting}
                rows={4}
                className="w-full rounded-lg px-3 py-2.5 text-sm outline-none resize-none transition-all disabled:opacity-50"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.09)',
                  color: '#f1f5f9',
                }}
                onFocus={e => (e.currentTarget.style.borderColor = 'rgba(34,197,94,0.5)')}
                onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.09)')}
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs dark:text-white">Add:</span>
              <AttachmentSelector
                onFileSelect={handleFileSelect}
                onImageSelect={handleFileSelect}
                onLocationSelect={() => setShowLocationPicker(true)}
              />
              <span className="text-xs dark:text-white">
                Media ({selectedFiles.length}/{MAX_FILES}) · Location
              </span>
            </div>

            {/* Single location pill */}
            {location && (
              <LocationPill address={location.address} onRemove={() => setLocation(null)} />
            )}

            {/* Single preview grid */}
            {previewUrls.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {previewUrls.map((url, i) => (
                  <div key={i} className="relative rounded-lg overflow-hidden aspect-square">
                    {isVideoFile(selectedFiles[i]) ? (
                      <video
                        src={url}
                        className="w-full h-full object-cover"
                        muted
                        playsInline
                        onMouseEnter={e => (e.currentTarget as HTMLVideoElement).play()}
                        onMouseLeave={e => {
                          const v = e.currentTarget as HTMLVideoElement;
                          v.pause();
                          v.currentTime = 0;
                        }}
                      />
                    ) : (
                      <img
                        src={url}
                        alt={`Preview ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => removeFile(i)}
                      className="absolute top-1 right-1 rounded-full p-1"
                      style={{ background: 'rgba(0,0,0,0.6)', color: '#f1f5f9' }}
                      aria-label="Remove file"
                    >
                      <X className="h-3 w-3" />
                    </button>
                    {isVideoFile(selectedFiles[i]) && (
                      <div
                        className="absolute bottom-1 left-1 rounded px-1.5 py-0.5 text-xs font-medium"
                        style={{ background: 'rgba(0,0,0,0.7)', color: '#f1f5f9' }}
                      >
                        ▶ Video
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Error */}
            {formError && (
              <p
                className="text-sm rounded-lg px-3 py-2"
                style={{
                  color: '#f87171',
                  background: 'rgba(239,68,68,0.08)',
                  border: '1px solid rgba(239,68,68,0.15)',
                }}
              >
                {formError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-1">
              <DialogClose asChild>
                <button
                  disabled={posting}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-40"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    color: '#94a3b8',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  Cancel
                </button>
              </DialogClose>

              <button
                onClick={handlePost}
                disabled={isSubmitDisabled}
                className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: '#22c55e', color: '#000' }}
                onMouseEnter={e => {
                  if (!isSubmitDisabled)
                    (e.currentTarget as HTMLButtonElement).style.background = '#16a34a';
                }}
                onMouseLeave={e =>
                  ((e.currentTarget as HTMLButtonElement).style.background = '#22c55e')
                }
              >
                <Send className="h-4 w-4" />
                {posting || imageUploading ? 'Posting...' : 'Post'}
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Location picker modal */}
      <LocationPickerModal
        isOpen={showLocationPicker}
        onClose={() => setShowLocationPicker(false)}
        onSelect={loc => {
          setLocation({ lat: loc.lat, lng: loc.lng, address: loc.address || '' });
          setShowLocationPicker(false);
        }}
      />
    </>
  );
}
