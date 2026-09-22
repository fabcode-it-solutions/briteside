'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import FileDropzone from '@/components/ui/FileDropzone';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useUpload } from '@/hooks/useUpload';
import { useToast } from '@/contexts/ToastContext';

export default function CreateStoryForm() {
  const { createStory } = useSocialApi();
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { uploadFile } = useUpload();
  const { success: showSuccessToast, error: showErrorToast } = useToast();

  const handleFileChange = (f: File | null) => {
    if (!f) {
      setFile(null);
      setPreview(null);
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      showErrorToast('No Media', 'Please select an image or video to upload.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await uploadFile(file, 'social');
      const uploadedUrl = result?.url;
      if (!uploadedUrl) throw new Error('Upload failed to return a url');

      const mediaType = file.type.startsWith('video') ? 'video' : 'image';
      await createStory({ mediaUrl: uploadedUrl, mediaType, caption: caption || undefined });

      showSuccessToast('Story Posted', 'Your story has been posted successfully.');
      // Redirect back to social page; Stories will refresh on mount
      router.push('/feed');
    } catch (err) {
      console.error('Create story failed:', err);
      const message = err instanceof Error ? err.message : String(err);
      showErrorToast('Failed to Post Story', message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 bg-card rounded-md">
      <div>
        <label className="block text-sm font-medium mb-1">Media</label>

        <FileDropzone onFileChange={handleFileChange} accept="image/*,video/*" />

        {preview && (
          <div className="mt-3 relative">
            {file?.type.startsWith('video') ? (
              <video src={preview} className="w-full rounded-md" controls />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="preview" className="w-full rounded-md object-cover" />
            )}

            <button
              type="button"
              onClick={() => handleFileChange(null)}
              className="absolute right-2 top-2 rounded-full bg-black/60  text-primary dark:text-white p-1 px-2"
              aria-label="Remove media"
            >
              ×
            </button>

            <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
              <div className="truncate">{file?.name}</div>
              <div>{((file?.size ?? 0) / (1024 * 1024)).toFixed(1)} MB</div>
            </div>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Caption (optional)</label>
        <textarea
          value={caption}
          onChange={e => setCaption(e.target.value)}
          rows={3}
          className="w-full rounded-md p-2 border bg-transparent"
          placeholder="Say something about your story..."
        />
      </div>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-3 py-1 rounded-md bg-muted"
          disabled={submitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded-md bg-primary  text-primary dark:text-white disabled:opacity-60"
          disabled={submitting || !file}
        >
          {submitting ? 'Posting...' : 'Post Story'}
        </button>
      </div>
    </form>
  );
}
