'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Share2, Copy, Facebook, Twitter, MessageCircle } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import { ShareButtonProps } from '@/types/share';
import {
  buildShareUrl,
  copyToClipboard,
  openShareWindow,
  isNativeShareAvailable,
  triggerNativeShare,
} from '@/lib/share';

const ShareButton = React.memo<ShareButtonProps>(
  ({
    url,
    title,
    description,
    variant = 'default',
    size = 'md',
    onShare,
    onError,
    className = '',
  }) => {
    const { success, error: showError } = useToast();
    const [showDropdown, setShowDropdown] = useState(false);
    const [isSharing, setIsSharing] = useState(false);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
    const dropdownRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const hasNativeShare = isNativeShareAvailable();

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target as Node) &&
          buttonRef.current &&
          !buttonRef.current.contains(event.target as Node)
        ) {
          setShowDropdown(false);
        }
      };

      const updatePosition = () => {
        if (buttonRef.current && showDropdown) {
          const rect = buttonRef.current.getBoundingClientRect();
          setDropdownPosition({
            top: rect.bottom + window.scrollY + 8,
            left: rect.right + window.scrollX - 192, // 192px = w-48
          });
        }
      };

      if (showDropdown) {
        updatePosition();
        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('scroll', updatePosition, true);
        window.addEventListener('resize', updatePosition);
      }

      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        window.removeEventListener('scroll', updatePosition, true);
        window.removeEventListener('resize', updatePosition);
      };
    }, [showDropdown]);

    const sizeClasses = {
      sm: 'p-1.5 text-sm',
      md: 'p-2 text-base',
      lg: 'p-3 text-lg',
    };

    const iconSizes = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6',
    };

    const shareText = description || title || '';

    const handleNativeShare = useCallback(async () => {
      try {
        setIsSharing(true);
        await triggerNativeShare({
          url,
          title: title || '',
          text: shareText,
        });

        success('Shared', 'Shared successfully');
        setShowDropdown(false);

        if (onShare) await onShare('native');
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.error('Failed to share:', error);
          showError('Share Failed', 'Failed to share. Please try again.');
          if (onError) onError(error as Error, 'native');
        }
      } finally {
        setIsSharing(false);
      }
    }, [url, title, shareText, success, showError, onShare, onError]);
    console.log(url, 'url');
    const handleCopyLink = useCallback(async () => {
      try {
        await copyToClipboard(url);
        success('Link Copied', 'Link copied to clipboard');
        setShowDropdown(false);
        if (onShare) await onShare('copy');
      } catch (error) {
        console.error('Failed to copy link:', error);
        showError('Copy Failed', 'Failed to copy link to clipboard');
        if (onError) onError(error as Error, 'copy');
      }
    }, [url, success, showError, onShare, onError]);

    const handleSocialShare = useCallback(
      async (platform: 'facebook' | 'twitter' | 'whatsapp') => {
        try {
          const shareUrl = buildShareUrl(platform, url, shareText);
          openShareWindow(shareUrl, `share-${platform}`);
          setShowDropdown(false);
          if (onShare) await onShare(platform);
        } catch (error) {
          console.error(`Failed to share on ${platform}:`, error);
          showError('Share Failed', `Failed to share on ${platform}`);
          if (onError) onError(error as Error, platform);
        }
      },
      [url, shareText, onShare, onError, showError]
    );

    const buttonClasses =
      variant === 'minimal'
        ? `inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-200 transition-colors duration-200 cursor-pointer ${sizeClasses[size]} ${className}`
        : `inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-secondary text-zinc-100 hover:bg-secondary/90 transition-all duration-200 cursor-pointer ${sizeClasses[size]} ${className}`;

    return (
      <>
        <button
          ref={buttonRef}
          onClick={() => setShowDropdown(!showDropdown)}
          className={buttonClasses}
          aria-label="Share"
          aria-haspopup="true"
        >
          <Share2 className={iconSizes[size]} />
          <span className="font-medium">Share</span>
        </button>

        {showDropdown &&
          createPortal(
            <div
              ref={dropdownRef}
              className="fixed w-48 bg-zinc-900 rounded-lg shadow-xl border border-zinc-700 py-2 z-[9999]"
              style={{
                top: `${dropdownPosition.top}px`,
                left: `${dropdownPosition.left}px`,
              }}
            >
              {/* Native Share (if available) */}
              {hasNativeShare && (
                <button
                  onClick={handleNativeShare}
                  disabled={isSharing}
                  className="w-full px-4 py-2 text-left hover:bg-zinc-800 flex items-center gap-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="w-5 h-5 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <Share2 className="w-3 h-3 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-zinc-200">Share via...</span>
                </button>
              )}

              {/* Copy Link */}
              <button
                onClick={handleCopyLink}
                className="w-full px-4 py-2 text-left hover:bg-zinc-800 flex items-center gap-3 transition-colors"
              >
                <div className="w-5 h-5 bg-zinc-700 rounded-full flex items-center justify-center flex-shrink-0">
                  <Copy className="w-3 h-3 text-zinc-300" />
                </div>
                <span className="text-sm font-medium text-zinc-200">Copy Link</span>
              </button>

              {/* Facebook */}
              <button
                onClick={() => handleSocialShare('facebook')}
                disabled={isSharing}
                className="w-full px-4 py-2 text-left hover:bg-zinc-800 flex items-center gap-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Facebook className="w-3 h-3 text-primary" />
                </div>
                <span className="text-sm font-medium text-zinc-200">Facebook</span>
              </button>

              {/* Twitter */}
              <button
                onClick={() => handleSocialShare('twitter')}
                disabled={isSharing}
                className="w-full px-4 py-2 text-left hover:bg-zinc-800 flex items-center gap-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="w-5 h-5 bg-sky-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <Twitter className="w-3 h-3 text-primary" />
                </div>
                <span className="text-sm font-medium text-zinc-200">Twitter</span>
              </button>

              {/* WhatsApp */}
              <button
                onClick={() => handleSocialShare('whatsapp')}
                disabled={isSharing}
                className="w-full px-4 py-2 text-left hover:bg-zinc-800 flex items-center gap-3 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-3 h-3 text-primary" />
                </div>
                <span className="text-sm font-medium text-zinc-200">WhatsApp</span>
              </button>
            </div>,
            document.body
          )}
      </>
    );
  }
);

ShareButton.displayName = 'ShareButton';

export default ShareButton;
