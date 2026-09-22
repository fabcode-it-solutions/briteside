'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { X, Hash, ChevronDown } from 'lucide-react';

interface InterestCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
}

interface TagInputProps {
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
  availableTags: InterestCategory[];
  maxTags?: number;
  placeholder?: string;
}

const TagInput = React.memo<TagInputProps>(
  ({ selectedTags, onTagsChange, availableTags, maxTags = 5, placeholder = 'Add tags...' }) => {
    const [inputValue, setInputValue] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [filteredTags, setFilteredTags] = useState<InterestCategory[]>([]);
    const inputRef = useRef<HTMLInputElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const filterTags = useCallback(() => {
      if (!inputValue.trim()) {
        setFilteredTags(availableTags.filter(tag => !selectedTags.includes(tag.id)));
        return;
      }

      const filtered = availableTags.filter(
        tag =>
          !selectedTags.includes(tag.id) &&
          (tag.name.toLowerCase().includes(inputValue.toLowerCase()) ||
            tag.slug.toLowerCase().includes(inputValue.toLowerCase()))
      );
      setFilteredTags(filtered);
    }, [inputValue, availableTags, selectedTags]);

    useEffect(() => {
      filterTags();
    }, [filterTags]);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
          setIsDropdownOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleTagSelect = useCallback(
      (tagId: string) => {
        if (selectedTags.length < maxTags && !selectedTags.includes(tagId)) {
          onTagsChange([...selectedTags, tagId]);
          setInputValue('');
          setIsDropdownOpen(false);
        }
      },
      [selectedTags, maxTags, onTagsChange]
    );

    const handleTagRemove = useCallback(
      (tagId: string) => {
        onTagsChange(selectedTags.filter(id => id !== tagId));
      },
      [selectedTags, onTagsChange]
    );

    const handleInputFocus = useCallback(() => {
      setIsDropdownOpen(true);
    }, []);

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      setInputValue(e.target.value);
      setIsDropdownOpen(true);
    }, []);

    const getTagById = useCallback(
      (id: string) => {
        return availableTags.find(tag => tag.id === id);
      },
      [availableTags]
    );

    return (
      <div className="relative" ref={dropdownRef}>
        <div className="min-h-[42px] w-full px-3 py-2 border border-border rounded-lg focus-within:ring-2 focus-within:ring-primary focus-within:border-transparent">
          <div className="flex flex-wrap gap-2 items-center">
            {selectedTags.map(tagId => {
              const tag = getTagById(tagId);
              if (!tag) return null;

              return (
                <span
                  key={tagId}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary-700 text-sm rounded-md"
                  style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
                >
                  <span className="text-xs">{tag.icon}</span>
                  <span className="font-medium">{tag.name}</span>
                  <button
                    type="button"
                    onClick={() => handleTagRemove(tagId)}
                    className="ml-1 hover:bg-muted/30 rounded-full p-0.5 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              );
            })}

            {selectedTags.length < maxTags && (
              <div className="flex items-center flex-1 min-w-[120px]">
                <Hash className="w-4 h-4 text-muted-foreground mr-1" />
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={handleInputChange}
                  onFocus={handleInputFocus}
                  placeholder={selectedTags.length === 0 ? placeholder : ''}
                  className="flex-1 outline-none bg-transparent text-sm"
                />
                <ChevronDown
                  className={`w-4 h-4 text-muted-foreground transition-transform ${
                    isDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </div>
            )}
          </div>
        </div>

        {isDropdownOpen && filteredTags.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-card border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {filteredTags.map(tag => (
              <button
                key={tag.id}
                type="button"
                onClick={() => handleTagSelect(tag.id)}
                className="w-full px-3 py-2 text-left hover:bg-muted/10 flex items-center gap-3 transition-colors"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-sm"
                  style={{ backgroundColor: `${tag.color}20` }}
                >
                  {tag.icon}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-foreground">{tag.name}</div>
                  <div className="text-xs text-muted-foreground truncate">{tag.description}</div>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="flex justify-between items-center mt-1">
          <div className="text-xs text-muted-foreground">
            {selectedTags.length}/{maxTags} tags selected
          </div>
          {selectedTags.length > 0 && (
            <button
              type="button"
              onClick={() => onTagsChange([])}
              className="text-xs text-destructive hover:text-destructive/90 transition-colors"
            >
              Clear all
            </button>
          )}
        </div>
      </div>
    );
  }
);

TagInput.displayName = 'TagInput';

export default TagInput;
