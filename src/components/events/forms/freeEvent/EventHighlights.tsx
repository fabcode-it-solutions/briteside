import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Plus, X } from 'lucide-react';

interface EventHighlightsProps {
  highlights: string[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, value: string) => void;
  maxHighlights?: number;
  maxCharacters?: number;
}

const EventHighlights: React.FC<EventHighlightsProps> = ({
  highlights,
  onAdd,
  onRemove,
  onUpdate,
  maxHighlights = 5,
  maxCharacters = 30,
}) => {
  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div>
          <h4 className="font-semibold text-sm">Event Highlights</h4>
          <p className="text-xs text-muted-foreground mt-1">
            Add up to {maxHighlights} important things attendees should know about your event
          </p>
        </div>

        <div className="space-y-3">
          {highlights.map((highlight, index) => (
            <div key={index} className="flex gap-2 items-start">
              <div className="flex-1">
                <Input
                  placeholder={`Highlight ${index + 1}...`}
                  value={highlight}
                  onChange={e => onUpdate(index, e.target.value)}
                  maxLength={maxCharacters}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {highlight.length}/{maxCharacters} characters
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onRemove(index)}
                className="text-destructive hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}

          {highlights.length === 0 && (
            <div className="text-center py-6 border-2 border-dashed border-muted-foreground/25 rounded-lg">
              <p className="text-sm text-muted-foreground">No highlights added yet</p>
              <p className="text-xs text-muted-foreground mt-1">
                Add key points that make your event special
              </p>
            </div>
          )}

          {highlights.length < maxHighlights && (
            <Button type="button" onClick={onAdd} variant="outline" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Highlight ({highlights.length}/{maxHighlights})
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default EventHighlights;
