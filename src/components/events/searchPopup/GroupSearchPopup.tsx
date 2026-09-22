import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/PopOver';
import { cn } from '@/lib/utils';

const membershipOptions = [
  { id: 'any', label: 'Any Price' },
  { id: 'free', label: 'Free' },
  { id: '25', label: '$25 and under' },
  { id: '50', label: '$50 and under' },
];

const groupTypeOptions = [
  { id: 'any', label: 'Any Type' },
  { id: 'public', label: 'Public' },
  { id: 'private', label: 'Private' },
];

interface GroupSearchPopupProps {
  categories: Array<{ id: string; name: string; emoji: string }>;
  onSearch?: (filters: GroupSearchFilters) => void;
}

export interface GroupSearchFilters {
  search?: string;
  category?: string;
  country?: string;
  state?: string;
  city?: string;
  priceRange?: string;
  isFree?: boolean;
  isPublic?: boolean;
}

const GroupSearchPopup = ({ categories, onSearch }: GroupSearchPopupProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedMembership, setSelectedMembership] = useState('any');
  const [selectedGroupType, setSelectedGroupType] = useState('any');

  const handleSearch = () => {
    const filters: GroupSearchFilters = {};

    if (searchQuery.trim()) filters.search = searchQuery.trim();
    if (selectedCategory !== 'all') filters.category = selectedCategory;

    // Membership/Price filters
    if (selectedMembership === 'free') {
      filters.isFree = true;
    } else if (selectedMembership === '25') {
      filters.priceRange = '0-25';
    } else if (selectedMembership === '50') {
      filters.priceRange = '0-50';
    }

    // Group type filters
    if (selectedGroupType === 'public') {
      filters.isPublic = true;
    } else if (selectedGroupType === 'private') {
      filters.isPublic = false;
    }

    onSearch?.(filters);
    setIsOpen(false);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedMembership('any');
    setSelectedGroupType('any');
    onSearch?.({});
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (selectedCategory !== 'all') count++;
    if (selectedMembership !== 'any') count++;
    if (selectedGroupType !== 'any') count++;
    return count;
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-2 px-3 md:px-4 py-2 md:py-2.5 bg-muted hover:bg-muted/80 rounded-lg border border-border transition-all w-full">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="text-xs md:text-sm text-muted-foreground truncate">Find groups</span>
          {getActiveFiltersCount() > 0 && (
            <span className="ml-auto bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full shrink-0">
              {getActiveFiltersCount()}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[calc(100vw-2rem)] md:w-[500px] max-w-[500px] p-0 bg-card border border-border shadow-xl z-50"
        align="start"
        sideOffset={8}
      >
        <div className="p-4 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search groups..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10 bg-muted border-border"
              autoFocus
            />
          </div>
        </div>

        <div className="p-4 space-y-5 max-h-[400px] overflow-y-auto">
          {/* Category Filter */}
          <div>
            <h4 className="text-sm font-medium mb-3 text-foreground">Category</h4>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory('all')}
                className={cn(
                  'px-3 py-1.5 text-sm rounded-full border transition-all',
                  selectedCategory === 'all'
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-muted border-border text-foreground hover:bg-muted/80'
                )}
              >
                All
              </button>
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={cn(
                    'px-3 py-1.5 text-sm rounded-full border transition-all flex items-center gap-1',
                    selectedCategory === category.id
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-muted border-border text-foreground hover:bg-muted/80'
                  )}
                >
                  <span>{category.emoji}</span>
                  <span>{category.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Membership Filter */}
          <div>
            <h4 className="text-sm font-medium mb-3 text-foreground">Group Membership</h4>
            <div className="flex flex-wrap gap-2">
              {membershipOptions.map(option => (
                <button
                  key={option.id}
                  onClick={() => setSelectedMembership(option.id)}
                  className={cn(
                    'px-3 py-1.5 text-sm rounded-full border transition-all',
                    selectedMembership === option.id
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-muted border-border text-foreground hover:bg-muted/80'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Group Type Filter */}
          <div>
            <h4 className="text-sm font-medium mb-3 text-foreground">Group Type</h4>
            <div className="flex flex-wrap gap-2">
              {groupTypeOptions.map(option => (
                <button
                  key={option.id}
                  onClick={() => setSelectedGroupType(option.id)}
                  className={cn(
                    'px-3 py-1.5 text-sm rounded-full border transition-all',
                    selectedGroupType === option.id
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-muted border-border text-foreground hover:bg-muted/80'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4 mr-1" />
            Clear all
          </Button>
          <Button size="sm" onClick={handleSearch}>
            <Search className="h-4 w-4 mr-2" />
            Submit
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default GroupSearchPopup;
