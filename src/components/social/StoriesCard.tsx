/* eslint-disable @next/next/no-img-element */
'use client';
import { useRef, useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { StoryMediaWrapper } from './StoriesRow';

interface Story {
  id: string;
  user: {
    name: string;
    username: string;
    avatar: string;
  };
  media: {
    type: 'image' | 'video';
    url: string;
  };
  timestamp: string;
  meta?: string | object | null;
  likesCount?: string;
}

interface StoryCardProps {
  story: Story;
  isVisible: boolean;
}

export const StoryCard = ({ story, isVisible }: StoryCardProps) => {
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && story.media.type === 'video') {
      if (isVisible) {
        videoRef.current.play().catch(error => {
          console.log('Auto-play failed:', error);
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [isVisible, story.media.type]);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !muted;
      setMuted(!muted);
    }
  };

  return (
    <div className="relative flex-shrink-0 w-full max-w-[95vw] md:w-[280px] h-[480px] md:h-[480px] rounded-xl overflow-hidden bg-black shadow-lg snap-start">
      <StoryMediaWrapper meta={story.meta}>
        {story.media.type === 'video' ? (
          <video
            ref={videoRef}
            src={story.media.url}
            className="w-full h-full object-cover"
            loop
            muted={muted}
            playsInline
          />
        ) : (
          <img
            src={story.media.url}
            alt={`Story by ${story.user.name}`}
            className="w-full h-full object-cover"
          />
        )}
      </StoryMediaWrapper>
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/70 pointer-events-none z-30" />
      <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-40">
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8 md:h-10 md:w-10 border-2 border-white">
            <AvatarImage src={story.user.avatar} alt={story.user.name} />
            <AvatarFallback>{story.user.name[0]}</AvatarFallback>
          </Avatar>
          <div>
            <p className=" text-primary dark:text-white font-semibold text-xs md:text-sm">
              {story.user.name}
            </p>
            <p className="text-primary/80 text-[10px] md:text-xs">{story.timestamp}</p>
          </div>
        </div>
        {story.media.type === 'video' && (
          <Button
            variant="ghost"
            size="icon"
            className="bg-black/30  text-primary dark:text-white hover:bg-black/50 rounded-full h-8 w-8"
            onClick={toggleMute}
          >
            {muted ? (
              <VolumeX className="h-3 w-3 md:h-4 md:w-4" />
            ) : (
              <Volume2 className="h-3 w-3 md:h-4 md:w-4" />
            )}
          </Button>
        )}
      </div>
      <div className="absolute top-14 md:top-16 left-4 right-4 z-40">
        <div className="h-0.5 bg-white/30 rounded-full overflow-hidden">
          <div className="h-full w-full bg-white/90 rounded-full" />
        </div>
      </div>
    </div>
  );
};
