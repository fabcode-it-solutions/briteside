/**
 * Share-related TypeScript types and interfaces
 */

/**
 * Supported share platforms
 */
export type SharePlatform = 'facebook' | 'twitter' | 'whatsapp' | 'copy' | 'native';

/**
 * Share configuration interface
 */
export interface ShareConfig {
  /** The URL to share (required) */
  url: string;
  /** Title/headline for the share (optional) */
  title?: string;
  /** Description text for the share (optional) */
  description?: string;
  /** Open Graph image URL for richer shares (optional) */
  image?: string;
}

/**
 * Share callback function type
 * Called after a successful share action
 */
export type ShareCallback = (platform: SharePlatform) => void | Promise<void>;

/**
 * Props for ShareButton component
 */
export interface ShareButtonProps {
  /** The URL to share (required) */
  url: string;
  /** Title/headline for the share (optional) */
  title?: string;
  /** Description text for the share (optional) */
  description?: string;
  /** Open Graph image URL (optional) */
  image?: string;
  /** Visual variant of the button */
  variant?: 'default' | 'minimal';
  /** Size of the button */
  size?: 'sm' | 'md' | 'lg';
  /** Callback fired after successful share */
  onShare?: ShareCallback;
  /** Callback fired on share error */
  onError?: (error: Error, platform: SharePlatform) => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Props for ShareModal component
 */
export interface ShareModalProps {
  /** Whether the modal is open */
  isOpen: boolean;
  /** Callback to close the modal */
  onClose: () => void;
  /** The URL to share (required) */
  url: string;
  /** Title/headline for the share (optional) */
  title?: string;
  /** Description text for the share (optional) */
  description?: string;
  /** Open Graph image URL (optional) */
  image?: string;
  /** Whether to show native share option (default: true if available) */
  showNativeShare?: boolean;
  /** Callback fired after successful share */
  onShare?: ShareCallback;
  /** Callback fired on share error */
  onError?: (error: Error, platform: SharePlatform) => void;
}
