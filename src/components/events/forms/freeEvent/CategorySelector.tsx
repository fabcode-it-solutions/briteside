import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Category {
  id: string;
  name: string;
  emoji?: string;
}

interface CategorySelectorProps {
  categories: Category[];
  selectedCategories: string[];
  onCategoryToggle: (categoryId: string) => void;
  maxCategories?: number;
  error?: string;
}

const CategorySelector: React.FC<CategorySelectorProps> = ({
  categories,
  selectedCategories,
  onCategoryToggle,
  maxCategories = 3,
  error,
}) => {
  return (
    <Card>
      <CardContent className="p-6 space-y-6">
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Event Categories *</label>
            <p className="text-xs text-muted-foreground mt-1">
              Select 1 to {maxCategories} categories that best describe your event
            </p>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {categories.map(category => {
              const isSelected = selectedCategories.includes(category.id);
              const isDisabled = !isSelected && selectedCategories.length >= maxCategories;

              return (
                <button
                  key={category.id}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => onCategoryToggle(category.id)}
                  className={cn(
                    'relative border rounded-lg p-3 text-left transition-all',
                    'hover:shadow-sm',
                    isSelected
                      ? // ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/20'
                        'border-purple-950/20 bg-primary dark:bg-purple-950/20'
                      : 'border-muted-foreground/20 hover:border-purple-300',
                    isDisabled && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{category.emoji ?? '✨'}</span>
                    <span className="text-sm font-medium">{category.name}</span>
                  </div>

                  {isSelected && (
                    <div className="absolute top-2 right-2">
                      <div className="w-4 h-4 rounded-full bg-purple-600 flex items-center justify-center">
                        <svg
                          className="w-3 h-3 text-primary"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {selectedCategories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <span className="text-sm text-muted-foreground">Selected:</span>
              {selectedCategories.map(catId => {
                const category = categories.find(c => c.id === catId);
                if (!category) return null;
                return (
                  <Badge key={catId} variant="secondary" className="gap-1">
                    {category.emoji} {category.name}
                    <button
                      type="button"
                      onClick={() => onCategoryToggle(catId)}
                      className="ml-1 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                );
              })}
            </div>
          )}

          {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
        </div>
      </CardContent>
    </Card>
  );
};

export default CategorySelector;
