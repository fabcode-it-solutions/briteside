import { apiClient } from '@/lib/api-client';

export class UploadService {
  static async uploadFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.upload('/upload', formData);
    return response.data;
  }
}
