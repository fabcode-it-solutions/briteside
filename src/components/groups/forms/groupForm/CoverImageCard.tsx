/* eslint-disable @next/next/no-img-element */
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Upload, X } from 'lucide-react';

interface CoverImageCardProps {
  previewUrl: string | null;
  uploadedUrl: string | null; // always null now (upload happens on submit)
  imageUploading: boolean; // always false now (kept for API compatibility)
  disabled: boolean;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
}

export function CoverImageCard({ previewUrl, disabled, onUpload, onRemove }: CoverImageCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Cover Image <span className="text-destructive">*</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-xs text-muted-foreground">
          Required. Displayed on your group page. PNG, JPG, GIF up to 10 MB.
        </p>

        {!previewUrl ? (
          <label className="block border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 cursor-pointer hover:border-muted-foreground/50 transition-colors">
            <div className="text-center pointer-events-none">
              <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">Click to upload or drag and drop</p>
              <p className="text-xs text-muted-foreground mt-1">PNG, JPG, GIF up to 10 MB</p>
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={onUpload}
              className="hidden"
              disabled={disabled}
            />
          </label>
        ) : (
          <div className="relative">
            <div className="aspect-video w-full rounded-lg overflow-hidden">
              <img src={previewUrl} alt="Cover preview" className="w-full h-full object-cover" />
            </div>
            {/* "Ready to upload" badge — shown before submit */}
            <div className="absolute top-2 left-2 bg-black/60  text-primary dark:text-white text-xs px-2 py-1 rounded-full font-medium">
              Ready to upload
            </div>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={onRemove}
              className="absolute top-2 right-2"
              disabled={disabled}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
