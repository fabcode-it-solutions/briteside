'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Share2, Copy, Facebook, Twitter, MessageCircle } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import { Button } from '@/components/ui/Button';

interface EventShareButtonProps {
  eventSlug?: string;
  eventTitle: string;
  eventUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal';
}

const EventShareButton = React.memo<EventShareButtonProps>(
  ({ eventSlug, eventTitle, eventUrl, size = 'md', variant = 'default' }) => {
    const { success } = useToast();
    console.log(eventSlug, 'eventSlug');
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // const shareUrl = eventUrl || `${window.location.origin}/events/${eventSlug}`;
    const shareUrl =
      eventUrl ||
      (typeof window !== 'undefined' ? `${window.location.origin}/events/${eventSlug}` : '');
    const shareText = `Check out this event: ${eventTitle}`;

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

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
          setShowDropdown(false);
        }
      };

      if (showDropdown) {
        document.addEventListener('mousedown', handleClickOutside);
      }

      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, [showDropdown]);

    const handleCopyLink = async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
        success('Link Copied', 'Event link copied to clipboard');
        setShowDropdown(false);
      } catch (error) {
        console.error('Failed to copy link:', error);
      }
    };

    const handleSocialShare = (platform: string) => {
      let url = '';

      switch (platform) {
        case 'facebook':
          url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
          break;
        case 'twitter':
          url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
          break;
        case 'whatsapp':
          url = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
          break;
      }

      if (url) {
        window.open(url, '_blank', 'width=600,height=400');
        setShowDropdown(false);
      }
    };

    if (variant === 'minimal') {
      return (
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className={`
            inline-flex items-center gap-1 text-gray-500 hover:text-gray-700 
            transition-colors duration-200 cursor-pointer
            ${sizeClasses[size]}
          `}
            aria-label="Share event"
          >
            <Share2 className={iconSizes[size]} />
            <span className="font-medium">Share</span>
          </button>

          {showDropdown && (
            <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-input py-2 z-50">
              <button
                onClick={handleCopyLink}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-3"
              >
                <Copy className="w-4 h-4" />
                Copy Link
              </button>
              <button
                onClick={() => handleSocialShare('facebook')}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-3"
              >
                <Facebook className="w-4 h-4" />
                Facebook
              </button>
              <button
                onClick={() => handleSocialShare('twitter')}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-3"
              >
                <Twitter className="w-4 h-4" />
                Twitter
              </button>
              <button
                onClick={() => handleSocialShare('whatsapp')}
                className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-3"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </button>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="relative" ref={dropdownRef}>
        <Button
          onClick={() => setShowDropdown(!showDropdown)}
          variant="outline"
          aria-label="Share event"
        >
          <Share2 className={iconSizes[size]} />
          <span className="font-medium">Share</span>
        </Button>

        {showDropdown && (
          <div className="absolute top-full right-0 mt-2 w-48 bg-background rounded-lg shadow-lg border border-input py-2 z-50">
            <button
              onClick={handleCopyLink}
              className="w-full px-4 py-2 text-left hover:bg-accent flex items-center gap-3"
            >
              <Copy className="w-4 h-4" />
              Copy Link
            </button>
            <button
              onClick={() => handleSocialShare('facebook')}
              className="w-full px-4 py-2 text-left hover:bg-accent flex items-center gap-3"
            >
              <Facebook className="w-4 h-4" />
              Facebook
            </button>
            <button
              onClick={() => handleSocialShare('twitter')}
              className="w-full px-4 py-2 text-left hover:bg-accent flex items-center gap-3"
            >
              <Twitter className="w-4 h-4" />
              Twitter
            </button>
            <button
              onClick={() => handleSocialShare('whatsapp')}
              className="w-full px-4 py-2 text-left hover:bg-accent  flex items-center gap-3"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </button>
          </div>
        )}
      </div>
    );
  }
);

EventShareButton.displayName = 'EventShareButton';

export default EventShareButton;
