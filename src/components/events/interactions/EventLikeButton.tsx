'use client';

import React from 'react';
import { Heart } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { useEventLikes } from '@/hooks/useEventLikes';
import { Button } from '@/components/ui/Button';

// interface EventLikeButtonProps {
//   eventId: string;
//   initialLiked?: boolean;
//   initialCount?: number;
//   size?: 'sm' | 'md' | 'lg';
//   variant?: 'default' | 'minimal';
//   onLikeChange?: (count: number) => void;
//   showCount? : boolean
// }
interface EventLikeButtonProps {
  eventId: string;
  initialLiked?: boolean;
  initialCount?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal';
  className?: string;
  showCount?: boolean; // show number
  showLabel?: boolean; // show Like / Liked
  bordered?: boolean; // show border
  onLikeChange?: (count: number) => void;
}

const EventLikeButton = React.memo<EventLikeButtonProps>(
  ({
    eventId,
    initialLiked = false,
    initialCount = 0,
    size = 'md',
    variant = 'default',
    showCount = false,
    showLabel = false,
    bordered = false,
    onLikeChange,
  }) => {
    const { user } = useAuth();
    const { error } = useToast();
    const { isLiked, likeCount, loading, toggleLike } = useEventLikes(
      eventId,
      initialLiked,
      initialCount
    );

    React.useEffect(() => {
      onLikeChange?.(likeCount);
    }, [likeCount, onLikeChange]);

    const handleLike = async () => {
      if (!user) {
        error('Authentication Required', 'Please login to like events');
        return;
      }

      await toggleLike();
    };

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

    if (variant === 'minimal') {
      return (
        <button
          onClick={handleLike}
          disabled={loading}
          className={`
          inline-flex items-center gap-1 transition-colors duration-200
          ${isLiked ? 'text-green-500' : 'text-gray-500 hover:text-green-600'}
          ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          ${sizeClasses[size]}
        `}
          aria-label={isLiked ? 'Unlike event' : 'Like event'}
        >
          <Heart className={`${iconSizes[size]} ${isLiked ? 'fill-current' : ''}`} />
          {likeCount > 0 && <span className="font-medium">{likeCount}</span>}
        </button>
      );
    }

    return (
      //       <Button
      //         onClick={handleLike}
      //         variant= "outline"
      //         disabled={loading}
      //         className={`
      //         inline-flex items-center gap-2 rounded-lg !border-none   transition-all duration-200
      //         ${
      //           isLiked
      //             ? ' text-red-500 '
      //             : ''
      //         }
      //         ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      //         ${sizeClasses[size]}
      //       `}
      //         aria-label={isLiked ? 'Unlike event' : 'Like event'}
      //       >
      //         <Heart className={`${iconSizes[size]} ${isLiked ? 'fill-red-500' : ''}`} />
      //         {showCount && likeCount > 0 &&  (
      //         <span className="font-medium text-[12px]">
      // {likeCount}
      //         </span> )}
      //       </Button>

      <Button
        onClick={handleLike}
        variant="outline"
        disabled={loading}
        className={`
    inline-flex items-center gap-2 rounded-lg transition-all duration-200
    ${bordered ? 'border' : '!border-none'}
    ${isLiked && bordered ? 'border-green-500 text-green-500' : ''}
    ${isLiked && !bordered ? 'text-green-500' : ''}
    ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
    ${sizeClasses[size]}
  `}
      >
        <Heart className={`${iconSizes[size]} ${isLiked ? 'fill-green-500' : ''}`} />

        {showLabel && <span className="font-medium">{isLiked ? 'Liked' : 'Like'}</span>}

        {showCount && likeCount > 0 && <span className="text-[12px] font-medium">{likeCount}</span>}
      </Button>
    );
  }
);

EventLikeButton.displayName = 'EventLikeButton';

export default EventLikeButton;
