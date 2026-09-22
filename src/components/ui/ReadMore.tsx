'use client';

import React, { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';

interface ReadMoreProps {
  text: string;
  maxLines?: number;
  className?: string;
  textClassName?: string;
  buttonClassName?: string;
  wordLimit?: number;
}

export function ReadMore({
  text,
  maxLines = 4,
  className,
  textClassName,
  buttonClassName,
  wordLimit = 300,
}: ReadMoreProps) {
  const [expanded, setExpanded] = useState(false);

  // ✨ Apply word limit
  const truncatedText = useMemo(() => {
    if (!text) return '';

    const words = text.split(' ');
    if (words.length <= wordLimit) return text;

    return words.slice(0, wordLimit).join(' ') + '...';
  }, [text, wordLimit]);

  const displayText = expanded ? text : truncatedText;

  const shouldShowButton = text.split(' ').length > wordLimit;

  return (
    <div className={cn('text-sm', className)}>
      <div className="relative">
        <div
          className={cn(
            'text-muted-foreground leading-relaxed transition-all duration-300',
            !expanded && 'overflow-hidden',
            textClassName
          )}
          style={
            !expanded
              ? {
                  display: '-webkit-box',
                  WebkitLineClamp: maxLines,
                  WebkitBoxOrient: 'vertical',
                }
              : undefined
          }
        >
          {displayText}
        </div>

        {!expanded && shouldShowButton && (
          <div className="absolute bottom-0 left-0 h-10 w-full bg-gradient-to-t from-background via-background/50 to-transparent pointer-events-none" />
        )}
      </div>

      {shouldShowButton && (
        <button
          onClick={() => setExpanded(prev => !prev)}
          className={cn(
            'mt-2 font-semibold  text-primary dark:text-white hover:text-primary/80 transition-colors block',
            buttonClassName
          )}
        >
          {expanded ? 'Read less' : 'Read more'}
        </button>
      )}
    </div>
  );
}
