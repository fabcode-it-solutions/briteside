import { useState, useCallback } from 'react';
import { UploadService } from '@/services/upload.services';

export interface UseImageUploadReturn {
  uploadFile: (file: File, type: 'profile' | 'event' | 'organizer' | 'groups') => Promise<string>;
  uploading: boolean;
  error: string | null;
}

export const useImageUpload = (): UseImageUploadReturn => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadFile = useCallback(
    async (file: File, type: 'profile' | 'event' | 'organizer' | 'groups'): Promise<string> => {
      try {
        setUploading(true);
        setError(null);
        const result = await UploadService.uploadFile(file);
        return result.url;
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Upload failed';
        setError(errorMessage);
        throw new Error(errorMessage);
      } finally {
        setUploading(false);
      }
    },
    []
  );

  return {
    uploadFile,
    uploading,
    error,
  };
};
