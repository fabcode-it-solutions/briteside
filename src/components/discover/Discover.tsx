/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { Search, Calendar, MapPin, Users, Heart, Filter } from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

// Mock categories
const categories = [
  'Music',
  'Food & Drink',
  'Art',
  'Technology',
  'Sports',
  'Nightlife',
  'Business',
  'Wellness',
  'Comedy',
  'Outdoors',
];

// Mock events data
const events = [
  {
    id: 1,
    name: 'Annual Jazz Festival',
    image:
      'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
    date: '2025-07-15T19:00:00',
    endDate: '2025-07-17T23:00:00',
    location: 'Downtown Jazz Center',
    price: 45,
    attendees: 1200,
    likes: 345,
    category: 'Music',
    featured: true,
  },
  {
    id: 2,
    name: 'Food Truck Rally',
    image:
      'https://images.unsplash.com/photo-1469041797191-50ace28483c3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
    date: '2025-06-25T12:00:00',
    endDate: '2025-06-25T20:00:00',
    location: 'Central Park',
    price: 10,
    attendees: 800,
    likes: 220,
    category: 'Food & Drink',
  },
  {
    id: 3,
    name: 'Tech Conference 2025',
    image:
      'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
    date: '2025-08-10T09:00:00',
    endDate: '2025-08-12T17:00:00',
    location: 'Convention Center',
    price: 299,
    attendees: 1500,
    likes: 412,
    category: 'Technology',
    featured: true,
  },
  {
    id: 4,
    name: 'Art Gallery Opening',
    image:
      'https://images.unsplash.com/photo-1721322800607-8c38375eef04?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
    date: '2025-07-02T18:00:00',
    endDate: '2025-07-02T22:00:00',
    location: 'Modern Art Museum',
    price: 0,
    attendees: 450,
    likes: 178,
    category: 'Art',
  },
  {
    id: 5,
    name: 'Yoga in the Park',
    image:
      'https://images.unsplash.com/photo-1469041797191-50ace28483c3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
    date: '2025-06-20T08:30:00',
    endDate: '2025-06-20T10:00:00',
    location: 'Riverside Park',
    price: 15,
    attendees: 120,
    likes: 89,
    category: 'Wellness',
  },
  {
    id: 6,
    name: 'Comedy Night Special',
    image:
      'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
    date: '2025-07-08T20:00:00',
    endDate: '2025-07-08T23:00:00',
    location: 'Laugh Factory',
    price: 25,
    attendees: 300,
    likes: 156,
    category: 'Comedy',
  },
];

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
};

const formatTime = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
};

const formatPrice = (price: number) => {
  if (price === 0) return 'Free';
  return `$${price.toFixed(2)}`;
};

const EventCard = ({ event }: { event: (typeof events)[0] }) => {
  const [liked, setLiked] = useState(false);

  return (
    <Card className="overflow-hidden hover-lift">
      <CardContent className="p-0">
        <div className="relative">
          <img src={event.image} alt={event.name} className="w-full h-48 object-cover" />
          {event.featured && (
            <Badge className="absolute top-4 left-4 bg-attend-orange">Featured</Badge>
          )}
          <Badge className="absolute top-4 right-4">{event.category}</Badge>
        </div>

        <div className="p-4">
          <h3 className="font-medium text-lg mb-2 line-clamp-1">{event.name}</h3>

          <div className="flex items-center gap-2 mb-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span className="text-sm">
              {formatDate(event.date)} · {formatTime(event.date)}
            </span>
          </div>

          <div className="flex items-center gap-2 mb-3 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span className="text-sm line-clamp-1">{event.location}</span>
          </div>

          <div className="flex justify-between items-center">
            <span className="font-medium">${formatPrice(event.price)}</span>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{event.attendees}</span>
              </div>

              <Button
                variant="ghost"
                size="sm"
                className={`p-1 ${liked ? 'text-green-500' : ''}`}
                onClick={() => setLiked(!liked)}
              >
                <Heart className={`h-5 w-5 ${liked ? 'fill-green-500' : ''}`} />
                <span className="sr-only">Like</span>
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const Discover = () => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const toggleCategory = (category: string) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(selectedCategories.filter(c => c !== category));
    } else {
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Discover Events</h1>
        <p className="text-muted-foreground">Find amazing events happening around you</p>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search events..." className="pl-10" />
        </div>

        <Button variant="outline" className="gap-2">
          <Filter className="h-4 w-4" />
          <span>Filter</span>
        </Button>
      </div>

      <div className="mb-6 overflow-x-auto pb-2">
        <div className="flex gap-2 min-w-max">
          {categories.map(category => (
            <Button
              key={category}
              variant={selectedCategories.includes(category) ? 'default' : 'outline'}
              size="sm"
              onClick={() => toggleCategory(category)}
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      <Tabs defaultValue="all" className="mb-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="today">Today</TabsTrigger>
          <TabsTrigger value="weekend">This Weekend</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map(event => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="today">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events
              .filter(e => new Date(e.date).toDateString() === new Date().toDateString())
              .map(event => (
                <EventCard key={event.id} event={event} />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="weekend">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events
              .filter(e => {
                const date = new Date(e.date);
                const day = date.getDay();
                return day === 0 || day === 6; // 0 is Sunday, 6 is Saturday
              })
              .map(event => (
                <EventCard key={event.id} event={event} />
              ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Discover;
