/* eslint-disable @next/next/no-img-element */
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ImageIcon, Library, Upload, X } from 'lucide-react';
import { MediaItem } from '@/components/ui/MediaUpload';
import { MediaPickerModal } from '@/components/ui/MediaPickerModal';
import { MediaFile } from '@/types/media.types';

interface AdditionalMediaUploaderProps {
  media: MediaItem[];
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (id: string) => void;
  onCaptionUpdate: (id: string, caption: string) => void;
  disabled?: boolean;
  onMediaSelect?: (items: MediaItem[]) => void;
}

const AdditionalMediaUploader: React.FC<AdditionalMediaUploaderProps> = ({
  media,
  onUpload,
  onRemove,
  onCaptionUpdate,
  disabled = false,
  onMediaSelect,
}) => {
  const [pickerOpen, setPickerOpen] = useState(false);

  const handlePickerSelect = (files: MediaFile[]) => {
    if (!onMediaSelect) return;
    const items = files.map(f => ({
      id: f.id,
      preview: f.url,
      caption: '',
      type: (f.mediaType === 'video' ? 'video' : 'image') as 'image' | 'video',
    }));
    onMediaSelect(items);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Additional Media</CardTitle>
        <CardDescription>
          Upload images and videos to showcase your event and engage attendees
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {media.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {media.map(item => (
              <Card key={item.id} className="relative overflow-hidden">
                <CardContent className="p-3">
                  <div className="relative aspect-video rounded-lg overflow-hidden bg-muted mb-3">
                    <img
                      src={item.preview}
                      alt={item.file?.name || 'media'}
                      className="w-full h-full object-cover"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => onRemove(item.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-2 mt-3">
                    <p className="text-xs font-medium truncate">
                      {item.file?.name || 'Uploaded file'}
                    </p>
                    <Input
                      placeholder="Add a caption (optional)..."
                      value={item.caption}
                      onChange={e => onCaptionUpdate(item.id, e.target.value)}
                      className="text-sm"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors">
          <div className="space-y-4">
            <ImageIcon className="h-8 w-8 mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Upload images or videos to showcase your event
            </p>
            <div className="flex justify-center gap-2 flex-wrap">
              {/* <label htmlFor="media-upload" className="cursor-pointer">
                <Button type="button" variant="outline" asChild disabled={disabled}>
                  <span>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload from Device
                  </span>
                </Button>
              </label> */}
              <Button
                type="button"
                variant="outline"
                disabled={disabled}
                onClick={() => setPickerOpen(true)}
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Media
              </Button>
            </div>
            <input
              id="media-upload"
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={onUpload}
              className="hidden"
              disabled={disabled}
            />
          </div>
        </div>

        <MediaPickerModal
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          onSelect={handlePickerSelect}
          maxSelection={10}
          allowedTypes={['image', 'video']}
          folder="events"
        />
      </CardContent>
    </Card>
  );
};

export default AdditionalMediaUploader;
