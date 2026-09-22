/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
// "use client";

// import React, { useState } from "react";
// import CategoryFilter from "./filters/CategoryFilter";
// import EventTabs from "./tabs/EventTabs";
// import DiscoverEvents from "./discover/DiscoverEvents";
// import MyEvents from "./my/MyEvents";
// import ErrorBoundary from "@/components/common/ErrorBoundary";
// import SearchInput from "@/components/ui/SearchInput";

// const EventsLayout = React.memo(() => {
//   const [activeTab, setActiveTab] = useState<"discover" | "my">("discover");
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedCategory, setSelectedCategory] = useState<string>("");

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <div className="max-w-7xl mx-auto px-4 py-6">
//         {/* Header */}
//         <div className="flex items-center justify-between mb-6">
//           <h1 className="text-3xl font-bold text-gray-900">Events</h1>

//           <SearchInput
//             value={searchQuery}
//             onChange={setSearchQuery}
//             placeholder="Search events..."
//             className="w-96"
//             debounceMs={300}
//           />
//         </div>

//         {/* Category Filter */}
//         <CategoryFilter
//           selectedCategory={selectedCategory}
//           onCategoryChange={setSelectedCategory}
//         />

//         {/* Tabs */}
//         <EventTabs
//           activeTab={activeTab}
//           onTabChange={setActiveTab}
//         />

//         {/* Content */}
//         <div className="mt-6">
//           <ErrorBoundary>
//             {activeTab === "discover" ? (
//               <DiscoverEvents
//                 searchQuery={searchQuery}
//                 selectedCategory={selectedCategory}
//               />
//             ) : (
//               <MyEvents />
//             )}
//           </ErrorBoundary>
//         </div>
//       </div>
//     </div>
//   );
// });

// EventsLayout.displayName = "EventsLayout";

// export default EventsLayout;

'use client';
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Search, Calendar, MapPin, Users, ListFilter, TrendingUp, UserCheck } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { ScrollArea, ScrollBar } from '../ui/SocialArea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';
import { useMyEvents } from '@/hooks/useEvents';
import { useUserStore } from '@/stores/userStore';
import EventSearchPopup, { SearchFilters } from './searchPopup/EventSearchPopup';
import { useCategories } from '@/hooks/useCategories';
import DiscoverEvents from './discover/DiscoverEvents';
import LocationSelector from './searchPopup/LocationSelector';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api-client';
import { CategorySkeleton, MyEventCardSkeleton } from './discover/DiscoverEventsSkeleton';
import { EventWithDetails, UserEventStatus } from '@/types/event';
import RedirectOverlay from '@/components/RedirectOverlay/RedirectOverlay';

interface EventProps {
  event: EventWithDetails;
  initialUserStatus?: UserEventStatus | null;
}

const formatDateForMyEvents = (dateString: string | Date) => {
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const buildMyEventsFilters = (filter: string) => {
  switch (filter) {
    case 'published':
      return { status: 'published' };

    case 'draft':
      return { status: 'draft' };

    case 'liked':
      return { liked: true };

    case 'signed_up':
    case 'ticket':
      return { signedUp: true };

    case 'all':
    default:
      return {}; // 🚨 no filters
  }
};
const MyEventCard = ({ event }: { event: EventWithDetails }) => {
  const router = useRouter();
  const isPast = new Date(event.endDate) < new Date();
  const { user } = useAuth();
  const isOwner = user?.id === event.organizer?.userId;
  const hasAccess = isOwner;
  const [userStatus, setUserStatus] = useState<UserEventStatus | null>(
    typeof event.userStatus === 'object' ? event.userStatus : null
  );
  const [redirectOverlay, setRedirectOverlay] = useState({ visible: false });
  const eventImage = (() => {
    if (Array.isArray(event.coverImages) && event.coverImages.length > 0) {
      return event.coverImages[0];
    }
    if (typeof event.coverImages === 'string') {
      return event.coverImages;
    }
    return '/assets/images (1).png';
  })();
  const venueName = event.venue?.name || 'Venue TBA';

  const formatEventTime = (dateString: string | Date) => {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const getEventStatusBadge = () => {
    if (event.eventStatus === 'draft') {
      return (
        <Badge variant="default" className="bg-gray-100 text-gray-800">
          Draft
        </Badge>
      );
    }
    if (event.eventStatus === 'published') {
      return (
        <Badge variant="default" className="bg-green-100 text-green-800">
          Published
        </Badge>
      );
    }
    if (event.eventStatus === 'cancelled') {
      return (
        <Badge variant="default" className="bg-red-100 text-red-800">
          Cancelled
        </Badge>
      );
    }
    return null;
  };

  const handleChatClick = () => {
    setRedirectOverlay({ visible: true });
    setTimeout(() => router.push(`/events/${event.slug}/chat`), 1000);
  };

  const handleViewDetails = () => {
    setRedirectOverlay({ visible: true });
    setTimeout(() => router.push(`/events/${event.slug}`), 1000);
  };

  const handleEditEvent = () => {
    setRedirectOverlay({ visible: true });
    setTimeout(() => router.push(`/events/${event.slug}/edit`), 1000);
  };

  const handleViewTickets = () => {
    setRedirectOverlay({ visible: true });
    setTimeout(() => router.push(`/events/${event.slug}/ticket`), 1000);
  };

  const handleEditDraft = () => {
    setRedirectOverlay({ visible: true });
    setTimeout(() => router.push(`/events/${event.slug}/edit`), 1000);
  };

  // Remove per-card fetching; parent passes status via event.userStatus
  //  useEffect(() => {
  //   if (!event?.id) return;
  //   if (!user) {
  //     setUserStatus(null);
  //     return;
  //   }
  //   const fetchStatus = async () => {
  //     try {
  //       const result = await apiClient.get(`/events/${event.id}/user-status`);
  //       setUserStatus(result.data);
  //     } catch {
  //       setUserStatus(prev => prev);
  //     }
  //   };
  //   fetchStatus();
  // }, [user, event?.id]);

  const hasTickets = (() => {
    const status = userStatus || (typeof event.userStatus === 'object' ? event.userStatus : null);
    if (status && typeof status === 'object') {
      if (Array.isArray(status.tickets) && status.tickets.length > 0) return true;
      if (typeof status.ticketCount === 'number' && status.ticketCount > 0) return true;
      if (status.isAttending === true) return true;
    }
    if (Array.isArray(event.tickets)) {
      const purchasedTotal = event.tickets.reduce(
        (sum: number, t) => sum + (t.purchasedByUser || 0),
        0
      );
      if (purchasedTotal > 0) return true;
    }
    return false;
  })();

  return (
    <>
      <RedirectOverlay visible={redirectOverlay.visible} />
      <Card className="hover-lift overflow-hidden md:min-h-[298px]">
        <div className="md:flex">
          <div className="md:w-1/3 relative">
            <div className="absolute top-2 right-2 z-10 md:hidden">{getEventStatusBadge()}</div>
            <img
              src={eventImage}
              alt={event.title}
              className="w-full md:min-h-[298px] h-48  object-cover"
            />
          </div>
          <CardContent className="md:w-2/3 p-4">
            <div className="flex flex-wrap justify-between items-start mb-2 gap-2">
              <div className="flex-1">
                <div className="flex gap-2 mb-1">
                  <h3 className="text-lg font-semibold">{event.title}</h3>
                  {event.isFree && (
                    <Badge
                      variant="outline"
                      className="text-xs bg-green-50 text-green-700 border-green-200 h-fit mt-1"
                    >
                      Free
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  {event.description && event.description.length > 150 ? (
                    <>
                      {event.description.slice(0, 150)}...
                      <span
                        onClick={e => {
                          e.stopPropagation();
                          handleViewDetails();
                        }}
                        className="ml-1  text-primary dark:text-white cursor-pointer hover:underline font-medium inline-block"
                      >
                        Read more
                      </span>
                    </>
                  ) : (
                    event.description
                  )}
                </p>
              </div>
              <span className="mt-0.5 hidden md:block">{getEventStatusBadge()}</span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>
                  {formatDateForMyEvents(event.startDate)} at {formatEventTime(event.startDate)}
                </span>
                {isPast && (
                  <Badge variant="outline" className="text-xs">
                    Past Event
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{venueName}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>
                  {event.capacity} capacity • {event.checkInCount} checked in
                </span>
              </div>
              {event.eventType && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Badge variant="outline" className="text-xs">
                    {event.eventType === 'private' ? 'Private' : 'Public'}
                  </Badge>
                  <span className="text-xs">{event.eventCode}</span>
                </div>
              )}
            </div>

            <div className="flex gap-2 flex-wrap">
              {/* {!isPast && event.eventStatus === 'draft' && (
              <Button size="sm" onClick={handleEditDraft}>
                Edit Draft
              </Button>
            )}

            {!isPast && (
              <>
                {isOwner && (
                  <Button size="sm" onClick={handleEditEvent}>
                    Edit
                  </Button>
                )}
              </>
            )} */}

              {!isPast &&
                (event.eventStatus === 'draft' ? (
                  <Button size="sm" onClick={handleEditDraft}>
                    Edit Draft
                  </Button>
                ) : (
                  isOwner && (
                    <Button size="sm" onClick={handleEditEvent}>
                      Edit
                    </Button>
                  )
                ))}

              <Button size="sm" onClick={handleViewDetails}>
                View Details
              </Button>

              {hasTickets && (
                <Button
                  size="sm"
                  onClick={handleViewTickets}
                  // className="bg-green-600 hover:bg-green-700"
                >
                  <UserCheck className="h-4 w-4" />
                  View Tickets
                </Button>
              )}

              {hasAccess && event.eventStatus === 'published' && (
                <Button variant="outline" size="sm" onClick={handleChatClick}>
                  Chat
                </Button>
              )}
            </div>
          </CardContent>
        </div>
      </Card>
    </>
  );
};

// Skeleton for the filter bar
const MyEventsFilterSkeleton = () => {
  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      <div className="flex-1">
        <div className="flex gap-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-10 w-24 bg-muted animate-pulse rounded" />
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="h-4 w-4 bg-muted animate-pulse rounded" />
        <div className="h-10 w-[180px] bg-muted animate-pulse rounded" />
      </div>
    </div>
  );
};

const Events = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [myEventsTab, setMyEventsTab] = useState<'all' | 'upcoming' | 'past'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const { organizer } = useUserStore();
  const { categories, loading: categoriesLoading } = useCategories();
  const apiFilters = buildMyEventsFilters(categoryFilter);
  const [userStatusesMap, setUserStatusesMap] = useState<Record<string, UserEventStatus>>({});
  const fetchedIdsRef = useRef<Set<string>>(new Set());
  const {
    events: myEventsData,
    loading,
    error,
    loadMore,
    hasMore,
  } = useMyEvents({
    // timeFilter: myEventsTab, // Removed to prevent refetching and count changes
    organizerId: organizer?.id,
    ...apiFilters,
  });
  console.log(myEventsData, 'myEventsData');

  const allEvents = myEventsData || [];
  const upcomingEvents = allEvents.filter(event => new Date(event.endDate) >= new Date());
  const pastEvents = allEvents.filter(event => new Date(event.endDate) < new Date());

  // Filter events for display based on active tab
  const displayedEvents = (() => {
    switch (myEventsTab) {
      case 'upcoming':
        return upcomingEvents;
      case 'past':
        return pastEvents;
      case 'all':
      default:
        return allEvents;
    }
  })();
  // One-time aggregated user-status fetch for current list
  const displayedIds = useMemo(() => displayedEvents.map(e => e.id), [displayedEvents]);
  const fetchStatusesForDisplayed = useCallback(async () => {
    const missingIds = displayedIds.filter(id => !fetchedIdsRef.current.has(id));
    if (missingIds.length === 0) return;
    try {
      const results = await Promise.all(
        missingIds.map(id =>
          apiClient.get(`/events/${id}/user-status`).then(res => ({ id, data: res.data }))
        )
      );
      const next = { ...userStatusesMap };
      for (const { id, data } of results) {
        next[id] = data;
        fetchedIdsRef.current.add(id);
      }
      setUserStatusesMap(next);
    } catch {
      // ignore per-item errors
    }
  }, [displayedIds, userStatusesMap]);
  useEffect(() => {
    fetchStatusesForDisplayed();
  }, [fetchStatusesForDisplayed]);
  const displayedWithStatus = useMemo(
    () =>
      displayedEvents.map(e => {
        if (userStatusesMap[e.id]) {
          return { ...e, userStatus: userStatusesMap[e.id] } as EventWithDetails & {
            userStatus: UserEventStatus;
          };
        }
        return e;
      }),
    [displayedEvents, userStatusesMap]
  );
  const [timeFilter, setTimeFilter] = useState<'all' | 'today' | 'weekend'>('all');
  const [activeTab, setActiveTab] = useState<'discover' | 'my-events'>('discover');
  const [searchQuery, setSearchQuery] = useState('');
  const [discoverFilters, setDiscoverFilters] = useState<Partial<SearchFilters>>({});
  const [locationData, setLocationData] = useState<{
    lat?: number;
    lng?: number;
    country?: string;
    state?: string;
    city?: string;
    address?: string;
  }>({});

  const handleSearchFilters = useCallback((filters: SearchFilters) => {
    setDiscoverFilters(filters);
    if (filters.category !== undefined) {
      setSelectedCategory(filters.category);
    }
  }, []);

  const handleLocationChange = useCallback(
    (
      location: {
        lat?: number;
        lng?: number;
        country?: string;
        state?: string;
        city?: string;
        address?: string;
      } | null
    ) => {
      if (location === null) {
        setLocationData({});
      } else {
        setLocationData(location);
      }
    },
    []
  );

  const { user } = useAuth();
  const router = useRouter();
  const isUnauthMyEvents = !user;
  const sessionExpired =
    typeof error === 'string' && /session|expired|sign in|unauthorized/i.test(error) && true;

  return (
    <div className="mb-15 md:mb-0">
      <Tabs
        value={activeTab}
        onValueChange={v => setActiveTab(v as 'discover' | 'my-events')}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="discover">Discover Events</TabsTrigger>
          <TabsTrigger value="my-events">My Events</TabsTrigger>
        </TabsList>

        <TabsContent value="discover">
          <div className="mb-8">
            <div className="flex justify-center">
              <div className="w-full max-w-4xl">
                {categoriesLoading ? (
                  <CategorySkeleton />
                ) : (
                  <ScrollArea className="w-full whitespace-nowrap">
                    <div className="flex gap-3 p-4 pb-2 justify-center">
                      <button
                        onClick={() => setSelectedCategory('')}
                        className={cn(
                          'flex flex-col items-center gap-2 min-w-[72px] p-3 rounded-lg transition-all hover:scale-105',
                          selectedCategory === ''
                            ? 'bg-primary text-primary-foreground shadow-md'
                            : 'bg-muted hover:bg-muted/80'
                        )}
                      >
                        <div className="text-2xl">✨</div>
                        <span className="text-xs font-medium text-center">All</span>
                      </button>

                      {categories.map(category => (
                        <button
                          key={category.id}
                          onClick={() => setSelectedCategory(category.id)}
                          className={cn(
                            'flex flex-col items-center gap-2 min-w-[72px] p-3 rounded-lg transition-all hover:scale-105',
                            selectedCategory === category.id
                              ? 'bg-primary text-primary-foreground shadow-md'
                              : 'bg-muted hover:bg-muted/80'
                          )}
                        >
                          <div className="text-2xl">{category.emoji}</div>
                          <span className="text-xs font-medium text-center">{category.name}</span>
                        </button>
                      ))}
                    </div>
                    <ScrollBar orientation="horizontal" />
                  </ScrollArea>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="discover">
          <div className="w-full max-w-4xl px-4 flex flex-wrap sm:flex-nowrap items-center gap-3 mx-auto">
            <LocationSelector
              currentLocation={locationData.city || locationData.address || 'Select location'}
              onLocationChange={handleLocationChange}
            />
            <EventSearchPopup
              categories={categories}
              onSearch={handleSearchFilters}
              initialCategory={selectedCategory}
            />
          </div>
        </TabsContent>

        <TabsContent value="discover">
          {/* <div className="mb-8">
            <div className="flex justify-center">
              <div className="w-full max-w-4xl">
                {categoriesLoading ? (
                  <CategorySkeleton />
                ) : (
                  <ScrollArea className="w-full whitespace-nowrap">
                    <div className="flex gap-3 p-4 pb-2 justify-center">
                      <button
                        onClick={() => setSelectedCategory('')}
                        className={cn(
                          'flex flex-col items-center gap-2 min-w-[72px] p-3 rounded-lg transition-all hover:scale-105',
                          selectedCategory === ''
                            ? 'bg-primary text-primary-foreground shadow-md'
                            : 'bg-muted hover:bg-muted/80'
                        )}
                      >
                        <div className="text-2xl">✨</div>
                        <span className="text-xs font-medium text-center">All</span>
                      </button>

                      {categories.map(category => (
                        <button
                          key={category.id}
                          onClick={() => setSelectedCategory(category.id)}
                          className={cn(
                            'flex flex-col items-center gap-2 min-w-[72px] p-3 rounded-lg transition-all hover:scale-105',
                            selectedCategory === category.id
                              ? 'bg-primary text-primary-foreground shadow-md'
                              : 'bg-muted hover:bg-muted/80'
                          )}
                        >
                          <div className="text-2xl">{category.emoji}</div>
                          <span className="text-xs font-medium text-center">{category.name}</span>
                        </button>
                      ))}
                    </div>
                    <ScrollBar orientation="horizontal" />
                  </ScrollArea>
                )}
              </div>
            </div>
          </div> */}

          <DiscoverEvents
            searchQuery={discoverFilters.query || searchQuery}
            selectedCategory={discoverFilters.category || selectedCategory}
            filters={{ ...discoverFilters, ...locationData }}
          />
        </TabsContent>

        <TabsContent value="my-events">
          <div className="max-w-4xl mx-auto">
            {isUnauthMyEvents || sessionExpired ? (
              <div className="bg-muted rounded-xl shadow-sm p-8 text-center">
                <h3 className="text-xl font-semibold mb-2">Want to see your events?</h3>
                <p className="text-muted-foreground mb-6">
                  Log in to access your Account Event History.
                </p>
                <div className="flex justify-center gap-3">
                  <Button onClick={() => router.push('/login')}>Login</Button>
                  <Button variant="outline" onClick={() => setActiveTab('discover')}>
                    Go Back
                  </Button>
                </div>
              </div>
            ) : loading && myEventsData.length === 0 ? (
              <>
                <MyEventsFilterSkeleton />
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <MyEventCardSkeleton key={i} />
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                  <Tabs
                    className="flex-1"
                    value={myEventsTab}
                    onValueChange={value => setMyEventsTab(value as 'all' | 'upcoming' | 'past')}
                  >
                    <TabsList>
                      <TabsTrigger value="all">All Events ({allEvents.length})</TabsTrigger>
                      <TabsTrigger value="upcoming">Upcoming ({upcomingEvents.length})</TabsTrigger>
                      <TabsTrigger value="past">Past ({pastEvents.length})</TabsTrigger>
                    </TabsList>
                  </Tabs>

                  <div className="flex items-center gap-2">
                    <ListFilter className="h-4 w-4 text-muted-foreground" />
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Events</SelectItem>
                        <SelectItem value="published">Published</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="ticket">With Tickets</SelectItem>
                        <SelectItem value="signed_up">Signed Up</SelectItem>
                        <SelectItem value="liked">Liked</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {error && (
                  <div className="text-center py-12">
                    <p className="text-red-500">Error: {error}</p>
                  </div>
                )}

                {!error && (
                  <>
                    <div className="space-y-4">
                      {displayedWithStatus.map(event => (
                        <MyEventCard key={event.id} event={event} />
                      ))}
                    </div>

                    {displayedEvents.length === 0 && !loading && (
                      <div className="text-center py-12">
                        <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No events found</h3>
                        <p className="text-muted-foreground">
                          {categoryFilter !== 'all'
                            ? `No events found for the selected category.`
                            : myEventsTab === 'upcoming'
                              ? "You don't have any upcoming events."
                              : myEventsTab === 'past'
                                ? "You don't have any past events."
                                : "Start exploring events and they'll appear here."}
                        </p>
                      </div>
                    )}

                    {hasMore && myEventsData.length > 0 && (
                      <div className="text-center mt-6">
                        <Button onClick={loadMore} disabled={loading}>
                          {loading ? 'Loading...' : 'Load More Events'}
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Events;
