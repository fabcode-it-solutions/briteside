'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { X, Settings } from 'lucide-react';
import { useSocialApi } from '@/hooks/useSocialApi';

interface InterestCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
}

export interface UserInterest {
  categoryId: string;
  intensity: number;
  isVisible: boolean;
}

interface UserInterestResponse {
  categoryId: string;
  intensity: number;
  isVisible: boolean;
}

interface InterestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (interests: UserInterest[]) => void;
  categories?: InterestCategory[];
}

const InterestModal = React.memo<InterestModalProps>(
  ({ isOpen, onClose, onSave, categories: passedCategories }) => {
    const { getInterestCategories, getUserInterests, updateUserInterests } = useSocialApi();

    const [categories, setCategories] = useState<InterestCategory[]>([]);
    const [userInterests, setUserInterests] = useState<Map<string, UserInterest>>(new Map());
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const loadData = useCallback(async () => {
      setLoading(true);
      try {
        let categoriesData;
        if (passedCategories && passedCategories.length > 0) {
          categoriesData = { categories: passedCategories };
        } else {
          categoriesData = await getInterestCategories();
        }

        const interestsData = await getUserInterests();

        setCategories(categoriesData.categories || categoriesData);

        const interestsMap = new Map();
        interestsData.interests.forEach((interest: UserInterestResponse) => {
          interestsMap.set(interest.categoryId, {
            categoryId: interest.categoryId,
            intensity: interest.intensity,
            isVisible: interest.isVisible,
          });
        });
        setUserInterests(interestsMap);
      } catch (error) {
        console.error('Failed to load interests:', error);
      } finally {
        setLoading(false);
      }
    }, [getInterestCategories, getUserInterests, passedCategories]);

    useEffect(() => {
      if (isOpen) {
        loadData();
      }
    }, [isOpen, loadData]);

    const handleIntensityChange = useCallback((categoryId: string, intensity: number) => {
      setUserInterests(prev => {
        const newMap = new Map(prev);
        if (intensity === 0) {
          newMap.delete(categoryId);
        } else {
          newMap.set(categoryId, {
            categoryId,
            intensity,
            isVisible: true,
          });
        }
        return newMap;
      });
    }, []);

    const handleSave = useCallback(async () => {
      setSaving(true);
      try {
        const interests = Array.from(userInterests.values());
        await updateUserInterests(interests);
        onSave(interests);
        onClose();
      } catch (error) {
        console.error('Failed to save interests:', error);
      } finally {
        setSaving(false);
      }
    }, [userInterests, updateUserInterests, onSave, onClose]);

    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <div className="bg-[#081c15] rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-border">
            <div className="flex items-center space-x-3">
              <Settings className="w-6 h-6 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">Choose Your Interests</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted/5 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto max-h-[calc(80vh-140px)]">
            <p className="text-muted-foreground mb-6">
              Select your interests and adjust the intensity level to personalize your feed.
            </p>

            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-20 bg-muted rounded-xl" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {categories.map(category => {
                  const userInterest = userInterests.get(category.id);
                  const intensity = userInterest?.intensity || 0;

                  // compute slider background to ensure consistent dark/light appearance
                  const filledColor = category.color || 'var(--color-primary)';
                  const sliderBg =
                    intensity > 0
                      ? `linear-gradient(to right, ${filledColor} 0%, ${filledColor} ${intensity}%, var(--color-muted) ${intensity}%, var(--color-muted) 100%)`
                      : `linear-gradient(to right, var(--color-muted) 0%, var(--color-muted) 100%)`;

                  return (
                    <div
                      key={category.id}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        intensity > 0
                          ? 'border-primary/30 bg-primary/10'
                          : 'border-border bg-card hover:border-border/80'
                      }`}
                    >
                      <div className="flex items-start space-x-4">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                          style={{
                            backgroundColor: category.color ? `${category.color}20` : undefined,
                          }}
                        >
                          {category.icon}
                        </div>

                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-foreground">{category.name}</h3>
                            <span className="text-sm font-medium text-muted-foreground">
                              {intensity}%
                            </span>
                          </div>

                          <p className="text-sm text-muted-foreground mb-3">
                            {category.description}
                          </p>

                          <div className="space-y-2">
                            <input
                              type="range"
                              min="0"
                              max="100"
                              step="5"
                              value={intensity}
                              onChange={e =>
                                handleIntensityChange(category.id, parseInt(e.target.value))
                              }
                              className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer slider"
                              style={{ background: sliderBg }}
                            />

                            <div className="flex justify-between text-xs text-muted-foreground">
                              <span>Not interested</span>
                              <span>Very interested</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between p-6 border-t border-border bg-card">
            <p className="text-sm text-muted-foreground">
              {userInterests.size} interest{userInterests.size !== 1 ? 's' : ''} selected
            </p>

            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-muted-foreground border border-border rounded-lg hover:bg-muted/5 transition-colors bg-card"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Interests'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

InterestModal.displayName = 'InterestModal';

export default InterestModal;
