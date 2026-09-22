'use client';

import React, { useState, useEffect } from 'react';

import { Heart, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/Card';
import { Label } from '../ui/Label';
import { Slider } from '../ui/Slider';
import { Button } from '../ui/Button';
import { Checkbox } from '../ui/Checkbox';
import { useSocialApi } from '../../hooks/useSocialApi';

// Default emoji mapping for categories
const categoryEmojiMap: Record<string, { emoji: string; color: string }> = {
  music: { emoji: '🎵', color: 'bg-purple-100' },
  technology: { emoji: '💻', color: 'bg-blue-100' },
  tech: { emoji: '💻', color: 'bg-blue-100' },
  food: { emoji: '🍔', color: 'bg-yellow-100' },
  arts: { emoji: '🎨', color: 'bg-pink-100' },
  art: { emoji: '🎨', color: 'bg-pink-100' },
  sports: { emoji: '⚽', color: 'bg-green-100' },
  business: { emoji: '💼', color: 'bg-cyan-100' },
  education: { emoji: '📚', color: 'bg-indigo-100' },
  entertainment: { emoji: '🎭', color: 'bg-red-100' },
};

interface Category {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
}

interface InterestCategory {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

export interface UserInterest {
  categoryId: string;
  intensity: number; // 0-100 to represent how interested they are
  isVisible?: boolean;
}

interface InterestsSelectorProps {
  selectedInterests: UserInterest[];
  onInterestsChange: (interests: UserInterest[]) => void;
  onClose?: () => void;
}

const InterestsSelector = ({
  selectedInterests,
  onInterestsChange,
  onClose,
}: InterestsSelectorProps) => {
  const [localInterests, setLocalInterests] = useState<UserInterest[]>(selectedInterests);
  const [availableInterests, setAvailableInterests] = useState<InterestCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { getInterestCategories } = useSocialApi();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const categories: Category[] = await getInterestCategories();

        const transformedCategories: InterestCategory[] = categories.map(category => {
          const categoryKey = category.name.toLowerCase();
          const emojiData = categoryEmojiMap[categoryKey] || { emoji: '📂', color: 'bg-gray-100' };

          return {
            id: category.id,
            name: category.name,
            emoji: category.icon || emojiData.emoji,
            color: category.color || emojiData.color,
          };
        });

        setAvailableInterests(transformedCategories);
      } catch (err) {
        setError('Failed to load categories');
        console.error('Error fetching categories:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [getInterestCategories]);

  const handleInterestToggle = (categoryId: string) => {
    setLocalInterests(prev => {
      // If already selected, remove it
      if (prev.some(i => i.categoryId === categoryId)) {
        return prev.filter(i => i.categoryId !== categoryId);
      }
      // If not selected and under limit, add it
      if (prev.length < 5) {
        return [...prev, { categoryId, intensity: 50, isVisible: true }];
      }
      // If at limit, don't add
      return prev;
    });
  };

  const handleInterestLevel = (categoryId: string, intensity: number) => {
    setLocalInterests(prev =>
      prev.map(interest =>
        interest.categoryId === categoryId ? { ...interest, intensity } : interest
      )
    );
  };

  const handleSave = () => {
    onInterestsChange(localInterests);
    if (onClose) onClose();
  };

  const isSelected = (categoryId: string) => localInterests.some(i => i.categoryId === categoryId);

  const getInterestLevel = (categoryId: string) => {
    const interest = localInterests.find(i => i.categoryId === categoryId);
    return interest ? interest.intensity : 50;
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="text-attend-purple" size={20} />
          Your Interests
        </CardTitle>
        <CardDescription>
          Select up to 5 topics you&rsquo;re interested in to see more relevant content (
          {localInterests.length}/5 selected)
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Array.from({ length: 9 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <div className="bg-gray-100 p-3 rounded-md animate-pulse">
                  <div className="flex items-center justify-between mb-1">
                    <div className="w-6 h-6 bg-gray-200 rounded animate-pulse"></div>
                    <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                  <div className="w-16 h-4 bg-gray-200 rounded animate-pulse mt-1"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-8 text-red-600">{error}</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {/* {availableInterests.map(interest => (
            <div
  key={interest.id}
  className={`space-y-2 rounded-lg border transition-all
    ${
      isSelected(interest.id)
        ? "border-2 border-primary"
        : "border-input hover:border-primary"
    }
  `}
>
              <div
                className={`
                  ${interest.color} p-3 rounded-md transition-all
                  ${isSelected(interest.id) ? 'ring-2 ring-attend-purple cursor-pointer' : localInterests.length >= 5 ? 'opacity-50 cursor-not-allowed' : 'hover:ring-1 hover:ring-attend-purple/30 cursor-pointer'}
                `}
                onClick={() => (isSelected(interest.id) || localInterests.length < 5) && handleInterestToggle(interest.id)}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">{interest.emoji}</span>
                  <Checkbox
                    id={`interest-${interest.id}`}
                    checked={isSelected(interest.id)}
                    disabled={!isSelected(interest.id) && localInterests.length >= 5}
                    onCheckedChange={() => (isSelected(interest.id) || localInterests.length < 5) && handleInterestToggle(interest.id)}
                  />
                </div>
                <Label
                  htmlFor={`interest-${interest.id}`}
                  className="text-sm font-medium block mt-1 text-primary"
                >
                  {interest.name}
                </Label>
              </div>

              {isSelected(interest.id) && (
                <div className="px-1">
                  <Label
                    htmlFor={`slider-${interest.id}`}
                    className="text-xs text-muted-foreground mb-1 block"
                  >
                    Interest level
                  </Label>
                  <Slider
                    id={`slider-${interest.id}`}
                    min={1}
                    max={100}
                    step={1}
                    value={[getInterestLevel(interest.id)]}
                    onValueChange={values => handleInterestLevel(interest.id, values[0])}
                    showValue={true}
                    valueDisplay={`${getInterestLevel(interest.id)}%`}
                  />
                </div>
              )}
            </div>
            ))} */}

            {availableInterests.map(interest => (
              <div
                key={interest.id}
                className={`space-y-2 rounded-lg border transition-all
      ${isSelected(interest.id) ? 'border border-input bg-primary' : 'border-input hover:border-primary'}
    `}
              >
                <div
                  className={`
        ${interest.color} p-3 rounded-md transition-all
        ${
          isSelected(interest.id)
            ? 'cursor-pointer'
            : localInterests.length >= 5
              ? 'opacity-50 cursor-not-allowed'
              : 'cursor-pointer'
        }
      `}
                  onClick={() =>
                    (isSelected(interest.id) || localInterests.length < 5) &&
                    handleInterestToggle(interest.id)
                  }
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xl">{interest.emoji}</span>
                    <Checkbox
                      id={`interest-${interest.id}`}
                      checked={isSelected(interest.id)}
                      disabled={!isSelected(interest.id) && localInterests.length >= 5}
                      className="border-input"
                      onCheckedChange={() =>
                        (isSelected(interest.id) || localInterests.length < 5) &&
                        handleInterestToggle(interest.id)
                      }
                    />
                  </div>

                  <Label
                    htmlFor={`interest-${interest.id}`}
                    className={`text-sm font-medium block mt-1 ${
                      isSelected(interest.id) ? 'text-black' : 'text-primary'
                    }`}
                  >
                    {interest.name}
                  </Label>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={loading}>
          Save Preferences
        </Button>
      </CardFooter>
    </Card>
  );
};

export default InterestsSelector;
