'use client';

import { useState, useCallback, useEffect } from 'react';
import { Camera, Image as ImageIcon, MapPin, X, Plus } from 'lucide-react';
import { Drawer, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from '../ui/Drawer';
import { Button } from '../ui/Button';
import { Label } from '../ui/Label';
import { Textarea } from '../ui/TextArea';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useUpload } from '@/hooks/useUpload';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from './LoadingSpinner';
import TagInput from './TagInput';
import type { CreatePostData, InterestCategory } from '@/types/social';
import Image from 'next/image';
import { ImageCropper } from './ImageCropper';

interface CreatePostDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (postId: string) => void;
}

export function CreatePostDrawer({ open, onOpenChange, onSuccess }: CreatePostDrawerProps) {
  const { user } = useAuth();
  const { createPost, getInterestCategories } = useSocialApi();
  const { uploadFiles } = useUpload();

  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [availableTags, setAvailableTags] = useState<InterestCategory[]>([]);
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cropImageUrl, setCropImageUrl] = useState<string | null>(null);
  const [cropImageIndex, setCropImageIndex] = useState<number | null>(null);
  const [imageCropQueue, setImageCropQueue] = useState<File[]>([]);

  // Load available tags
  useEffect(() => {
    const loadTags = async () => {
      try {
        const response = await getInterestCategories();
        setAvailableTags(response.categories || []);
      } catch (error) {
        console.error('Failed to load interest categories:', error);
      }
    };

    if (open) {
      loadTags();
    }
  }, [open, getInterestCategories]);

  // Cleanup object URLs on unmount only
  useEffect(() => {
    const urls = mediaUrls;
    return () => {
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  const handleFileSelect = useCallback(
    (files: FileList | null) => {
      if (!files) return;

      const newFiles = Array.from(files).slice(0, 10 - mediaFiles.length);
      const imageFiles = newFiles.filter(f => f.type.startsWith('image/'));
      const videoFiles = newFiles.filter(f => f.type.startsWith('video/'));

      // Add videos directly
      const videoUrls: string[] = [];
      videoFiles.forEach(file => {
        const url = URL.createObjectURL(file);
        videoUrls.push(url);
      });
      setMediaFiles(prev => [...prev, ...videoFiles]);
      setMediaUrls(prev => [...prev, ...videoUrls]);

      // Queue all images for cropping
      if (imageFiles.length > 0) {
        setImageCropQueue(imageFiles);
      }
    },
    [mediaFiles.length]
  );

  // Process crop queue
  useEffect(() => {
    if (imageCropQueue.length > 0 && !cropImageUrl) {
      const nextImage = imageCropQueue[0];
      const url = URL.createObjectURL(nextImage);
      setCropImageUrl(url);
      setCropImageIndex(mediaFiles.length);
    }
  }, [imageCropQueue, cropImageUrl, mediaFiles.length]);

  const handleCropComplete = useCallback(
    (croppedBlob: Blob) => {
      const file = new File([croppedBlob], `cropped-${Date.now()}.jpg`, { type: 'image/jpeg' });
      const url = URL.createObjectURL(file);

      setMediaFiles(prev => [...prev, file]);
      setMediaUrls(prev => [...prev, url]);

      // Only revoke the temporary crop URL, not the stored media URLs
      if (cropImageUrl) {
        URL.revokeObjectURL(cropImageUrl);
        setCropImageUrl(null);
      }
      setCropImageIndex(null);

      // Remove processed image from queue
      setImageCropQueue(prev => prev.slice(1));
    },
    [cropImageUrl]
  );

  const handleCropCancel = useCallback(() => {
    if (cropImageUrl) URL.revokeObjectURL(cropImageUrl);
    setCropImageUrl(null);
    setCropImageIndex(null);
    // Clear entire queue on cancel
    setImageCropQueue([]);
  }, [cropImageUrl]);

  const handleSkipCrop = useCallback(
    (originalBlob: Blob) => {
      const file = new File([originalBlob], `image-${Date.now()}.jpg`, { type: 'image/jpeg' });
      const url = URL.createObjectURL(file);

      setMediaFiles(prev => [...prev, file]);
      setMediaUrls(prev => [...prev, url]);

      if (cropImageUrl) {
        URL.revokeObjectURL(cropImageUrl);
        setCropImageUrl(null);
      }
      setCropImageIndex(null);

      setImageCropQueue(prev => prev.slice(1));
    },
    [cropImageUrl]
  );

  const removeMedia = useCallback(
    (index: number) => {
      URL.revokeObjectURL(mediaUrls[index]);
      setMediaFiles(prev => prev.filter((_, i) => i !== index));
      setMediaUrls(prev => prev.filter((_, i) => i !== index));
    },
    [mediaUrls]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!caption.trim() && mediaFiles.length === 0) {
        setError('Please add a caption or select at least one image or video');
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Upload media files to S3 (only when media is present)
        let uploadedUrls: string[] = [];
        let mediaTypes: ('image' | 'video')[] = [];

        if (mediaFiles.length > 0) {
          const uploadResults = await uploadFiles(mediaFiles, 'social/posts', user?.id);
          uploadedUrls = uploadResults.map(result => result.url);
          mediaTypes = mediaFiles.map(file => (file.type.startsWith('video/') ? 'video' : 'image'));
        }

        const postData: CreatePostData = {
          caption: caption.trim() || undefined,
          mediaUrls: uploadedUrls,
          mediaTypes,
          location: location.trim() || undefined,
          tags: selectedTags.length > 0 ? selectedTags : undefined,
        };

        const post = await createPost(postData);

        // Clean up and close
        mediaUrls.forEach(url => URL.revokeObjectURL(url));
        handleReset();
        onOpenChange(false);

        if (onSuccess) {
          onSuccess(post?.id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create post');
      } finally {
        setLoading(false);
      }
    },
    [
      mediaFiles,
      caption,
      location,
      selectedTags,
      createPost,
      uploadFiles,
      user?.id,
      mediaUrls,
      onOpenChange,
      onSuccess,
    ]
  );

  const handleReset = () => {
    setCaption('');
    setLocation('');
    setSelectedTags([]);
    mediaUrls.forEach(url => URL.revokeObjectURL(url));
    setMediaFiles([]);
    setMediaUrls([]);
    setError(null);
  };

  const canSubmit = (mediaFiles.length > 0 || caption.trim().length > 0) && !loading;

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent
          className={`max-h-[90vh] ${cropImageUrl ? 'pointer-events-none opacity-0' : ''}`}
        >
          <DrawerHeader className="border-b">
            <DrawerTitle>Create Post</DrawerTitle>
          </DrawerHeader>

          <div className="overflow-y-auto p-4 space-y-4">
            {/* Media Upload Section */}
            <div>
              <Label className="text-sm font-medium mb-2 block">Photos & Videos</Label>

              {mediaUrls.length > 0 ? (
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {mediaUrls.map((url, index) => (
                    <div
                      key={index}
                      className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden"
                    >
                      {mediaFiles[index].type.startsWith('video/') ? (
                        <video src={url} className="w-full h-full object-cover" />
                      ) : (
                        <Image
                          src={url}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-full object-cover"
                          width={200}
                          height={200}
                        />
                      )}
                      <button
                        type="button"
                        aria-label="Remove media"
                        onClick={() => removeMedia(index)}
                        className="absolute top-1 right-1 w-6 h-6 bg-black/60  text-primary dark:text-white rounded-full flex items-center justify-center hover:bg-black/80"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  {mediaUrls.length < 10 && (
                    <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 transition-colors">
                      <Plus className="w-6 h-6 text-gray-400 mb-1" />
                      <span className="text-xs text-gray-500">Add More</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*,video/*"
                        onChange={e => handleFileSelect(e.target.files)}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              ) : (
                <label className="block w-full border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-border  transition-colors">
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="flex items-center space-x-3 mb-3">
                      <ImageIcon className="w-8 h-8 text-muted-foreground" />
                      <Camera className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <p className="text-sm font-medium text-gray-600 mb-1">
                      Select photos and videos
                    </p>
                    <p className="text-xs text-gray-500">or drag and drop</p>
                  </div>
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    onChange={e => handleFileSelect(e.target.files)}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Caption */}
            <div>
              <Label htmlFor="caption" className="text-sm font-medium mb-2 block">
                Caption
              </Label>
              <Textarea
                id="caption"
                value={caption}
                onChange={e => setCaption(e.target.value)}
                placeholder="Write a caption..."
                rows={3}
                className="resize-none text-sm"
                maxLength={2200}
              />
              <div className="text-right text-xs text-gray-500 mt-1">{caption.length}/2200</div>
            </div>

            {/* Location */}
            <div>
              <Label htmlFor="location" className="text-sm font-medium mb-2 block">
                Location
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  id="location"
                  type="text"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="Add location"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Tags */}
            <div>
              <Label className="text-sm font-medium mb-2 block">Tags</Label>
              <TagInput
                selectedTags={selectedTags}
                onTagsChange={setSelectedTags}
                availableTags={availableTags}
                maxTags={5}
                placeholder="Add tags..."
              />
              <p className="text-xs text-gray-500 mt-1">
                Add tags to help people discover your post
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
          </div>

          <DrawerFooter className="border-t pt-4">
            <Button onClick={handleSubmit} disabled={!canSubmit} className="w-full">
              {loading ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Sharing...
                </>
              ) : (
                'Share Post'
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                handleReset();
                onOpenChange(false);
              }}
              disabled={loading}
              className="w-full"
            >
              Cancel
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      {cropImageUrl && (
        <div className="fixed inset-0 z-[10000]">
          <ImageCropper
            imageUrl={cropImageUrl}
            onCropComplete={handleCropComplete}
            onCancel={handleCropCancel}
            onSkipCrop={handleSkipCrop}
          />
        </div>
      )}
    </>
  );
}
