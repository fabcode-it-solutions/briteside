/* eslint-disable @next/next/no-img-element */
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/TextArea';
import { FeaturedContentItem } from '@/types/group';
import { Link, Plus, Trash2, Upload, X } from 'lucide-react';

interface FeaturedContentCardProps {
  items: FeaturedContentItem[];
  disabled: boolean;
  imageUploading: boolean;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onFieldChange: <K extends keyof FeaturedContentItem>(
    id: string,
    key: K,
    value: FeaturedContentItem[K]
  ) => void;
  onMediaUpload: (id: string, e: React.ChangeEvent<HTMLInputElement>) => void;
  onMediaRemove: (id: string) => void;
}

export function FeaturedContentCard({
  items,
  disabled,
  imageUploading,
  onAdd,
  onRemove,
  onFieldChange,
  onMediaUpload,
  onMediaRemove,
}: FeaturedContentCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Featured Content</CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          Highlight links, resources, or media pinned to the top of your group page.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item, index) => (
          <Card key={item.id} className="border border-border bg-muted/30">
            <CardContent className="p-4 space-y-3">
              {/* Header row: index label + delete button */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Item {index + 1}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  onClick={() => onRemove(item.id)}
                  disabled={disabled}
                  title="Remove this item"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>

              {/* Title */}
              <div className="space-y-1">
                <label className="text-xs font-medium">Title *</label>
                <Input
                  placeholder="e.g. Welcome Guide, Important Rules…"
                  value={item.title}
                  onChange={e => onFieldChange(item.id, 'title', e.target.value)}
                  disabled={disabled}
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-medium">Description</label>
                <Textarea
                  placeholder="Short description (optional)"
                  value={item.description}
                  onChange={e => onFieldChange(item.id, 'description', e.target.value)}
                  className="min-h-[60px] text-sm"
                  disabled={disabled}
                />
              </div>

              {/* External link */}
              <div className="space-y-1">
                <label className="text-xs font-medium flex items-center gap-1">
                  <Link className="h-3 w-3" /> External Link
                </label>
                <Input
                  type="url"
                  placeholder="https://example.com (optional)"
                  value={item.url}
                  onChange={e => onFieldChange(item.id, 'url', e.target.value)}
                  disabled={disabled}
                />
              </div>

              {/* Media — local preview only, uploaded on submit */}
              <div className="space-y-1">
                <label className="text-xs font-medium">Media (optional)</label>
                {!item.previewUrl ? (
                  <label className="flex items-center gap-3 border border-dashed border-muted-foreground/30 rounded-lg p-3 cursor-pointer hover:border-muted-foreground/60 transition-colors">
                    <Upload className="h-5 w-5 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Upload image or video</p>
                      <p className="text-xs text-muted-foreground/70">PNG, JPG, MP4, etc.</p>
                    </div>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      onChange={e => onMediaUpload(item.id, e)}
                      className="hidden"
                      disabled={disabled}
                    />
                  </label>
                ) : (
                  <div className="relative">
                    <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                      {item.mediaType === 'video' ? (
                        <video
                          src={item.previewUrl}
                          className="w-full h-full object-cover"
                          controls
                        />
                      ) : (
                        <img
                          src={item.previewUrl}
                          alt={item.title || 'Featured media'}
                          className="w-full h-full object-cover"
                        />
                      )}
                      {/* "will upload on submit" badge */}
                      {!item.mediaUrl && (
                        <div className="absolute top-1.5 left-1.5 bg-black/60  text-primary dark:text-white text-xs px-2 py-0.5 rounded-full">
                          Ready to upload
                        </div>
                      )}
                      {item.mediaUrl && (
                        <div className="absolute top-1.5 left-1.5 bg-green-500  text-primary dark:text-white text-xs px-1.5 py-0.5 rounded-full font-medium">
                          ✓ Uploaded
                        </div>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-1.5 right-1.5 h-6 w-6 p-0"
                      onClick={() => onMediaRemove(item.id)}
                      disabled={disabled}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Add item — max 5 */}
        {items.length < 5 && (
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={onAdd}
            disabled={disabled}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Item {items.length > 0 && `(${items.length}/5)`}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
