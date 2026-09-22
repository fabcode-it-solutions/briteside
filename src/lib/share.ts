/**
 * Share utility functions
 * Provides reusable logic for sharing content across different platforms
 */

import { SharePlatform } from '@/types/share';

/**
 * Build a share URL for a specific social platform
 * @param platform - The social platform to share to
 * @param url - The URL to share
 * @param text - Optional text/description to include
 * @returns The formatted share URL for the platform
 */
export function buildShareUrl(
  platform: Exclude<SharePlatform, 'copy' | 'native'>,
  url: string,
  text?: string
): string {
  const encodedUrl = encodeURIComponent(url);
  const encodedText = text ? encodeURIComponent(text) : '';

  switch (platform) {
    case 'facebook':
      return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;

    case 'twitter':
      return text
        ? `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`
        : `https://twitter.com/intent/tweet?url=${encodedUrl}`;

    case 'whatsapp':
      return text
        ? `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`
        : `https://wa.me/?text=${encodedUrl}`;

    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }
}

/**
 * Copy text to clipboard with proper error handling
 * @param text - The text to copy
 * @returns Promise that resolves when copy is successful
 * @throws Error if clipboard access fails
 */
export async function copyToClipboard(text: string): Promise<void> {
  // Check if clipboard API is available (SSR guard)
  if (typeof navigator === 'undefined' || !navigator.clipboard) {
    throw new Error('Clipboard API not available');
  }

  try {
    await navigator.clipboard.writeText(text);
  } catch (error) {
    // Fallback for older browsers or permission issues
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      document.execCommand('copy');
      textArea.remove();
    } catch (fallbackError) {
      textArea.remove();
      throw new Error('Failed to copy to clipboard');
    }
  }
}

/**
 * Open a share URL in a new popup window
 * @param url - The share URL to open
 * @param windowName - Optional name for the popup window
 */
export function openShareWindow(url: string, windowName: string = 'share'): void {
  if (typeof window === 'undefined') {
    return;
  }

  const width = 600;
  const height = 400;
  const left = window.screen.width / 2 - width / 2;
  const top = window.screen.height / 2 - height / 2;

  window.open(
    url,
    windowName,
    `width=${width},height=${height},left=${left},top=${top},toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes`
  );
}

/**
 * Check if native Web Share API is available
 * @returns true if navigator.share is available
 */
export function isNativeShareAvailable(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.share !== 'undefined';
}

/**
 * Trigger native Web Share API
 * @param config - Share configuration with url, title, text
 * @returns Promise that resolves when share is complete
 * @throws Error if native share fails or is not available
 */
export async function triggerNativeShare(config: {
  url: string;
  title?: string;
  text?: string;
}): Promise<void> {
  if (!isNativeShareAvailable()) {
    throw new Error('Native share not available');
  }

  try {
    await navigator.share({
      title: config.title || '',
      text: config.text || '',
      url: config.url,
    });
  } catch (error) {
    // Re-throw non-abort errors
    if ((error as Error).name !== 'AbortError') {
      throw error;
    }
    // Silently handle user cancellation (AbortError)
    throw error;
  }
}

/**
 * Build a shareable URL with origin
 * @param path - The path to share (e.g., /events/123)
 * @returns Full URL with origin, or just the path if window is not available
 */
export function buildFullUrl(path: string): string {
  if (typeof window === 'undefined') {
    return path;
  }

  // Ensure path starts with /
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${window.location.origin}${normalizedPath}`;
}
