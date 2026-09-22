import { useState, useEffect } from 'react';
import { Search, Calendar, X } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Calendar as CalendarComponent } from '@/components/ui/Calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/PopOver';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useDebounce } from '@/hooks/useDebounce';

const dateOptions = [
  { id: 'any', label: 'Any date' },
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'this-week', label: 'This Week' },
  { id: 'this-weekend', label: 'This Weekend' },
  { id: 'choose', label: 'Choose a date' },
];

const priceOptions = [
  { id: 'any', label: 'Any Price' },
  { id: 'free', label: 'Free' },
  { id: '25', label: '$25 and under' },
  { id: '50', label: '$50 and under' },
];

const eventTypeOptions = [
  { id: 'any', label: 'Any Type' },
  { id: 'in-person', label: 'In-Person' },
  { id: 'virtual', label: 'Virtual' },
];

const distanceOptions = [
  { id: 'any', label: 'Any Distance' },
  { id: '2 Miles', label: '2 miles' },
  { id: '5 Miles', label: '5 miles' },
  { id: '10 Miles', label: '10 miles' },
  { id: '25 Miles', label: '25 miles' },
  { id: '50 Miles', label: '50 miles' },
  { id: '100 Miles', label: '100 miles' },
];

interface EventSearchPopupProps {
  categories: Array<{ id: string; name: string; emoji: string }>;
  onSearch?: (filters: SearchFilters) => void;
  initialCategory?: string;
}

export interface SearchFilters {
  query: string;
  date: string;
  customDate?: Date;
  category: string;
  price: string;
  eventType: string[];
  distance: string;
  lat?: number;
  lng?: number;
  country?: string;
  state?: string;
  city?: string;
}

const EventSearchPopup = ({
  categories,
  onSearch,
  initialCategory = '',
}: EventSearchPopupProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState('any');
  const [customDate, setCustomDate] = useState<Date | undefined>();
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedPrice, setSelectedPrice] = useState('any');
  const [selectedEventTypes, setSelectedEventTypes] = useState<string[]>([]);
  const [selectedDistance, setSelectedDistance] = useState('any');
  const [showCalendar, setShowCalendar] = useState(false);

  // Debounce search query
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Sync with parent category selection
  useEffect(() => {
    setSelectedCategory(initialCategory || '');
  }, [initialCategory]);

  const toggleEventType = (typeId: string) => {
    if (typeId === 'any') {
      setSelectedEventTypes([]);
    } else if (selectedEventTypes.includes(typeId)) {
      setSelectedEventTypes(selectedEventTypes.filter(t => t !== typeId));
    } else {
      setSelectedEventTypes([...selectedEventTypes, typeId]);
    }
  };

  const handleDateSelect = (dateId: string) => {
    if (dateId === 'choose') {
      setShowCalendar(true);
    } else {
      setSelectedDate(dateId);
      setShowCalendar(false);
      setCustomDate(undefined);
    }
  };

  const handleCustomDateSelect = (date: Date | undefined) => {
    setCustomDate(date);
    setSelectedDate('choose');
    setShowCalendar(false);
  };

  const handleSearch = () => {
    // Convert price filter to range format
    let priceFilterValue = selectedPrice;
    if (selectedPrice === '25') {
      priceFilterValue = '1-25';
    } else if (selectedPrice === '50') {
      priceFilterValue = '1-50';
    }

    // Convert date to dateRange format (replace hyphens with underscores)
    const dateRangeValue = selectedDate.replace(/-/g, '_');

    // Convert event type to match backend enum (in-person -> in_person)
    const eventTypeValues = selectedEventTypes.map(type =>
      type === 'in-person' ? 'in_person' : type
    );

    onSearch?.({
      query: debouncedSearchQuery,
      date: dateRangeValue,
      customDate,
      category: selectedCategory === 'all' || selectedCategory === '' ? '' : selectedCategory,
      price: priceFilterValue,
      eventType: eventTypeValues,
      distance: selectedDistance,
    });
    setIsOpen(false);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedDate('any');
    setCustomDate(undefined);
    setSelectedCategory('');
    setSelectedPrice('any');
    setSelectedEventTypes([]);
    setSelectedDistance('any');

    // Notify parent to clear filters - THIS IS THE FIX
    onSearch?.({
      query: '',
      date: 'any',
      customDate: undefined,
      category: '',
      price: 'any',
      eventType: [],
      distance: 'any',
    });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (selectedDate !== 'any') count++;
    if (selectedCategory && selectedCategory !== 'all' && selectedCategory !== '') count++;
    if (selectedPrice !== 'any') count++;
    if (selectedEventTypes.length > 0) count++;
    if (selectedDistance !== 'any') count++;
    return count;
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-muted hover:bg-muted/80 rounded-lg border border-border transition-all w-full">
          <Search className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Find things to do</span>
          {getActiveFiltersCount() > 0 && (
            <span className="ml-auto bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
              {getActiveFiltersCount()}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[500px] p-0 bg-card border border-border shadow-xl z-50"
        align="start"
        sideOffset={8}
      >
        <div className="p-4 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search events..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10 bg-muted border-border"
              autoFocus
            />
          </div>
        </div>

        <div className="p-4 space-y-5 max-h-[400px] overflow-y-auto">
          {/* Date Filter */}
          <div>
            <h4 className="text-sm font-medium mb-3 text-foreground">Date</h4>
            <div className="flex flex-wrap gap-2">
              {dateOptions.map(option => (
                <button
                  key={option.id}
                  onClick={() => handleDateSelect(option.id)}
                  className={cn(
                    'px-3 py-1.5 text-sm rounded-full border transition-all',
                    selectedDate === option.id || (option.id === 'choose' && customDate)
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-muted border-border text-foreground hover:bg-muted/80'
                  )}
                >
                  {option.id === 'choose' && customDate
                    ? format(customDate, 'MMM d, yyyy')
                    : option.label}
                </button>
              ))}
            </div>
            {showCalendar && (
              <div className="mt-3">
                <CalendarComponent
                  mode="single"
                  selected={customDate}
                  onSelect={handleCustomDateSelect}
                  className="rounded-md border border-border bg-muted pointer-events-auto"
                  disabled={date => date < new Date()}
                />
              </div>
            )}
          </div>

          {/* Category Filter */}
          <div>
            <h4 className="text-sm font-medium mb-3 text-foreground">Category</h4>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory('')}
                className={cn(
                  'px-3 py-1.5 text-sm rounded-full border transition-all',
                  selectedCategory === '' || selectedCategory === 'all'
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

          {/* Price Filter */}
          <div>
            <h4 className="text-sm font-medium mb-3 text-foreground">Ticket Price</h4>
            <div className="flex flex-wrap gap-2">
              {priceOptions.map(option => (
                <button
                  key={option.id}
                  onClick={() => setSelectedPrice(option.id)}
                  className={cn(
                    'px-3 py-1.5 text-sm rounded-full border transition-all',
                    selectedPrice === option.id
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-muted border-border text-foreground hover:bg-muted/80'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Event Type Filter */}
          <div>
            <h4 className="text-sm font-medium mb-3 text-foreground">Event Type</h4>
            <div className="flex flex-wrap gap-2">
              {eventTypeOptions.map(option => (
                <button
                  key={option.id}
                  onClick={() => toggleEventType(option.id)}
                  className={cn(
                    'px-3 py-1.5 text-sm rounded-full border transition-all',
                    (option.id === 'any' && selectedEventTypes.length === 0) ||
                      selectedEventTypes.includes(option.id)
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-muted border-border text-foreground hover:bg-muted/80'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Distance Filter */}
          <div>
            <h4 className="text-sm font-medium mb-3 text-foreground">Distance (Miles)</h4>
            <div className="flex flex-wrap gap-2">
              {distanceOptions.map(option => (
                <button
                  key={option.id}
                  onClick={() => setSelectedDistance(option.id)}
                  className={cn(
                    'px-3 py-1.5 text-sm rounded-full border transition-all',
                    selectedDistance === option.id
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

export default EventSearchPopup;
