import { backendAuth } from './auth/backend-auth';
import { createBaseHeaders, createAuthHeaders, createUploadHeaders } from './utils/headers';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3330/api';

// Store for toast callback
let toastCallback: ((message: string, type: string) => void) | null = null;

export const setApiClientToastCallback = (callback: (message: string, type: string) => void) => {
  toastCallback = callback;
};

class ApiClient {
  private pendingRequests = new Map<string, Promise<unknown>>();

  private async getAuthHeaders() {
    const token = backendAuth.getToken();
    return token ? createAuthHeaders(token) : createBaseHeaders();
  }

  async get(endpoint: string, params?: Record<string, string>) {
    const url = new URL(`${API_BASE_URL}${endpoint}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value) url.searchParams.append(key, value);
      });
    }

    const requestKey = `GET:${url.toString()}`;

    if (this.pendingRequests.has(requestKey)) {
      return this.pendingRequests.get(requestKey)!;
    }

    const requestPromise = (async () => {
      try {
        return await this.requestWithRetry(url.toString(), async () => ({
          method: 'GET',
          headers: await this.getAuthHeaders(),
        }));
      } finally {
        this.pendingRequests.delete(requestKey);
      }
    })();

    this.pendingRequests.set(requestKey, requestPromise);
    return requestPromise;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async post(endpoint: string, data?: any) {
    return this.requestWithRetry(`${API_BASE_URL}${endpoint}`, async () => ({
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    }));
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async put(endpoint: string, data?: any) {
    return this.requestWithRetry(`${API_BASE_URL}${endpoint}`, async () => ({
      method: 'PUT',
      headers: await this.getAuthHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    }));
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async patch(endpoint: string, data?: any) {
    return this.requestWithRetry(`${API_BASE_URL}${endpoint}`, async () => ({
      method: 'PATCH',
      headers: await this.getAuthHeaders(),
      body: data ? JSON.stringify(data) : undefined,
    }));
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async delete(endpoint: string, data?: any) {
    return this.requestWithRetry(`${API_BASE_URL}${endpoint}`, async () => ({
      method: 'DELETE',
      headers: await this.getAuthHeaders(),
      body: data !== undefined ? JSON.stringify(data) : undefined,
    }));
  }

  async upload(endpoint: string, formData: FormData) {
    return this.requestWithRetry(`${API_BASE_URL}${endpoint}`, async () => {
      const token = backendAuth.getToken();
      const headers = createUploadHeaders(token || undefined);
      return {
        method: 'POST',
        headers,
        body: formData,
      };
    });
  }

  private async requestWithRetry(url: string, initFactory: () => Promise<RequestInit>) {
    let init = await initFactory();
    let response = await fetch(url, init);

    if (response.status !== 401) {
      return this.handleResponse(response);
    }

    // Attempt to refresh token
    try {
      await backendAuth.refreshAccessToken();
    } catch (err) {
      // refresh failed - redirect handled in backendAuth, show toast and rethrow
      throw err;
    }

    // Retry with new token
    init = await initFactory();
    response = await fetch(url, init);
    return this.handleResponse(response);
  }

  private async handleResponse(response: Response) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let data: any = {};
    try {
      data = await response.json();
    } catch (err) {
      // no JSON body
    }

    if (!response.ok) {
      let errorMessage = data?.error?.message || data?.message || 'Request failed';
      const msg = String(errorMessage || '').toLowerCase();
      if (
        response.status === 413 ||
        msg.includes('file size') ||
        msg.includes('too large') ||
        msg.includes('payload too large')
      ) {
        errorMessage = 'File size too large. Maximum size is 50MB';
      } else if (msg.includes('too many files') || msg.includes('maximum 10')) {
        errorMessage = 'Too many files. Maximum 10 files allowed';
      }
      if (toastCallback) {
        toastCallback(errorMessage, 'error');
      }
      throw new Error(errorMessage);
    }

    return data;
  }
}

export const apiClient = new ApiClient();
