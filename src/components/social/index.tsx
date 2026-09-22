/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useRef, useEffect } from 'react';

import {
  Heart,
  MessageSquare,
  Share,
  Bookmark,
  Send,
  Calendar,
  MapPin,
  User,
  Users,
  ArrowRight,
  UserCheck,
  Play,
  Volume2,
  VolumeX,
  ThumbsUp,
  Reply,
  Rss,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { Card, CardContent, CardFooter, CardHeader } from '../ui/Card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '../ui/Carouse';
import { Badge } from '../ui/Badge';
import { Input } from '../ui/Input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../ui/tabs';
import { Textarea } from '../ui/TextArea';
import { StoriesRow } from './StoriesRow';
import { useWallPosts } from '@/contexts/WallPostsContext';
import {
  generateMoreShorts,
  mockDiscussions,
  posts,
  shortVideos,
  trendingEvents,
} from '@/data/static-data';

// Hook to check if element is visible in viewport
const useElementOnScreen = (options: IntersectionObserverInit) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  const callback = (entries: IntersectionObserverEntry[]) => {
    const [entry] = entries;
    setIsVisible(entry.isIntersecting);
  };

  useEffect(() => {
    const observer = new IntersectionObserver(callback, options);
    if (containerRef.current) observer.observe(containerRef.current);

    return () => {
      if (containerRef.current) observer.unobserve(containerRef.current);
    };
  }, [containerRef, options]);

  return { containerRef, isVisible };
};

// Short Video Component
const ShortVideoCard = ({ video }: { video: (typeof shortVideos)[0] }) => {
  const [liked, setLiked] = useState(false);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { containerRef, isVisible } = useElementOnScreen({
    root: null,
    rootMargin: '0px',
    threshold: 0.5,
  });

  useEffect(() => {
    if (videoRef.current) {
      if (isVisible) {
        videoRef.current.play().catch(error => {
          console.log('Auto-play failed:', error);
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [isVisible]);

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !muted;
      setMuted(!muted);
    }
  };

  return (
    <div ref={containerRef} className="relative bg-black rounded-lg overflow-hidden aspect-[9/16]">
      <video
        ref={videoRef}
        src={video.video.url}
        poster={video.video.poster}
        className="w-full h-full object-cover"
        loop
        muted={muted}
        playsInline
      />

      {/* Video Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="bg-black/30  text-primary dark:text-white hover:bg-black/50 rounded-full"
          onClick={toggleMute}
        >
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </Button>
      </div>

      {/* User Info and Actions */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
        <div className="flex justify-between items-end">
          {/* Left side - User info and caption */}
          <div className="flex-1 mr-4">
            <div className="flex items-center gap-2 mb-2">
              <Avatar className="h-8 w-8 border-2 border-white">
                <AvatarImage src={video.user.avatar} alt={video.user.name} />
                <AvatarFallback>{video.user.name[0]}</AvatarFallback>
              </Avatar>
              <div className="flex items-center gap-1">
                <span className=" text-primary dark:text-white font-medium text-sm">
                  @{video.user.username}
                </span>
                {video.user.isVerified && <UserCheck className="h-4 w-4 text-blue-400" />}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="text-xs border-white  text-primary dark:text-white hover:bg-white hover:text-black"
              >
                Follow
              </Button>
            </div>
            <p className=" text-primary dark:text-white text-sm line-clamp-2">{video.caption}</p>
            <p className="text-primary/70 text-xs mt-1">{video.views.toLocaleString()} views</p>
          </div>

          {/* Right side - Action buttons */}
          <div className="flex flex-col items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className=" text-primary dark:text-white hover:bg-white/20 rounded-full flex flex-col h-auto py-2"
              onClick={() => setLiked(!liked)}
            >
              <Heart className={`h-6 w-6 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
              <span className="text-xs mt-1">{liked ? video.likes + 1 : video.likes}</span>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className=" text-primary dark:text-white hover:bg-white/20 rounded-full flex flex-col h-auto py-2"
            >
              <MessageSquare className="h-6 w-6" />
              <span className="text-xs mt-1">{video.comments}</span>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className=" text-primary dark:text-white hover:bg-white/20 rounded-full flex flex-col h-auto py-2"
            >
              <Share className="h-6 w-6" />
              <span className="text-xs mt-1">{video.shares}</span>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className=" text-primary dark:text-white hover:bg-white/20 rounded-full"
            >
              <Bookmark className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const PostCard = ({ post }: { post: (typeof posts)[0] }) => {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const { containerRef, isVisible } = useElementOnScreen({
    root: null,
    rootMargin: '0px',
    threshold: 0.5,
  });

  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    videoRefs.current.forEach(videoRef => {
      if (videoRef) {
        if (isVisible) {
          videoRef.play().catch(error => {
            console.log('Auto-play failed:', error);
          });
        } else {
          videoRef.pause();
        }
      }
    });
  }, [isVisible]);

  return (
    <Card className="mb-6 overflow-hidden animate-fade-in">
      <CardHeader className="p-4 pb-0">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Avatar className="h-9 w-9">
              <AvatarImage src={post.user.avatar} alt={post.user.name} />
              <AvatarFallback>{post.user.name[0]}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="font-medium">{post.user.name}</span>
                {post.user.isVerified && (
                  <div className="text-attend-purple" title="Verified Account">
                    <UserCheck className="h-4 w-4" />
                  </div>
                )}
              </div>
              <span className="text-xs text-muted-foreground">@{post.user.username}</span>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="text-sm">
            Follow
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0 mt-4">
        <div className="relative" ref={containerRef}>
          {post.media.length === 1 ? (
            // Single media item
            <div className="relative">
              {post.media[0].type === 'video' ? (
                <video
                  ref={el => {
                    videoRefs.current[0] = el;
                  }}
                  src={post.media[0].url}
                  poster={post.media[0].poster}
                  className="w-full aspect-video object-cover"
                  loop
                  muted
                  playsInline
                />
              ) : (
                <img
                  src={post.media[0].url}
                  alt={post.event.name}
                  className="w-full aspect-video object-cover"
                />
              )}
            </div>
          ) : (
            // Multiple media items with carousel
            <Carousel className="w-full">
              <CarouselContent>
                {post.media.map((mediaItem, index) => (
                  <CarouselItem key={index}>
                    <div className="relative">
                      {mediaItem.type === 'video' ? (
                        <video
                          ref={el => {
                            videoRefs.current[index] = el;
                          }}
                          src={mediaItem.url}
                          poster={mediaItem.poster}
                          className="w-full aspect-video object-cover"
                          loop
                          muted
                          playsInline
                        />
                      ) : (
                        <img
                          src={mediaItem.url}
                          alt={`${post.event.name} ${index + 1}`}
                          className="w-full aspect-video object-cover"
                        />
                      )}
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              {post.media.length > 1 && (
                <>
                  <CarouselPrevious className="left-2" />
                  <CarouselNext className="right-2" />
                </>
              )}
            </Carousel>
          )}

          {/* Media count indicator for multiple items */}
          {post.media.length > 1 && (
            <div className="absolute top-4 left-4 bg-black/60  text-primary dark:text-white px-2 py-1 rounded-full text-xs">
              1/{post.media.length}
            </div>
          )}

          <div className="absolute bottom-4 left-4 bg-black/60  text-primary dark:text-white px-3 py-1 rounded-full text-xs flex items-center gap-1.5">
            <Calendar className="h-3 w-3" />
            <span>
              {new Date(post.event.date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
              })}
            </span>
            <MapPin className="h-3 w-3 ml-2" />
            <span>{post.event.location}</span>
          </div>
          <Badge className="absolute top-4 right-4 bg-attend-purple text-primary">
            {post.event.name}
          </Badge>
        </div>

        <div className="p-4">
          <p className="text-sm">{post.caption}</p>

          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                className={`gap-1 ${liked ? 'text-red-500' : ''}`}
                onClick={() => setLiked(!liked)}
              >
                <Heart className={`h-5 w-5 ${liked ? 'fill-red-500' : ''}`} />
                <span>{liked ? post.likes + 1 : post.likes}</span>
              </Button>

              <Button variant="ghost" size="sm" className="gap-1">
                <MessageSquare className="h-5 w-5" />
                <span>{post.comments}</span>
              </Button>

              <Button variant="ghost" size="sm">
                <Share className="h-5 w-5" />
              </Button>
            </div>

            <Button variant="ghost" size="sm" onClick={() => setSaved(!saved)}>
              <Bookmark className={`h-5 w-5 ${saved ? 'fill-primary' : ''}`} />
            </Button>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              {post.event.attendees.toLocaleString()} attendees
            </span>
          </div>
          <span className="text-xs text-muted-foreground">{post.timestamp}</span>
        </div>
      </CardFooter>
    </Card>
  );
};

const WallPostCard = ({
  post,
  onToggleLike,
  onToggleShare,
  onToggleComments,
  onAddComment,
  onUpdateCommentText,
}: {
  post: any;
  onToggleLike: (id: number) => void;
  onToggleShare: (id: number) => void;
  onToggleComments: (id: number) => void;
  onAddComment: (id: number, comment: any) => void;
  onUpdateCommentText: (id: number, text: string) => void;
}) => {
  return (
    <Card className="mb-6 overflow-hidden animate-fade-in">
      <CardHeader className="p-4 pb-0">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Avatar className="h-9 w-9">
              <AvatarImage src={post.userAvatar} alt={post.userName} />
              <AvatarFallback>{post.userName[0]}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="font-medium">{post.userName}</span>
                {post.isVerified && (
                  <div className="text-attend-purple" title="Verified Account">
                    <UserCheck className="h-4 w-4" />
                  </div>
                )}
              </div>
              <span className="text-xs text-muted-foreground">@{post.username}</span>
            </div>
          </div>
          <span className="text-xs text-muted-foreground">{post.timestamp}</span>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <p className="text-sm mb-4">{post.content}</p>

        <div className="flex items-center gap-4 pt-3 border-t">
          <Button
            variant="ghost"
            size="sm"
            className={`gap-1 ${post.isLiked ? 'text-primary' : ''}`}
            onClick={() => onToggleLike(post.id)}
          >
            <Heart className={`h-5 w-5 ${post.isLiked ? 'fill-current' : ''}`} />
            <span>{post.likes}</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="gap-1"
            onClick={() => onToggleComments(post.id)}
          >
            <MessageSquare className="h-5 w-5" />
            <span>{post.comments.length}</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className={post.isShared ? 'text-primary' : ''}
            onClick={() => onToggleShare(post.id)}
          >
            <Share className={`h-5 w-5 ${post.isShared ? 'fill-current' : ''}`} />
            <span>{post.shares}</span>
          </Button>
        </div>

        {post.showComments && (
          <div className="mt-4 pt-4 border-t space-y-4">
            {post.comments.length > 0 && (
              <div className="space-y-3">
                {post.comments.map((comment: any) => (
                  <div key={comment.id} className="flex gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={comment.authorAvatar} alt={comment.author} />
                      <AvatarFallback>
                        <User className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 bg-muted rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-sm">{comment.author}</p>
                        <p className="text-xs text-muted-foreground">{comment.timestamp}</p>
                      </div>
                      <p className="text-sm">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage
                  src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80"
                  alt="You"
                />
                <AvatarFallback>
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 flex gap-2">
                <Textarea
                  placeholder="Write a comment..."
                  value={post.newComment || ''}
                  onChange={e => onUpdateCommentText(post.id, e.target.value)}
                  className="min-h-[60px] flex-1"
                />
                <Button
                  size="sm"
                  onClick={() =>
                    onAddComment(post.id, {
                      author: 'You',
                      authorAvatar:
                        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
                      content: post.newComment,
                    })
                  }
                  disabled={!post.newComment?.trim()}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const Index = () => {
  const { wallPosts, toggleLike, toggleShare, toggleComments, addComment, updateCommentText } =
    useWallPosts();
  const [likedEvents, setLikedEvents] = useState<number[]>([]);
  const [displayedShorts, setDisplayedShorts] = useState(shortVideos);
  const [shortsLoading, setShortsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [discussions, setDiscussions] = useState(mockDiscussions);
  const [newDiscussion, setNewDiscussion] = useState({ title: '', content: '' });

  const loadMoreShorts = () => {
    setShortsLoading(true);
    // Simulate loading delay
    setTimeout(() => {
      const nextId = displayedShorts.length + 1;
      const newShorts = generateMoreShorts(nextId, 25);
      setDisplayedShorts(prev => [...prev, ...newShorts]);
      setShortsLoading(false);
    }, 1000);
  };

  const toggleLikeEvent = (eventId: number) => {
    setLikedEvents(prev =>
      prev.includes(eventId) ? prev.filter(id => id !== eventId) : [...prev, eventId]
    );
  };

  const handleLikeDiscussion = (discussionId: number) => {
    setDiscussions(prev =>
      prev.map(discussion =>
        discussion.id === discussionId ? { ...discussion, likes: discussion.likes + 1 } : discussion
      )
    );
  };

  const handleNewDiscussion = () => {
    if (newDiscussion.title && newDiscussion.content) {
      const discussion = {
        id: Date.now(),
        author: 'You',
        authorAvatar:
          'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        title: newDiscussion.title,
        content: newDiscussion.content,
        timestamp: 'Just now',
        likes: 0,
        replies: 0,
        groupName: 'General',
      };
      setDiscussions(prev => [discussion, ...prev]);
      setNewDiscussion({ title: '', content: '' });
    }
  };

  // Get events that should appear in "My Events" (only liked events)
  const myEvents = trendingEvents.filter(event => likedEvents.includes(event.id));

  // Get events that should appear in "Trending Events" (only non-liked events)
  const availableTrendingEvents = trendingEvents.filter(event => !likedEvents.includes(event.id));

  // Filter posts by selected category
  const filteredPosts = selectedCategory
    ? posts.filter(post => post.category === selectedCategory)
    : posts;

  // Combine wall posts and event posts, sort by timestamp
  const allFeedItems = [
    ...wallPosts.map(p => ({ ...p, type: 'wall' })),
    ...filteredPosts.map(p => ({ ...p, type: 'event' })),
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Stories Section */}
      <div className="mb-6">
        <StoriesRow
          categories={availableInterests}
          selectedCategory={selectedCategory}
          onCategorySelect={setSelectedCategory}
        />
      </div>

      {/* Content Tabs */}
      <Tabs defaultValue="feed" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="feed" className="flex items-center gap-2">
            <Rss className="h-4 w-4" />
            Feed
          </TabsTrigger>
          <TabsTrigger value="discussions" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Discussions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="feed">
          <div className="flex gap-8">
            <div className="flex-1 min-w-0">
              <div className="space-y-6">
                {allFeedItems.length > 0 ? (
                  allFeedItems.map((item: any) =>
                    item.type === 'wall' ? (
                      <WallPostCard
                        key={`wall-${item.id}`}
                        post={item}
                        onToggleLike={toggleLike}
                        onToggleShare={toggleShare}
                        onToggleComments={toggleComments}
                        onAddComment={addComment}
                        onUpdateCommentText={updateCommentText}
                      />
                    ) : (
                      <PostCard key={`event-${item.id}`} post={item} />
                    )
                  )
                ) : (
                  <Card className="p-8 text-center">
                    <Button
                      variant="link"
                      onClick={() => setSelectedCategory(null)}
                      className="mt-2"
                    >
                      View all posts
                    </Button>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="discussions" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 font-semibold">
                <MessageSquare className="h-5 w-5" />
                Start a Discussion
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Input
                  placeholder="Discussion title..."
                  value={newDiscussion.title}
                  onChange={e => setNewDiscussion(prev => ({ ...prev, title: e.target.value }))}
                />
              </div>
              <div>
                <Input
                  placeholder="What would you like to discuss?"
                  value={newDiscussion.content}
                  onChange={e => setNewDiscussion(prev => ({ ...prev, content: e.target.value }))}
                />
              </div>
              <Button onClick={handleNewDiscussion} className="w-full">
                <Send className="h-4 w-4 mr-2" />
                Post Discussion
              </Button>
            </CardContent>
          </Card>

          {/* Discussions Feed */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Recent Discussions</h3>
              <p className="text-sm text-muted-foreground">{discussions.length} discussions</p>
            </div>

            {discussions.map(discussion => (
              <Card key={discussion.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <Avatar>
                      <AvatarImage src={discussion.authorAvatar} alt={discussion.author} />
                      <AvatarFallback>
                        {discussion.author
                          .split(' ')
                          .map(n => n[0])
                          .join('')}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{discussion.title}</h4>
                        <Badge variant="outline" className="text-xs">
                          {discussion.groupName}
                        </Badge>
                      </div>

                      <p className="text-muted-foreground">{discussion.content}</p>

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="font-medium">{discussion.author}</span>
                        <span>•</span>
                        <span>{discussion.timestamp}</span>
                      </div>

                      <div className="flex items-center gap-4 pt-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleLikeDiscussion(discussion.id)}
                          className="flex items-center gap-1 text-muted-foreground hover:text-primary"
                        >
                          <ThumbsUp className="h-4 w-4" />
                          <span>{discussion.likes}</span>
                        </Button>

                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex items-center gap-1 text-muted-foreground hover:text-primary"
                        >
                          <Reply className="h-4 w-4" />
                          <span>{discussion.replies} replies</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Helper constant to make interests data available in the component scope
const availableInterests = [
  { id: 'music', name: 'Music', emoji: '🎵', color: 'bg-purple-100' },
  { id: 'tech', name: 'Technology', emoji: '💻', color: 'bg-blue-100' },
  { id: 'food', name: 'Food & Dining', emoji: '🍔', color: 'bg-yellow-100' },
  { id: 'art', name: 'Art & Culture', emoji: '🎨', color: 'bg-pink-100' },
  { id: 'sports', name: 'Sports', emoji: '⚽', color: 'bg-green-100' },
  { id: 'travel', name: 'Travel', emoji: '✈️', color: 'bg-indigo-100' },
  { id: 'fashion', name: 'Fashion', emoji: '👗', color: 'bg-red-100' },
  { id: 'gaming', name: 'Gaming', emoji: '🎮', color: 'bg-violet-100' },
  { id: 'fitness', name: 'Fitness', emoji: '💪', color: 'bg-orange-100' },
  { id: 'business', name: 'Business', emoji: '💼', color: 'bg-cyan-100' },
];

export default Index;
