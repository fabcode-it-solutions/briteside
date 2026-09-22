'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';

interface MentionTextProps {
  content: string;
  className?: string;
  onUserClick?: (username: string) => void;
}

const MentionText: React.FC<MentionTextProps> = ({ content, className = '', onUserClick }) => {
  const router = useRouter();

  const parsedContent = useMemo(() => {
    // Regex to match @username (letters, numbers, underscores)
    const mentionRegex = /@(\w+)/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;

    while ((match = mentionRegex.exec(content)) !== null) {
      const username = match[1];
      const startIndex = match.index;

      // Add text before mention
      if (startIndex > lastIndex) {
        parts.push(content.substring(lastIndex, startIndex));
      }

      // Add mention as clickable element
      parts.push(
        <span
          key={`mention-${startIndex}-${username}`}
          onClick={e => {
            e.stopPropagation();
            if (onUserClick) {
              onUserClick(username);
            } else {
              // Default behavior: navigate to profile by username
              // Note: You might need to fetch userId by username or adjust the route
              router.push(`/social/profile/${username}`);
            }
          }}
          className=" text-primary dark:text-white font-medium cursor-pointer hover:underline  transition-colors"
        >
          @{username}
        </span>
      );

      lastIndex = mentionRegex.lastIndex;
    }

    // Add remaining text after last mention
    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex));
    }

    return parts.length > 0 ? parts : [content];
  }, [content, onUserClick, router]);

  return <span className={className}>{parsedContent}</span>;
};

export default MentionText;
