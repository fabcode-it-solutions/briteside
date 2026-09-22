'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Image as ImageIcon, MapPin, X, Plus } from 'lucide-react';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useUpload } from '@/hooks/useUpload';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/social/LoadingSpinner';
import TagInput from '@/components/social/TagInput';
import type { CreatePostData, InterestCategory } from '@/types/social';
import Image from 'next/image';

const CreatePostPage = React.memo(() => {
  const router = useRouter();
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

  const handleFileSelect = useCallback(
    (files: FileList | null) => {
      if (!files) return;

      const newFiles = Array.from(files).slice(0, 10 - mediaFiles.length);
      const newUrls: string[] = [];

      newFiles.forEach(file => {
        const url = URL.createObjectURL(file);
        newUrls.push(url);
      });

      setMediaFiles(prev => [...prev, ...newFiles]);
      setMediaUrls(prev => [...prev, ...newUrls]);
    },
    [mediaFiles.length]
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

      if (mediaFiles.length === 0) {
        setError('Please select at least one image or video');
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Upload media files to S3
        const uploadResults = await uploadFiles(mediaFiles, 'social/posts', user?.id);

        const uploadedUrls = uploadResults.map(result => result.url);
        const mediaTypes = mediaFiles.map(file =>
          file.type.startsWith('video/') ? ('video' as const) : ('image' as const)
        );

        const postData: CreatePostData = {
          caption: caption.trim() || undefined,
          mediaUrls: uploadedUrls,
          mediaTypes,
          location: location.trim() || undefined,
          tags: selectedTags.length > 0 ? selectedTags : undefined,
        };

        await createPost(postData);

        // Clean up object URLs
        mediaUrls.forEach(url => URL.revokeObjectURL(url));

        router.push('/social');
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
      router,
      uploadFiles,
      user?.id,
      mediaUrls,
    ]
  );

  const canSubmit = useMemo(() => mediaFiles.length > 0 && !loading, [mediaFiles.length, loading]);

  // Load available tags on mount
  useEffect(() => {
    const loadTags = async () => {
      try {
        const response = await getInterestCategories();
        setAvailableTags(response.categories || []);
      } catch (error) {
        console.error('Failed to load interest categories:', error);
      }
    };

    loadTags();
  }, [getInterestCategories]);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      mediaUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [mediaUrls]);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-sm border border-input">
          <div className="flex items-center justify-between p-6 border-b border-input">
            <button
              onClick={() => router.back()}
              aria-label="Go back"
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-semibold">CreatPost</h1>
            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                canSubmit
                  ? 'bg-blue-600  text-primary dark:text-white hover:bg-blue-700'
                  : 'bg-gray-200 text-gray-400 !cursor-not-allowed'
              }`}
            >
              {loading ? <LoadingSpinner size="sm" /> : 'Share'}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Photos & Videos
              </label>

              {mediaUrls.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 mb-4">
                  {mediaUrls.map((url, index) => (
                    <div
                      key={index}
                      className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden"
                    >
                      {mediaFiles[index].type.startsWith('video/') ? (
                        <video src={url} className="w-full h-full object-cover" controls />
                      ) : (
                        <Image
                          src={url}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-full object-cover"
                          width={800}
                          height={800}
                        />
                      )}
                      <button
                        type="button"
                        aria-label="Remove media"
                        onClick={() => removeMedia(index)}
                        className="absolute top-2 right-2 w-6 h-6 bg-black/50  text-primary dark:text-white rounded-full flex items-center justify-center hover:bg-black/70 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  {mediaUrls.length < 10 && (
                    <label className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-gray-400 transition-colors">
                      <Plus className="w-8 h-8 text-gray-400 mb-2" />
                      <span className="text-sm text-gray-500">Add More</span>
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
                <label className="block w-full aspect-video border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 transition-colors">
                  <div className="flex flex-col items-center justify-center h-full">
                    <div className="flex items-center space-x-4 mb-4">
                      <ImageIcon className="w-12 h-12 text-gray-400" />
                      <Camera className="w-12 h-12 text-gray-400" />
                    </div>
                    <p className="text-lg font-medium text-gray-600 mb-2">
                      Select photos and videos
                    </p>
                    <p className="text-sm text-gray-500">or drag and drop them here</p>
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

            <div>
              <label htmlFor="caption" className="block text-sm font-medium text-gray-700 mb-2">
                Caption
              </label>
              <textarea
                id="caption"
                value={caption}
                onChange={e => setCaption(e.target.value)}
                placeholder="Write a caption..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                maxLength={2200}
              />
              <div className="text-right text-sm text-gray-500 mt-1">{caption.length}/2200</div>
            </div>

            <div>
              <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  id="location"
                  type="text"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="Add location"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
              <TagInput
                selectedTags={selectedTags}
                onTagsChange={setSelectedTags}
                availableTags={availableTags}
                maxTags={5}
                placeholder="Add tags to help people discover your post..."
              />
              <p className="text-xs text-gray-500 mt-1">
                Add relevant tags to help others discover your content
              </p>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
});

CreatePostPage.displayName = 'CreatePostPage';

export default CreatePostPage;
