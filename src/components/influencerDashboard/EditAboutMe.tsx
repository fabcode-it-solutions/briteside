/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Loader2, Upload, X, Images } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Label } from '../ui/Label';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/TextArea';
import { useRouter } from 'next/navigation';
import { useTalentSession, type MediaItem } from '@/hooks/useTalentSession';
import { useUpload } from '@/hooks/useUpload';
import { MediaPickerModal } from '../ui/MediaPickerModal';
import { Alert, AlertDescription } from '../ui/Alert';
import { AlertCircle, Film } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import type { MediaFile } from '@/types/media.types';

// ─── Category data ─────────────────────────────────────────────────────────────
const categoryData = [
  { id: 'Business', name: 'Business', emoji: '💼' },
  { id: 'Technology', name: 'Technology', emoji: '💻' },
  { id: 'Fitness', name: 'Fitness', emoji: '💪' },
  { id: 'Art', name: 'Art', emoji: '🎨' },
  { id: 'Food', name: 'Food', emoji: '🍔' },
  { id: 'Fashion', name: 'Fashion', emoji: '👗' },
  { id: 'Music', name: 'Music', emoji: '🎵' },
  { id: 'Athletes', name: 'Athletes', emoji: '🏃' },
  { id: 'Actors', name: 'Actors', emoji: '🎭' },
  { id: 'Comedy', name: 'Comedy', emoji: '😂' },
  { id: 'Influencer', name: 'Influencer', emoji: '📱' },
  { id: 'Education', name: 'Education', emoji: '📚' },
  { id: 'Sports', name: 'Sports', emoji: '⚽' },
];

const languageOptions = [
  'English',
  'Spanish',
  'French',
  'German',
  'Mandarin',
  'Japanese',
  'Korean',
  'Portuguese',
  'Italian',
  'Arabic',
];

// ─── Component ─────────────────────────────────────────────────────────────────
const EditAboutMe = () => {
  const { success: toastSuccess, error: toastError } = useToast();
  const router = useRouter();
  const videoInputRef = useRef<HTMLInputElement>(null);

  const { getMyProfile, updateMyProfile } = useTalentSession();
  const { uploadFile } = useUpload();

  // ── Page state ──────────────────────────────────────────────────────────
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  // ── Form state ──────────────────────────────────────────────────────────
  const [expertise, setExpertise] = useState('');
  const [aboutMe, setAboutMe] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Business');
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['English']);

  const [introVideoUrl, setIntroVideoUrl] = useState<string | null>(null);
  const [introVideoPreview, setIntroVideoPreview] = useState<string | null>(null);
  const [pendingVideoFile, setPendingVideoFile] = useState<File | null>(null);

  // ── Media gallery state ─────────────────────────────────────────────────
  // Committed items — these are already-uploaded MediaFiles from the picker
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  // ── Load profile on mount ───────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        setPageLoading(true);
        setPageError(null);
        const profile = await getMyProfile();

        setExpertise(profile.title ?? '');
        setAboutMe(profile.bio ?? '');
        setSelectedCategory(profile.category ?? 'Business');
        setSelectedLanguages(
          Array.isArray(profile.languages) && profile.languages.length > 0
            ? profile.languages
            : ['English']
        );
        setIntroVideoUrl(profile.introVideoUrl ?? null);
        setIntroVideoPreview(profile.introVideoUrl ?? null);
        setMediaItems(Array.isArray(profile.media) ? profile.media : []);
      } catch (err: any) {
        const msg = err?.message ?? 'Failed to load profile';
        setPageError(msg.toLowerCase().includes('not found') ? 'no-profile' : msg);
      } finally {
        setPageLoading(false);
      }
    };
    load();
  }, []);

  // ── Language toggle ─────────────────────────────────────────────────────
  const toggleLanguage = (language: string) =>
    setSelectedLanguages(prev =>
      prev.includes(language) ? prev.filter(l => l !== language) : [...prev, language]
    );

  // ── Intro video handlers ────────────────────────────────────────────────
  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      toastError('File too large', 'Video must be less than 50MB.');
      return;
    }
    if (introVideoPreview?.startsWith('blob:')) URL.revokeObjectURL(introVideoPreview);
    setIntroVideoPreview(URL.createObjectURL(file));
    setPendingVideoFile(file);
  };

  const handleRemoveVideo = () => {
    if (introVideoPreview?.startsWith('blob:')) URL.revokeObjectURL(introVideoPreview);
    setIntroVideoPreview(null);
    setIntroVideoUrl(null);
    setPendingVideoFile(null);
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  // ── Media picker callback ───────────────────────────────────────────────
  // Called when user confirms selection in the modal.
  // MediaPickerModal returns already-uploaded MediaFile objects — no upload needed here.
  const handleMediaSelected = (files: MediaFile[]) => {
    const slots = 5 - mediaItems.length;
    const toAdd = files.slice(0, slots);

    if (files.length > slots) {
      toastError('Some items skipped', `Only ${slots} slot(s) remaining. Max 5 media items total.`);
    }

    const newItems: MediaItem[] = toAdd.map((f, i) => ({
      url: f.url,
      type: (f.mediaType === 'video' ? 'video' : 'image') as 'image' | 'video',
      thumbnailUrl: undefined,
      sortOrder: mediaItems.length + i,
    }));

    setMediaItems(prev => [...prev, ...newItems]);
  };

  const handleRemoveMediaItem = (index: number) => {
    setMediaItems(prev =>
      prev.filter((_, i) => i !== index).map((m, i) => ({ ...m, sortOrder: i }))
    );
  };

  // ── Save ────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!aboutMe.trim()) {
      toastError('Required Field', 'Please enter your About Me text.');
      return;
    }
    if (selectedLanguages.length === 0) {
      toastError('Required Field', 'Please select at least one language.');
      return;
    }

    try {
      setSaving(true);

      // Upload intro video if a new file was selected
      let finalVideoUrl = introVideoUrl;
      if (pendingVideoFile) {
        setUploadingVideo(true);
        try {
          const result = await uploadFile(pendingVideoFile, 'talent-intro');
          finalVideoUrl = result.url;
          setIntroVideoUrl(finalVideoUrl);
          setPendingVideoFile(null);
        } finally {
          setUploadingVideo(false);
        }
      } else if (!introVideoPreview) {
        finalVideoUrl = null;
      }

      // Media items are already uploaded via the picker — just pass them through
      await updateMyProfile({
        title: expertise.trim(),
        bio: aboutMe.trim(),
        category: selectedCategory,
        languages: selectedLanguages,
        introVideoUrl: finalVideoUrl ?? undefined,
        media: mediaItems,
      });

      toastSuccess('Profile Updated', 'Your profile has been successfully updated.');
      router.push('/video-chat-dashboard');
    } catch (err: any) {
      toastError('Failed to save', err?.message ?? 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // ── Loading / error states ──────────────────────────────────────────────
  if (pageLoading) {
    return (
      <div className="max-w-2xl mx-auto flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground text-sm">Loading your profile...</p>
      </div>
    );
  }

  if (pageError === 'no-profile') {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            You don&apos;t have a talent profile yet. Please set up your profile first from{' '}
            <span
              className="underline cursor-pointer font-medium"
              onClick={() => router.push('/manage-schedule')}
            >
              Manage Schedule
            </span>
            .
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{pageError}</AlertDescription>
        </Alert>
        <Button className="mt-4" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => router.push('/video-chat-dashboard')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        <h1 className="text-3xl font-bold">Edit About Me</h1>
        <p className="text-muted-foreground mt-2">
          Update your bio, intro video, and media gallery on your Talent profile.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Title / Expertise */}
          <div className="space-y-2">
            <Label htmlFor="expertise">Title / Expertise</Label>
            <Input
              id="expertise"
              value={expertise}
              onChange={e => {
                if (e.target.value.length <= 60) setExpertise(e.target.value);
              }}
              placeholder="e.g. Marketing Strategist & Brand Consultant"
            />
            <p
              className={`text-xs ${expertise.length > 50 ? 'text-orange-500' : 'text-muted-foreground'}`}
            >
              {expertise.length}/60 characters
            </p>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Category</Label>
            <p className="text-xs text-muted-foreground">
              Select the category you&apos;ll be listed under on Discover Talent
            </p>
            <div className="flex flex-wrap gap-2">
              {categoryData.map(category => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-all ${
                    selectedCategory === category.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80'
                  }`}
                >
                  <span>{category.emoji}</span>
                  <span>{category.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div className="space-y-2">
            <Label>Languages</Label>
            <p className="text-xs text-muted-foreground">Select the languages you speak</p>
            <div className="flex flex-wrap gap-2">
              {languageOptions.map(language => (
                <button
                  key={language}
                  type="button"
                  onClick={() => toggleLanguage(language)}
                  className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                    selectedLanguages.includes(language)
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80'
                  }`}
                >
                  {language}
                </button>
              ))}
            </div>
            {selectedLanguages.length === 0 && (
              <p className="text-xs text-orange-500">Please select at least one language</p>
            )}
          </div>

          {/* About Me */}
          <div className="space-y-2">
            <Label htmlFor="aboutMe">About Me</Label>
            <Textarea
              id="aboutMe"
              value={aboutMe}
              onChange={e => {
                if (e.target.value.length <= 1300) setAboutMe(e.target.value);
              }}
              placeholder="Tell people about yourself..."
              className="min-h-[150px]"
            />
            <p
              className={`text-xs ${aboutMe.length > 1200 ? 'text-orange-500' : 'text-muted-foreground'}`}
            >
              {aboutMe.length}/1,300 characters
            </p>
          </div>

          {/* Intro Video */}
          <div className="space-y-2">
            <Label>Intro Video</Label>
            <p className="text-xs text-muted-foreground">
              Upload a short video introducing yourself (max 50MB)
            </p>
            {introVideoPreview ? (
              <div className="relative rounded-lg overflow-hidden border">
                <video src={introVideoPreview} className="w-full h-48 object-cover" controls />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 h-8 w-8"
                  onClick={handleRemoveVideo}
                  disabled={saving}
                >
                  <X className="h-4 w-4" />
                </Button>
                {pendingVideoFile && (
                  <div className="absolute bottom-2 left-2 bg-background/80 text-xs px-2 py-1 rounded">
                    New video — will upload on save
                  </div>
                )}
              </div>
            ) : (
              <div
                className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
                onClick={() => !saving && videoInputRef.current?.click()}
              >
                <div className="flex flex-col items-center gap-2">
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                    <Upload className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium">Click to upload video</p>
                  <p className="text-xs text-muted-foreground">MP4, MOV, or WebM</p>
                </div>
              </div>
            )}
            <input
              ref={videoInputRef}
              type="file"
              accept="video/mp4,video/quicktime,video/webm"
              onChange={handleVideoSelect}
              className="hidden"
            />
          </div>

          {/* Media Gallery */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <Label>Media Gallery</Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Up to 5 photos or videos shown on your profile
                </p>
              </div>
              {mediaItems.length < 5 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={saving}
                  onClick={() => setMediaPickerOpen(true)}
                  className="gap-2"
                >
                  <Images className="h-4 w-4" />
                  Add from Library
                </Button>
              )}
            </div>

            {mediaItems.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {mediaItems.map((item, index) => (
                  <div
                    key={index}
                    className="relative rounded-lg overflow-hidden border aspect-square bg-muted"
                  >
                    {item.type === 'video' ? (
                      <>
                        <video src={item.url} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <Film className="h-6 w-6  text-primary dark:text-white drop-shadow" />
                        </div>
                      </>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.url} alt="" className="w-full h-full object-cover" />
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveMediaItem(index)}
                      disabled={saving}
                      className="absolute top-1 right-1 bg-black/60 rounded-full p-0.5  text-primary dark:text-white hover:bg-black/80 transition"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}

                {/* Empty slot hint */}
                {mediaItems.length < 5 && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => setMediaPickerOpen(true)}
                    className="aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-primary/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Upload className="h-5 w-5" />
                    <span className="text-xs">{5 - mediaItems.length} left</span>
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={() => setMediaPickerOpen(true)}
                className="w-full border-2 border-dashed rounded-lg p-6 text-center hover:border-primary/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex flex-col items-center gap-2">
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                    <Images className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium">Add photos or videos</p>
                  <p className="text-xs text-muted-foreground">Choose from your media library</p>
                </div>
              </button>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => router.push('/video-chat-dashboard')}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving || !aboutMe.trim() || selectedLanguages.length === 0}
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  {uploadingVideo ? 'Uploading video...' : 'Saving...'}
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Media Picker Modal */}
      <MediaPickerModal
        open={mediaPickerOpen}
        onOpenChange={setMediaPickerOpen}
        onSelect={handleMediaSelected}
        maxSelection={5 - mediaItems.length}
        allowedTypes={['image', 'video']}
        folder="talent-media"
        mode="select"
      />
    </div>
  );
};

export default EditAboutMe;
