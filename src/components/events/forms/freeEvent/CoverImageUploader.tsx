/* eslint-disable @next/next/no-img-element */
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ImageIcon, Upload, X } from 'lucide-react';
import { MediaItem } from '@/components/ui/MediaUpload';
import { MediaPickerModal } from '@/components/ui/MediaPickerModal';
import { MediaFile } from '@/types/media.types';

interface CoverImageUploaderProps {
  coverImages: MediaItem[];
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (id: string) => void;
  disabled?: boolean;
  maxImages?: number;
  onCaptionUpdate: (id: string, caption: string) => void;
  onMediaSelect?: (items: MediaItem[]) => void;
}

/** Detect if a URL or MediaItem is a video */
function isVideo(media: MediaItem): boolean {
  if (media.type === 'video') return true;
  const url = media.preview ?? '';
  return /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(url);
}

const CoverImageUploader: React.FC<CoverImageUploaderProps> = ({
  coverImages,
  onUpload,
  onRemove,
  onCaptionUpdate,
  disabled = false,
  maxImages = 1,
  onMediaSelect,
}) => {
  const [pickerOpen, setPickerOpen] = useState(false);

  const handlePickerSelect = (files: MediaFile[]) => {
    if (!onMediaSelect) return;
    const remaining = maxImages - coverImages.length;
    const toAdd = files.slice(0, remaining).map(f => ({
      id: f.id,
      preview: f.url,
      caption: '',
      // preserve the type coming from the picker so isVideo() works
      type: (f.type ?? 'image') as 'image' | 'video',
    }));
    onMediaSelect(toAdd);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Event Cover Media *</CardTitle>
        <CardDescription>Upload a cover image or video for your event</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* ── Uploaded media preview ── */}
        {coverImages.length > 0 && (
          <div className="grid grid-cols-1 gap-4">
            {coverImages.map(media => (
              <Card key={media.id} className="relative overflow-hidden">
                <CardContent className="p-3">
                  <div className="relative rounded-lg overflow-hidden bg-muted">
                    {isVideo(media) ? (
                      <video
                        src={media.preview}
                        className="w-full h-[400px] object-cover"
                        controls
                        muted
                        playsInline
                        preload="metadata"
                      />
                    ) : (
                      <img
                        src={media.preview}
                        alt="Cover"
                        className="w-full h-[400px] object-cover"
                      />
                    )}

                    {/* Type badge */}
                    <span className="absolute bottom-2 left-2 text-[10px] font-semibold uppercase tracking-wider bg-black/60 text-white px-2 py-0.5 rounded-full">
                      {isVideo(media) ? 'Video' : 'Image'}
                    </span>

                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => onRemove(media.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* ── Upload prompt ── */}
        {coverImages.length < maxImages && (
          <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 hover:border-muted-foreground/50 transition-colors">
            <div className="flex items-center w-full max-w-[400px] mx-auto gap-4">
              {/* Left ratio hint */}
              <div className="flex flex-col items-center gap-1.5 text-muted-foreground/50 shrink-0">
                <div
                  className="border border-dashed border-muted-foreground/30 rounded bg-muted/30"
                  style={{ width: 36, aspectRatio: '4/5' }}
                />
                <span className="text-[10px] font-medium tracking-wide">4 : 5</span>
              </div>

              {/* Center prompt */}
              <div className="flex flex-col items-center gap-3 flex-1 text-center">
                <ImageIcon className="h-8 w-8 text-muted-foreground" />
                <div className="space-y-0.5">
                  <p className="text-sm text-muted-foreground">Upload a cover image or video</p>
                  <p className="text-xs text-muted-foreground/50">
                    Recommended ratio: <span className="font-medium">4:5</span>
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  disabled={disabled}
                  onClick={() => setPickerOpen(true)}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Cover
                </Button>
                <input
                  id="cover-upload"
                  type="file"
                  accept="image/*,video/*"
                  onChange={onUpload}
                  className="hidden"
                  disabled={disabled}
                />
              </div>

              {/* Right ratio hint */}
              <div className="flex flex-col items-center gap-1.5 text-muted-foreground/50 shrink-0">
                <div
                  className="border border-dashed border-muted-foreground/30 rounded bg-muted/30"
                  style={{ width: 36, aspectRatio: '4/5' }}
                />
                <span className="text-[10px] font-medium tracking-wide">4 : 5</span>
              </div>
            </div>
          </div>
        )}

        <MediaPickerModal
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          onSelect={handlePickerSelect}
          maxSelection={maxImages - coverImages.length}
          allowedTypes={['image', 'video']}
          folder="events"
        />

        {coverImages.length >= maxImages && (
          <div className="p-3 bg-muted rounded-lg text-center">
            <p className="text-sm text-muted-foreground">
              Cover uploaded. Remove it to replace with a different image or video.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CoverImageUploader;
