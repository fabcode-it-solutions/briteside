'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useToast } from '@/contexts/ToastContext';
import { Button } from './Button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './Dialog';
import { Input } from './Input';
import { Label } from './Label';
import { MediaEditor } from './MediaEditor';
import MentionInput from '../social/MentionInput';
import {
  Camera,
  ImageIcon,
  VideoIcon,
  Pencil,
  Upload,
  MapPin,
  X,
  Tag,
  Heart,
  MessageCircle,
  Globe,
  Users,
  Lock,
} from 'lucide-react';
import { Badge } from './Badge';
import { Switch } from './Switch';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useUpload } from '@/hooks/useUpload';
import { useAuth } from '@/contexts/AuthContext';
import type { InterestCategory } from '@/types/social';
import { z } from 'zod';

const POST_CATEGORIES = [
  'Sports',
  'Music',
  'Food & Drink',
  'Nightlife',
  'Arts & Culture',
  'Fitness',
  'Travel',
  'Fashion',
  'Tech',
  'Gaming',
  'Outdoors',
  'Wellness',
  'Comedy',
  'Education',
  'Community',
];

const postSchema = z.object({
  caption: z.string().optional(),
  mediaSrc: z.string().nullable(),
  categories: z.array(z.string()).min(1, 'Category is required'),
});

interface CreatePostDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPost?: (data: PostData) => void;
  onSuccess?: (postId: string) => void;
}

interface PostData {
  caption: string;
  media?: {
    type: 'image' | 'video';
    url: string;
  };
  location?: string;
  categories?: string[];
  hideLikes?: boolean;
  disableComments?: boolean;
  visibility?: 'everyone' | 'followers' | 'only_me';
}

export function CreatePostDrawer({ open, onOpenChange, onPost, onSuccess }: CreatePostDrawerProps) {
  const { user } = useAuth();
  const { createPost, getInterestCategories } = useSocialApi();
  const { uploadFiles } = useUpload();
  const toast = useToast();

  const [caption, setCaption] = useState('');
  const [mentionedUserIds, setMentionedUserIds] = useState<string[]>([]);
  const [mediaItems, setMediaItems] = useState<
    Array<{
      id: string;
      type: 'image' | 'video';
      src: string;
      aspectRatio: number;
      saved: boolean;
    }>
  >([]);
  const [currentEditingIndex, setCurrentEditingIndex] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [location, setLocation] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [availableCategories, setAvailableCategories] = useState<InterestCategory[]>([]);
  const [hideLikes, setHideLikes] = useState(false);
  const [disableComments, setDisableComments] = useState(false);
  const [visibility, setVisibility] = useState<'everyone' | 'followers' | 'only_me'>('everyone');
  const [categoryError, setCategoryError] = useState<string>('');

  // Tracks the aspect ratio chosen for the first image so all subsequent images match it
  const [lockedAspectRatio, setLockedAspectRatio] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load available categories dynamically
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const categories = await getInterestCategories();
        setAvailableCategories(categories || []);
      } catch (error) {
        console.error('Failed to load interest categories:', error);
      }
    };

    if (open) {
      loadCategories();
    }
  }, [open, getInterestCategories]);

  const handleCapture = (type: 'image' | 'video') => {
    if (mediaItems.length >= 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }

    if (fileInputRef.current) {
      fileInputRef.current.accept = type === 'image' ? 'image/*' : 'video/*';
      fileInputRef.current.setAttribute('data-type', type);
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (mediaItems.length >= 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }

    setIsUploading(true);
    const type =
      (e.target.getAttribute('data-type') as 'image' | 'video') ||
      (file.type.startsWith('image/') ? 'image' : 'video');

    const reader = new FileReader();
    reader.onload = () => {
      const newItem = {
        id: Date.now().toString(),
        type,
        src: reader.result as string,
        // If a ratio is already locked, pre-apply it to the new item
        aspectRatio: lockedAspectRatio ?? 1,
        saved: false,
      };

      const newIndex = mediaItems.length;
      setMediaItems(prev => [...prev, newItem]);
      setIsUploading(false);

      // Auto-open editor for images
      if (type === 'image') {
        setCurrentEditingIndex(newIndex);
        setIsEditing(true);
      }
    };

    reader.readAsDataURL(file);

    // Reset the input value to allow selecting the same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleEditMedia = (index: number) => {
    if (mediaItems[index]) {
      setCurrentEditingIndex(index);
      setIsEditing(true);
    }
  };

  const handleSaveEdit = (editedMedia: string, selectedAspectRatio?: number) => {
    if (currentEditingIndex !== null) {
      const resolvedRatio =
        selectedAspectRatio ?? mediaItems[currentEditingIndex]?.aspectRatio ?? 1;

      setMediaItems(prev =>
        prev.map((item, index) =>
          index === currentEditingIndex
            ? { ...item, src: editedMedia, aspectRatio: resolvedRatio, saved: true }
            : item
        )
      );

      // Lock the aspect ratio the first time an image is saved
      // so every subsequent image is forced into the same ratio
      if (lockedAspectRatio === null && selectedAspectRatio) {
        setLockedAspectRatio(selectedAspectRatio);
      }

      setCurrentEditingIndex(null);
      setIsEditing(false);
    }
  };

  const handleRemoveMedia = (index: number) => {
    const updated = mediaItems.filter((_, i) => i !== index);
    setMediaItems(updated);

    // If all images are removed, unlock the ratio so the next post starts fresh
    if (updated.length === 0) {
      setLockedAspectRatio(null);
    }
  };

  const handleToggleCategory = (categoryId: string) => {
    setSelectedCategories(prev => {
      if (prev.includes(categoryId)) {
        return [];
      }
      return [categoryId];
    });
    setCategoryError('');
  };

  const handlePost = useCallback(async () => {
    if (selectedCategories.length === 0) {
      setCategoryError('Please select at least 1 category');
      toast.error('Category is required');
      return;
    }

    if (!caption.trim() && mediaItems.length === 0) {
      toast.error('Please add a caption or media');
      return;
    }

    setIsUploading(true);

    try {
      // Upload media if present
      const uploadedUrls: string[] = [];
      const mediaTypes: ('image' | 'video')[] = [];
      const aspectRatios: number[] = [];

      if (mediaItems.length > 0) {
        for (const item of mediaItems) {
          // Convert data URL to File
          const response = await fetch(item.src);
          const blob = await response.blob();
          const file = new File(
            [blob],
            `media-${Date.now()}-${item.id}.${item.type === 'image' ? 'jpg' : 'mp4'}`,
            { type: blob.type }
          );

          const uploadResults = await uploadFiles([file], 'social/posts', user?.id);
          uploadedUrls.push(...uploadResults.map(result => result.url));
          mediaTypes.push(item.type);
          aspectRatios.push(item.aspectRatio);
        }
      }

      const postData = {
        caption: caption.trim() || undefined,
        mediaUrls: uploadedUrls,
        mediaTypes,
        aspectRatios: aspectRatios.length > 0 ? aspectRatios : undefined,
        location: location.trim() || undefined,
        tags: selectedCategories,
        mentionedUserIds: mentionedUserIds.length > 0 ? mentionedUserIds : undefined,
        visibility,
        settings: {
          commentsDisabled: disableComments,
          hideLikes,
        },
      };

      const post = await createPost(postData);

      // Call original onPost callback if provided
      if (onPost) {
        onPost({
          caption,
          ...(mediaItems.length > 0 && {
            media: {
              type: mediaItems[0].type,
              url: mediaItems[0].src,
            },
          }),
          ...(location.trim() && { location: location.trim() }),
          ...(selectedCategories.length > 0 && { categories: selectedCategories }),
          hideLikes,
          disableComments,
          visibility,
        });
      }

      // Call onSuccess callback if provided
      if (onSuccess && post?.id) {
        onSuccess(post.id);
      }

      toast.success('Post created successfully!');
      handleReset();
      onOpenChange(false);
    } catch (error) {
      console.error('Post creation error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create post');
    } finally {
      setIsUploading(false);
    }
  }, [
    caption,
    mediaItems,
    location,
    selectedCategories,
    mentionedUserIds,
    hideLikes,
    disableComments,
    visibility,
    createPost,
    uploadFiles,
    user?.id,
    onPost,
    onSuccess,
    onOpenChange,
  ]);

  const handleReset = () => {
    setCaption('');
    setMentionedUserIds([]);
    setMediaItems([]);
    setCurrentEditingIndex(null);
    setIsUploading(false);
    setLocation('');
    setSelectedCategories([]);
    setCategoryError('');
    setHideLikes(false);
    setDisableComments(false);
    setVisibility('everyone');
    setLockedAspectRatio(null);
  };

  // Ratio is locked for ALL images once the first image ratio has been chosen.
  // 1st image: ratio picker shown (lockedAspectRatio is null)
  // 2nd image onwards: ratio picker hidden, locked ratio auto-applied
  const isRatioLocked = lockedAspectRatio !== null;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl w-full p-0 gap-0 max-h-[95vh] flex flex-col">
          <DialogHeader className="px-4 py-3 border-b">
            <DialogTitle>Create a Post</DialogTitle>
          </DialogHeader>

          <div className="px-4 py-3 overflow-y-auto flex-1">
            <div className="space-y-3">
              {mediaItems.length === 0 ? (
                <>
                  <div className="flex flex-col items-center justify-center h-36 py-2 bg-muted/20 rounded-md border-2 border-dashed border-muted">
                    <Upload className="h-10 w-10 text-muted-foreground mb-3" />
                    <p className="text-muted-foreground mb-1 font-medium text-sm">
                      Upload your content
                    </p>
                    <p className="text-xs text-muted-foreground mb-3 text-center px-4">
                      Choose a photo or video from your device
                    </p>
                    <div className="flex gap-2">
                      <Button onClick={() => handleCapture('image')} variant="outline" size="sm">
                        <ImageIcon className="mr-2 h-4 w-4" />
                        Photo
                      </Button>
                      <Button onClick={() => handleCapture('video')} variant="outline" size="sm">
                        <VideoIcon className="mr-2 h-4 w-4" />
                        Video
                      </Button>
                    </div>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleFileChange}
                    accept="image/*,video/*"
                    multiple={false}
                  />
                </>
              ) : (
                <div className="space-y-3">
                  {/* Ratio lock indicator */}
                  {lockedAspectRatio !== null && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/30 rounded-md px-3 py-1.5">
                      <Lock className="h-3 w-3" />
                      All images are locked to{' '}
                      <span className="font-semibold text-foreground">
                        {lockedAspectRatio === 16 / 9
                          ? '16:9'
                          : lockedAspectRatio === 4 / 3
                            ? '4:3'
                            : lockedAspectRatio === 1
                              ? '1:1'
                              : lockedAspectRatio === 4 / 5
                                ? '4:5'
                                : lockedAspectRatio === 9 / 16
                                  ? '9:16'
                                  : `${lockedAspectRatio.toFixed(2)}:1`}
                      </span>{' '}
                      ratio
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    {mediaItems.map((item, index) => (
                      <div key={item.id} className="relative">
                        <div className="relative aspect-square bg-black rounded-md overflow-hidden">
                          {item.type === 'image' ? (
                            <img
                              src={item.src}
                              alt={`Preview ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <video src={item.src} className="w-full h-full object-cover" muted />
                          )}
                          {!item.saved && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                              <span className=" text-primary dark:text-white text-xs">
                                Not saved
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="absolute top-1 right-1 flex gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => handleEditMedia(index)}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => handleRemoveMedia(index)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {mediaItems.length < 5 && (
                    <>
                      <Button
                        variant="outline"
                        onClick={() => handleCapture('image')}
                        className="w-full"
                        size="sm"
                        disabled={isUploading}
                      >
                        <ImageIcon className="mr-2 h-4 w-4" />
                        {isUploading ? 'Adding...' : `Add More Images (${mediaItems.length}/5)`}
                      </Button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        onChange={handleFileChange}
                        accept="image/*,video/*"
                        multiple={false}
                      />
                    </>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="caption">Caption</Label>
                <div className="relative">
                  <MentionInput
                    value={caption}
                    onChange={setCaption}
                    onMentionedUsersChange={setMentionedUserIds}
                    placeholder="Write a caption for your post... Type @ to tag someone!"
                    maxLength={380}
                    inputMode="textarea"
                    className="w-full bg-background border border-input rounded-xl px-3 py-2 min-h-[80px] max-h-[200px] resize-none text-sm focus-visible:ring-1 focus-visible:ring-ring"
                    showEmojiPicker={true}
                    emojiPickerSide="top"
                    emojiPickerAlign="end"
                  />
                </div>
                <div className="text-xs text-muted-foreground text-right">
                  <span
                    className={
                      caption.length > 350
                        ? 'text-orange-500'
                        : caption.length === 380
                          ? 'text-red-500'
                          : ''
                    }
                  >
                    {caption.length}/380
                  </span>
                </div>
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  Location
                </Label>
                <div className="relative">
                  <Input
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    placeholder="Add a location..."
                    className="pr-8"
                  />
                  {location && (
                    <button
                      onClick={() => setLocation('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  <Tag className="h-4 w-4" />
                  Category
                  <span className="text-xs text-destructive font-normal">*</span>
                  {selectedCategories.length === 0 && (
                    <span className="text-xs text-muted-foreground font-normal ml-1">
                      — Select a category for your post
                    </span>
                  )}
                </Label>
                <div className="flex flex-wrap gap-1.5">
                  {availableCategories.length > 0 ? (
                    availableCategories.map(cat => {
                      const isSelected = selectedCategories.includes(cat.id);
                      return (
                        <Badge
                          key={cat.id}
                          variant={isSelected ? 'default' : 'outline'}
                          className={`cursor-pointer text-xs transition-colors hover:bg-primary/20 ${isSelected ? 'bg-primary text-primary-foreground' : ''}`}
                          onClick={() => handleToggleCategory(cat.id)}
                        >
                          {cat.name}
                          {isSelected && <X className="h-3 w-3 ml-1" />}
                        </Badge>
                      );
                    })
                  ) : (
                    <p className="text-xs text-muted-foreground">Loading categories...</p>
                  )}
                </div>
                {categoryError && (
                  <p className="text-sm text-destructive flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-destructive"></span>
                    {categoryError}
                  </p>
                )}
              </div>

              {/* Visibility */}
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  <Globe className="h-4 w-4" />
                  Who can see this post
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    {
                      value: 'everyone' as const,
                      label: 'Everyone',
                      icon: Globe,
                      desc: 'Anyone on the platform',
                    },
                    {
                      value: 'followers' as const,
                      label: 'Followers',
                      icon: Users,
                      desc: 'Only your followers',
                    },
                    {
                      value: 'only_me' as const,
                      label: 'Only Me',
                      icon: Lock,
                      desc: 'Private to you',
                    },
                  ].map(({ value, label, icon: Icon, desc }) => (
                    <button
                      key={value}
                      onClick={() => setVisibility(value)}
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all text-center ${
                        visibility === value
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-muted-foreground/30'
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 ${visibility === value ? 'text-primary' : 'text-muted-foreground'}`}
                      />
                      <span
                        className={`text-xs font-semibold ${visibility === value ? 'text-primary' : 'text-foreground'}`}
                      >
                        {label}
                      </span>
                      <span className="text-[10px] text-muted-foreground leading-tight">
                        {desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Post Settings */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-muted-foreground" />
                    <Label className="text-sm">Hide like count</Label>
                  </div>
                  <Switch checked={hideLikes} onCheckedChange={setHideLikes} />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-muted-foreground" />
                    <Label className="text-sm">Turn off commenting</Label>
                  </div>
                  <Switch checked={disableComments} onCheckedChange={setDisableComments} />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="px-4 py-3 border-t gap-2 sm:gap-2 flex-shrink-0">
            <Button onClick={handlePost} disabled={isUploading} className="flex-1">
              {isUploading ? 'Uploading...' : 'Share Post'}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                handleReset();
                onOpenChange(false);
              }}
              className="flex-1"
            >
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {isEditing && currentEditingIndex !== null && mediaItems[currentEditingIndex] && (
        <MediaEditor
          open={isEditing}
          onClose={() => {
            setIsEditing(false);
            setCurrentEditingIndex(null);
          }}
          mediaType={mediaItems[currentEditingIndex].type}
          mediaSrc={mediaItems[currentEditingIndex].src}
          onSave={handleSaveEdit}
          // Always pass the locked ratio as the initial ratio so the crop frame
          // starts at the correct size even before the user touches anything.
          initialAspectRatio={lockedAspectRatio ?? mediaItems[currentEditingIndex].aspectRatio}
          // Hide the ratio picker for every image after the first saved one.
          ratioLocked={isRatioLocked}
        />
      )}
    </>
  );
}
