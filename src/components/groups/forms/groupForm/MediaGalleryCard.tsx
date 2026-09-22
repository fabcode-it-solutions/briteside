/* eslint-disable @next/next/no-img-element */
import { Image as ImageIconLucide, Play, Upload } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { MediaItem } from '@/types/group';

interface MediaGalleryCardProps {
  items: MediaItem[];
  totalCount?: number; // ← new
  disabled: boolean;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (id: string) => void;
  onCaptionChange: (id: string, caption: string) => void;
}

export function MediaGalleryCard({ items, totalCount, disabled, onUpload }: MediaGalleryCardProps) {
  const count = totalCount ?? items.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cover Media Gallery</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-xs text-muted-foreground">
          Upload up to 5 images or videos for your group cover.
        </p>

        {/* Upload dropzone — only shown when under limit */}
        {count < 5 && (
          <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors">
            <div className="space-y-4">
              <div className="flex justify-center gap-2">
                <ImageIconLucide className="h-8 w-8 text-muted-foreground" />
                <Play className="h-8 w-8 text-muted-foreground" />
              </div>
              <div className="flex justify-center">
                <label htmlFor="group-media-upload" className="cursor-pointer">
                  <Button type="button" variant="outline" asChild>
                    <span>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Media ({count}/5)
                    </span>
                  </Button>
                </label>
              </div>
              <input
                id="group-media-upload"
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={onUpload}
                className="hidden"
                disabled={disabled}
              />
              <p className="text-sm text-muted-foreground">
                Drag and drop or click to upload images and videos
              </p>
            </div>
          </div>
        )}

        {/* Max reached notice — shown when at limit */}
        {count >= 5 && (
          <div className="p-3 bg-muted rounded-lg text-center">
            <p className="text-sm text-muted-foreground">
              Maximum of 5 media files reached. Remove a file to upload another.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
