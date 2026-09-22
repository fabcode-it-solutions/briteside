/* eslint-disable @next/next/no-img-element */
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { GroupCategory, GroupFormData, LocationState } from '@/types/group';
import { Globe, Lock, MapPin, UserPlus, Users } from 'lucide-react';

interface GroupPreviewCardProps {
  formData: GroupFormData;
  coverPreviewUrl: string | null;
  location: LocationState | null;
  selectedCategory: GroupCategory | undefined;
}

export function GroupPreviewCard({
  formData,
  coverPreviewUrl,
  location,
  selectedCategory,
}: GroupPreviewCardProps) {
  return (
    <Card className="border-primary/20 p-6">
      <CardContent className="pt-0">
        {coverPreviewUrl && (
          <div className="aspect-video w-full rounded-lg overflow-hidden mb-4">
            <img
              src={coverPreviewUrl}
              alt="Group cover preview"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="flex items-start gap-4">
          {/* Category icon */}
          {selectedCategory && (
            <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center">
              {selectedCategory.emoji ? (
                <span className="text-3xl">{selectedCategory.emoji}</span>
              ) : (
                <Users className="h-8 w-8 text-primary" />
              )}
            </div>
          )}

          <div className="flex-1 min-w-0">
            {/* Name */}
            <h3 className="font-semibold text-lg mb-1">{formData.name || 'Your Group Name'}</h3>

            {/* Description */}
            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
              {formData.description || 'Your group description will appear here...'}
            </p>

            {/* Badges row */}
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              {/* city + state from location columns */}
              {(location?.city || location?.state) && (
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span>{[location.city, location.state].filter(Boolean).join(', ')}</span>
                </div>
              )}

              {selectedCategory && <Badge variant="outline">{selectedCategory.name}</Badge>}

              {/* Group type badge */}
              <Badge variant="secondary">
                {formData.groupType === 'public' ? (
                  <>
                    <Globe className="h-3 w-3 mr-1" />
                    Public
                  </>
                ) : formData.groupType === 'request' ? (
                  <>
                    <UserPlus className="h-3 w-3 mr-1" />
                    Request to Join
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3 mr-1" />
                    Private
                  </>
                )}
              </Badge>

              {/* Subscription price badge */}
              {formData.isPaid && formData.subscriptionPrice && (
                <Badge variant="outline">
                  ${parseFloat(formData.subscriptionPrice || '0').toFixed(2)}/mo
                </Badge>
              )}
            </div>

            {/* Tags */}
            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {formData.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
