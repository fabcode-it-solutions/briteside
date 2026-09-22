'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { X, Copy, Facebook, Twitter, MessageCircle, Share2 } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import { ShareModalProps, SharePlatform } from '@/types/share';
import {
  buildShareUrl,
  copyToClipboard,
  openShareWindow,
  isNativeShareAvailable,
  triggerNativeShare,
} from '@/lib/share';

/**
 * Universal ShareModal component
 * Full modal with native share support + social platforms
 * Can be used for sharing events, groups, posts, or any other content
 */
const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  url,
  title,
  description,
  showNativeShare = true,
  onShare,
  onError,
}) => {
  const { success, error: showError } = useToast();
  const [isSharing, setIsSharing] = useState(false);

  const shareText = description || title || '';
  const hasNativeShare = showNativeShare && isNativeShareAvailable();

  // Handle escape key and lock body scroll
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const handleCopyLink = useCallback(async () => {
    try {
      await copyToClipboard(url);
      success('Link Copied', 'Link copied to clipboard');
      onClose();

      if (onShare) {
        await onShare('copy');
      }
    } catch (err) {
      console.error('Failed to copy link:', err);
      showError('Copy Failed', 'Failed to copy link to clipboard');

      if (onError) {
        onError(err as Error, 'copy');
      }
    }
  }, [url, success, showError, onClose, onShare, onError]);

  const handleSocialShare = useCallback(
    async (platform: 'facebook' | 'twitter' | 'whatsapp') => {
      try {
        setIsSharing(true);
        const shareUrl = buildShareUrl(platform, url, shareText);

        if (onShare) {
          await onShare(platform);
        }

        openShareWindow(shareUrl, `share-${platform}`);
        success('Shared', `Shared successfully on ${platform}`);
        onClose();
      } catch (err) {
        console.error(`Failed to share on ${platform}:`, err);
        showError('Share Failed', `Failed to share on ${platform}. Please try again.`);

        if (onError) {
          onError(err as Error, platform);
        }
      } finally {
        setIsSharing(false);
      }
    },
    [url, shareText, onShare, success, showError, onClose, onError]
  );

  const handleNativeShare = useCallback(async () => {
    try {
      setIsSharing(true);

      await triggerNativeShare({
        url,
        title: title || '',
        text: shareText,
      });

      if (onShare) {
        await onShare('native');
      }

      success('Shared', 'Shared successfully');
      onClose();
    } catch (err) {
      // Only show error if not user cancellation
      if ((err as Error).name !== 'AbortError') {
        console.error('Failed to share:', err);
        showError('Share Failed', 'Failed to share. Please try again.');

        if (onError) {
          onError(err as Error, 'native');
        }
      }
    } finally {
      setIsSharing(false);
    }
  }, [url, title, shareText, onShare, success, showError, onClose, onError]);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose]
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-input dark:border-gray-700">
          <h2
            id="share-modal-title"
            className="text-lg font-semibold text-gray-900 dark:text-gray-100"
          >
            Share
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Share Options */}
        <div className="p-2">
          {/* Native Share (if available) */}
          {hasNativeShare && (
            <button
              onClick={handleNativeShare}
              disabled={isSharing}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg flex items-center gap-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                <Share2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-gray-100">Share via...</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Use device share menu</p>
              </div>
            </button>
          )}

          {/* Copy Link */}
          <button
            onClick={handleCopyLink}
            className="w-full px-4 py-3 text-left hover:bg-gray-50 rounded-lg flex items-center gap-3 transition-colors"
          >
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Copy className="w-5 h-5 text-gray-700" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Copy Link</p>
              <p className="text-sm text-gray-500">Copy link to clipboard</p>
            </div>
          </button>

          {/* Facebook */}
          <button
            onClick={() => handleSocialShare('facebook')}
            disabled={isSharing}
            className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg flex items-center gap-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
              <Facebook className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-gray-900 dark:text-gray-100">Facebook</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Share on Facebook</p>
            </div>
          </button>

          {/* Twitter */}
          <button
            onClick={() => handleSocialShare('twitter')}
            disabled={isSharing}
            className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg flex items-center gap-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-10 h-10 bg-sky-500 rounded-full flex items-center justify-center flex-shrink-0">
              <Twitter className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-gray-900 dark:text-gray-100">Twitter</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Share on Twitter</p>
            </div>
          </button>

          {/* WhatsApp */}
          <button
            onClick={() => handleSocialShare('whatsapp')}
            disabled={isSharing}
            className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg flex items-center gap-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-gray-900 dark:text-gray-100">WhatsApp</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Share on WhatsApp</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
