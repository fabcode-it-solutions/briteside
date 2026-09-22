import { cn } from '@/lib/utils';
import { FileText, Image, MapPin, Download } from 'lucide-react';
import { Button } from '../ui/Button';

interface FileAttachment {
  type: 'file';
  name: string;
  size: number;
  url: string;
}

interface ImageAttachment {
  type: 'image';
  name: string;
  url: string;
  width?: number;
  height?: number;
}

interface LocationAttachment {
  type: 'location';
  lat: number;
  lng: number;
  address: string;
}

type Attachment = FileAttachment | ImageAttachment | LocationAttachment;

interface AttachmentMessageProps {
  attachment: Attachment;
  isOwn: boolean;
  timestamp: string;
}

export const AttachmentMessage = ({ attachment, isOwn, timestamp }: AttachmentMessageProps) => {
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDownload = (url: string, name: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
  };

  if (attachment.type === 'file') {
    return (
      <div
        className={cn(
          'flex items-center gap-3 p-3 rounded-lg max-w-[300px]',
          isOwn ? 'bg-primary text-primary-foreground' : 'bg-muted'
        )}
      >
        <div className={cn('p-2 rounded', isOwn ? 'bg-primary-foreground/20' : 'bg-background')}>
          <FileText className="h-6 w-6" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate">{attachment.name}</p>
          <p
            className={cn(
              'text-xs',
              isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
            )}
          >
            {formatFileSize(attachment.size)}
          </p>
          <p
            className={cn(
              'text-xs mt-1',
              isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
            )}
          >
            {timestamp}
          </p>
        </div>
        <Button
          variant={isOwn ? 'secondary' : 'outline'}
          size="icon"
          className="h-8 w-8"
          onClick={() => handleDownload(attachment.url, attachment.name)}
        >
          <Download className="h-3 w-3" />
        </Button>
      </div>
    );
  }

  if (attachment.type === 'image') {
    return (
      <div className="max-w-[300px]">
        <div
          className={cn(
            'rounded-lg overflow-hidden',
            isOwn ? 'bg-primary text-primary-foreground' : 'bg-muted'
          )}
        >
          <img
            src={attachment.url}
            alt={attachment.name}
            className="w-full h-auto max-h-64 object-cover"
          />
          <div className="p-2">
            <p
              className={cn(
                'text-xs',
                isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
              )}
            >
              {timestamp}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (attachment.type === 'location') {
    return (
      <div
        className={cn(
          'flex items-center gap-3 p-3 rounded-lg max-w-[300px]',
          isOwn ? 'bg-primary text-primary-foreground' : 'bg-muted'
        )}
      >
        <div className={cn('p-2 rounded', isOwn ? 'bg-primary-foreground/20' : 'bg-background')}>
          <MapPin className="h-6 w-6" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium">Location</p>
          <p
            className={cn(
              'text-sm truncate',
              isOwn ? 'text-primary-foreground/90' : 'text-foreground'
            )}
          >
            {attachment.address}
          </p>
          <p
            className={cn(
              'text-xs mt-1',
              isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
            )}
          >
            {timestamp}
          </p>
        </div>
      </div>
    );
  }

  return null;
};
