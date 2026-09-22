'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Share2, Copy, Facebook, Twitter, MessageCircle } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';

interface TicketShareButtonProps {
  ticketCode: string;
  eventTitle: string;
  ticketUrl?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal';
  onShare?: () => void;
  eventSlug?: string;
}

const TicketShareButton: React.FC<TicketShareButtonProps> = ({
  ticketCode,
  eventTitle,
  ticketUrl,
  eventSlug,
  size = 'md',
  variant = 'default',
  onShare,
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { success, error } = useToast();

  const shareUrl =
    ticketUrl || `${window.location.origin}/events/${eventSlug}/ticket/${ticketCode}`;
  const shareText = `Check out my ticket for ${eventTitle}!`;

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
      success('Link Copied!', 'Ticket link copied to clipboard');
      setShowDropdown(false);
      onShare?.();
    } catch (err) {
      console.error('Failed to copy link:', err);
      error('Copy Failed', 'Failed to copy link to clipboard');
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
      onShare?.();
    }
  };

  if (variant === 'minimal') {
    return (
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className={`
           inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2
            ${sizeClasses[size]}
          `}
          aria-label="Share ticket"
        >
          <Share2 className={iconSizes[size]} />
          <span className="font-medium">Share</span>
        </button>

        {showDropdown && (
          <div className="absolute top-full right-0 mt-2 w-48 bg-background rounded-lg shadow-lg border border-input py-2 z-50">
            <button
              onClick={handleCopyLink}
              className="w-full px-4 py-2 text-left hover:bg-accent flex items-center gap-3 transition-colors"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Link</span>
            </button>
            <button
              onClick={() => handleSocialShare('facebook')}
              className="w-full px-4 py-2 text-left hover:bg-accent flex items-center gap-3 transition-colors"
            >
              <Facebook className="w-4 h-4" />
              Facebook
            </button>
            <button
              onClick={() => handleSocialShare('twitter')}
              className="w-full px-4 py-2 text-left hover:bg-accent flex items-center gap-3 transition-colors"
            >
              <Twitter className="w-4 h-4" />
              Twitter
            </button>
            <button
              onClick={() => handleSocialShare('whatsapp')}
              className="w-full px-4 py-2 text-left hover:bg-accent flex items-center gap-3 transition-colors"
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
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
        aria-label="Share ticket"
      >
        <Share2 className={iconSizes[size]} />
        <span className="font-medium">Share</span>
      </button>

      {showDropdown && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-background rounded-lg shadow-lg border border-input py-2 z-50">
          <button
            onClick={handleCopyLink}
            className="w-full px-4 py-2 text-left hover:bg-accent flex items-center gap-3 transition-colors"
          >
            <Copy className="w-4 h-4" />
            <span>Copy Link</span>
          </button>
          <button
            onClick={() => handleSocialShare('facebook')}
            className="w-full px-4 py-2 text-left hover:bg-accent flex items-center gap-3 transition-colors"
          >
            <Facebook className="w-4 h-4" />
            Facebook
          </button>
          <button
            onClick={() => handleSocialShare('twitter')}
            className="w-full px-4 py-2 text-left hover:bg-accent flex items-center gap-3 transition-colors"
          >
            <Twitter className="w-4 h-4" />
            Twitter
          </button>
          <button
            onClick={() => handleSocialShare('whatsapp')}
            className="w-full px-4 py-2 text-left hover:bg-accent flex items-center gap-3 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp
          </button>
        </div>
      )}
    </div>
  );
};

export default TicketShareButton;
