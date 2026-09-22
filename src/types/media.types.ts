export interface MediaFile {
  id: string;
  url: string;
  s3Key: string;
  mediaType: 'image' | 'video' | 'audio' | 'document';
  mimetype: string;
  extension: string;
  size: number;
  folder: string;
  originalName: string;
  properties?: Record<string, string>;
  referenceCount: number;
  createdAt: string;
  lastAccessedAt: string;
  type?: 'image' | 'video' | 'audio' | 'document'; // for backward compatibility, can be derived from mediaType
}

export interface MediaLibraryResponse {
  success: boolean;
  message: string;
  data: {
    files: MediaFile[];
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

export interface FetchMediaParams {
  limit?: number;
  offset?: number;
  mediaType?: 'image' | 'video' | 'audio' | 'document';
  folder?: string;
}
