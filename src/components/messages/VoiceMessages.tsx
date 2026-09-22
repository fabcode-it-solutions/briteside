import { useState, useRef } from 'react';

import { Play, Pause } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/Button';

interface VoiceMessageProps {
  audioUrl: string;
  duration: number;
  isOwn: boolean;
  timestamp: string;
}

export const VoiceMessage = ({ audioUrl, duration, isOwn, timestamp }: VoiceMessageProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const togglePlay = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(audioUrl);

      audioRef.current.ontimeupdate = () => {
        if (audioRef.current) {
          setCurrentTime(audioRef.current.currentTime);
        }
      };

      audioRef.current.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
      };
    }

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      className={cn(
        'flex items-center gap-3 p-3 rounded-lg min-w-[200px] max-w-[300px]',
        isOwn ? 'bg-primary text-primary-foreground' : 'bg-muted'
      )}
    >
      <Button
        variant={isOwn ? 'secondary' : 'outline'}
        size="icon"
        onClick={togglePlay}
        className="rounded-full h-8 w-8 flex-shrink-0"
      >
        {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
      </Button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <div className="flex-1 bg-black/20 h-1 rounded-full overflow-hidden">
            <div
              className="bg-current h-1 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <span
            className={cn(
              'text-xs font-mono',
              isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
            )}
          >
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>
        <p
          className={cn('text-xs', isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground')}
        >
          {timestamp}
        </p>
      </div>
    </div>
  );
};
