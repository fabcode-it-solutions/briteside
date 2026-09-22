import { useCallback, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { MediaLibraryResponse, FetchMediaParams } from '@/types/media.types';

interface UploadResult {
  filename: string;
  originalName: string;
  size: number;
  mimetype: string;
  url: string;
  s3Key: string;
}

export const useUpload = () => {
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(false);
  const [isDeletingFile, setIsDeletingFile] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);

  const uploadFiles = useCallback(
    async (
      files: File[],
      folder: string = 'general',
      entityId?: string
    ): Promise<UploadResult[]> => {
      const formData = new FormData();

      files.forEach(file => {
        formData.append('files', file);
      });

      formData.append('folder', folder);
      if (entityId) {
        formData.append('entityId', entityId);
      }

      const response = await apiClient.upload('/upload/multiple', formData);

      return Array.isArray(response.data) ? response.data : [response.data];
    },
    []
  );

  const uploadFile = useCallback(
    async (file: File, folder: string = 'general', entityId?: string): Promise<UploadResult> => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);
      if (entityId) {
        formData.append('entityId', entityId);
      }

      const response = await apiClient.upload('/upload', formData);

      return response.data;
    },
    []
  );

  const fetchMyFiles = useCallback(
    async (params: FetchMediaParams = {}): Promise<MediaLibraryResponse['data']> => {
      setIsLoadingLibrary(true);
      setLibraryError(null);

      try {
        const queryParams: Record<string, string> = {};

        if (params.limit !== undefined) queryParams.limit = params.limit.toString();
        if (params.offset !== undefined) queryParams.offset = params.offset.toString();
        if (params.mediaType) queryParams.mediaType = params.mediaType;

        const response = await apiClient.get('/upload/my-files', queryParams);

        // apiClient returns the parsed server response ( { success, message, data } )
        // prefer the `data` payload but fall back defensively if shape differs
        return response.data ?? response;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch media files';
        setLibraryError(errorMessage);
        throw error;
      } finally {
        setIsLoadingLibrary(false);
      }
    },
    []
  );

  const deleteFile = useCallback(async (id: string): Promise<void> => {
    setIsDeletingFile(true);
    setLibraryError(null);

    try {
      await apiClient.delete(`/upload/${id}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete file';
      setLibraryError(errorMessage);
      throw error;
    } finally {
      setIsDeletingFile(false);
    }
  }, []);

  const refreshLibrary = useCallback(() => {
    setLibraryError(null);
  }, []);

  return {
    uploadFile,
    uploadFiles,
    fetchMyFiles,
    deleteFile,
    refreshLibrary,
    isLoadingLibrary,
    isDeletingFile,
    libraryError,
  };
};
