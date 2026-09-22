/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useWallPosts } from '@/contexts/WallPostsContext';
import { Card, CardContent } from '../ui/Card';
import {
  Bookmark,
  Calendar1,
  Clock,
  CreditCard,
  FileText,
  Filter,
  Grid,
  Heart,
  MessageSquare,
  MoreHorizontal,
  Play,
  Repeat2,
  Send,
  Settings,
  Share2,
  Star,
  Ticket,
  User,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { useEffect, useRef, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import InterestsSelector, { UserInterest } from './InterestSelector';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/TextArea';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/Accordion';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/Dialog';
import { Label } from '../ui/Label';
import { Input } from '../ui/Input';
import { Calendar } from '../ui/Calendar';
import { useRouter } from 'next/navigation';
import TalentReviews from './TalentReviews';

const availableInterests = [
  { id: 'music', name: 'Music', emoji: '🎵' },
  { id: 'tech', name: 'Technology', emoji: '💻' },
  { id: 'food', name: 'Food & Dining', emoji: '🍔' },
  { id: 'art', name: 'Art & Culture', emoji: '🎨' },
  { id: 'sports', name: 'Sports', emoji: '⚽' },
  { id: 'travel', name: 'Travel', emoji: '✈️' },
  { id: 'fashion', name: 'Fashion', emoji: '👗' },
  { id: 'gaming', name: 'Gaming', emoji: '🎮' },
  { id: 'fitness', name: 'Fitness', emoji: '💪' },
  { id: 'business', name: 'Business', emoji: '💼' },
];

// Mock user data
const userData = {
  name: 'Alex Johnson',
  username: 'alexj',
  avatar:
    'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
  bio: 'Event photographer and music lover. Always looking for the next great experience.',
  location: 'New York, NY',
  city: 'New York',
  following: 284,
  followers: 1250,
  isVerified: true,
  hasBookOneOnOne: true,
  videoChatRating: 4.8,
  replyRate: 92,
  priorityMessageFee: 10,
  interests: ['music', 'tech', 'food', 'art', 'travel', 'fitness'],
};

// Mock wall posts
const wallPosts = [
  {
    id: 1,
    author: 'Sarah M.',
    authorAvatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    content:
      'Alex is such an inspiring person! Always brings positive energy to every event. Lucky to call you a friend! 🌟',
    timestamp: '2 hours ago',
    approved: true,
  },
  {
    id: 2,
    author: 'Mike R.',
    authorAvatar:
      'https://images.unsplash.com/photo-1599566150163-29194dcaad36?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    content:
      'Your photography skills are incredible! Thanks for capturing all those amazing moments at the festival.',
    timestamp: '1 day ago',
    approved: true,
  },
  {
    id: 3,
    author: 'Emma K.',
    authorAvatar:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    content: 'One of the most genuine and creative people I know. Keep shining! ✨',
    timestamp: '3 days ago',
    approved: true,
  },
  {
    id: 4,
    author: 'David P.',
    authorAvatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    content: 'Great collaborating with you on the last project!',
    timestamp: '5 hours ago',
    approved: false,
  },
  {
    id: 5,
    author: 'Jessica T.',
    authorAvatar:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    content:
      'Your passion for music is contagious! Thanks for introducing me to so many great artists 🎶',
    timestamp: '4 days ago',
    approved: true,
  },
  {
    id: 6,
    author: 'Carlos M.',
    authorAvatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    content: "Always impressed by your creativity and dedication. You're a true professional!",
    timestamp: '5 days ago',
    approved: true,
  },
  {
    id: 7,
    author: 'Rachel W.',
    authorAvatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    content: "Best travel companion ever! Can't wait for our next adventure together 🌍",
    timestamp: '1 week ago',
    approved: true,
  },
  {
    id: 8,
    author: 'Tom B.',
    authorAvatar:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    content: 'Your positive attitude and work ethic are truly admirable. Keep crushing it!',
    timestamp: '8 hours ago',
    approved: false,
  },
  {
    id: 9,
    author: 'Nina L.',
    authorAvatar:
      'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    content:
      "Thanks for always being there when I needed someone to talk to. You're an amazing friend! 💙",
    timestamp: '1 week ago',
    approved: true,
  },
  {
    id: 10,
    author: 'Jason H.',
    authorAvatar:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    content: 'Your eye for detail in photography is unmatched. Every shot tells a story!',
    timestamp: '2 weeks ago',
    approved: true,
  },
  {
    id: 11,
    author: 'Lisa C.',
    authorAvatar:
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    content: "Had such a great time at the concert with you! Let's do it again soon 🎤",
    timestamp: '3 days ago',
    approved: false,
  },
  {
    id: 12,
    author: 'Kevin F.',
    authorAvatar:
      'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    content:
      'You have such a unique perspective on art and culture. Always enjoy our conversations!',
    timestamp: '2 weeks ago',
    approved: true,
  },
  {
    id: 13,
    author: 'Amanda S.',
    authorAvatar:
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    content: "Your energy lights up every room you enter! So glad we're friends 🌟",
    timestamp: '3 weeks ago',
    approved: true,
  },
  {
    id: 14,
    author: 'Ryan K.',
    authorAvatar:
      'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    content:
      'Thanks for the tech tips! You really know your stuff when it comes to gadgets and software 💻',
    timestamp: '4 weeks ago',
    approved: true,
  },
];

// For demo purposes, we're viewing as the profile owner
const isOwnProfile = true;

// Mock post data with additional social media fields
const userPosts = [
  {
    id: 1,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Summer Music Festival',
    caption: 'What an incredible night at the summer music festival! 🎵',
    author: 'Alex Johnson',
    authorAvatar:
      'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    timestamp: '2 hours ago',
    likes: 127,
    comments: [
      {
        id: 1,
        author: 'Sarah M.',
        content: 'Looks amazing! Wish I was there 🎶',
        timestamp: '1 hour ago',
      },
      {
        id: 2,
        author: 'Mike R.',
        content: 'The lighting in this shot is perfect!',
        timestamp: '45 mins ago',
      },
    ],
  },
  {
    id: 2,
    type: 'video',
    media:
      'https://assets.mixkit.co/videos/preview/mixkit-woman-dancing-at-a-concert-1216-large.mp4',
    poster:
      'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Tech Conference 2025',
    duration: '1:23',
    caption: 'Learning so much at this tech conference! Innovation everywhere 💻',
    author: 'Alex Johnson',
    authorAvatar:
      'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    timestamp: '1 day ago',
    likes: 89,
    comments: [
      {
        id: 1,
        author: 'Emma K.',
        content: 'Which sessions are you attending?',
        timestamp: '20 hours ago',
      },
    ],
  },
  {
    id: 3,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1721322800607-8c38375eef04?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Art Gallery Opening',
    caption: 'Contemporary art at its finest! This gallery opening was inspiring ✨',
    author: 'Alex Johnson',
    authorAvatar:
      'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    timestamp: '3 days ago',
    likes: 156,
    comments: [
      {
        id: 1,
        author: 'David P.',
        content: 'The colors in this piece are incredible!',
        timestamp: '2 days ago',
      },
      {
        id: 2,
        author: 'Lisa S.',
        content: 'Art brings people together 🎨',
        timestamp: '2 days ago',
      },
    ],
  },
  // Adding social media fields to the first few posts for demo
]
  .concat([
    {
      id: 55,
      type: 'image',
      media:
        'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Morning Yoga Session',
      caption: 'Starting the day with some peaceful yoga 🧘‍♀️',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '5 days ago',
      likes: 98,
      comments: [
        {
          id: 1,
          author: 'Zen Master',
          content: 'Perfect form! Keep it up',
          timestamp: '4 days ago',
        },
      ],
    },
    {
      id: 56,
      type: 'video',
      media:
        'https://assets.mixkit.co/videos/preview/mixkit-people-dancing-at-a-party-1215-large.mp4',
      poster:
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Salsa Night Fever',
      duration: '2:15',
      caption: 'The energy was incredible tonight! 💃🕺',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '6 days ago',
      likes: 142,
      comments: [
        {
          id: 1,
          author: 'Dance Pro',
          content: 'Your moves are getting better!',
          timestamp: '5 days ago',
        },
        {
          id: 2,
          author: 'Party Lover',
          content: 'Wish I was there dancing too!',
          timestamp: '5 days ago',
        },
      ],
    },
    {
      id: 57,
      type: 'image',
      media:
        'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Gourmet Food Festival',
      caption: 'So many amazing flavors to try! 🍽️',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '1 week ago',
      likes: 234,
      comments: [
        {
          id: 1,
          author: 'Foodie Friend',
          content: 'That dish looks incredible!',
          timestamp: '6 days ago',
        },
      ],
    },
    {
      id: 58,
      type: 'image',
      media:
        'https://images.unsplash.com/photo-1558008258-3256797b43f3?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Craft Brewery Tour',
      caption: 'Exploring local craft beers and meeting the brewers 🍺',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '1 week ago',
      likes: 87,
      comments: [
        {
          id: 1,
          author: 'Beer Expert',
          content: 'That IPA is fantastic!',
          timestamp: '6 days ago',
        },
        {
          id: 2,
          author: 'Local Brewer',
          content: 'Thanks for visiting us!',
          timestamp: '6 days ago',
        },
      ],
    },
    {
      id: 59,
      type: 'video',
      media: 'https://assets.mixkit.co/videos/preview/mixkit-concert-crowd-dancing-1219-large.mp4',
      poster:
        'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Indie Music Festival',
      duration: '1:45',
      caption: 'The crowd went wild for this band! 🎸',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '1 week ago',
      likes: 176,
      comments: [
        { id: 1, author: 'Music Fan', content: "What's the band name?", timestamp: '1 week ago' },
      ],
    },

    {
      id: 60,
      type: 'image',
      media:
        'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Mediterranean Cooking Class',
      caption: 'Learning to make authentic paella! 🥘',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '2 weeks ago',
      likes: 123,
      comments: [
        { id: 1, author: 'Chef Marco', content: 'Perfect technique!', timestamp: '1 week ago' },
      ],
    },
    {
      id: 61,
      type: 'image',
      media:
        'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Mountain Hiking Adventure',
      caption: 'The view from the summit was breathtaking! 🏔️',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '2 weeks ago',
      likes: 289,
      comments: [
        {
          id: 1,
          author: 'Hiker Pro',
          content: 'Which trail did you take?',
          timestamp: '2 weeks ago',
        },
        { id: 2, author: 'Nature Lover', content: 'Amazing shot!', timestamp: '1 week ago' },
      ],
    },
    {
      id: 62,
      type: 'video',
      media: 'https://assets.mixkit.co/videos/preview/mixkit-dj-playing-music-1216-large.mp4',
      poster:
        'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Electronic Music Workshop',
      duration: '3:20',
      caption: 'Learning to mix beats like a pro! 🎧',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '2 weeks ago',
      likes: 156,
      comments: [
        {
          id: 1,
          author: 'DJ Master',
          content: 'Great transition skills!',
          timestamp: '2 weeks ago',
        },
      ],
    },
    {
      id: 63,
      type: 'image',
      media:
        'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Board Game Championship',
      caption: 'Strategy, fun, and great company! 🎲',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '3 weeks ago',
      likes: 67,
      comments: [
        { id: 1, author: 'Game Master', content: 'Who won this round?', timestamp: '3 weeks ago' },
      ],
    },
    {
      id: 64,
      type: 'image',
      media:
        'https://images.unsplash.com/photo-1578575437130-527eed3abbec?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Gaming Tournament Finals',
      caption: 'The competition was intense! 🎮',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '3 weeks ago',
      likes: 198,
      comments: [
        { id: 1, author: 'Gamer Pro', content: 'Epic finals match!', timestamp: '3 weeks ago' },
        {
          id: 2,
          author: 'E-Sports Fan',
          content: 'Did you make it to top 3?',
          timestamp: '2 weeks ago',
        },
      ],
    },
    {
      id: 65,
      type: 'video',
      media: 'https://assets.mixkit.co/videos/preview/mixkit-festival-lights-1217-large.mp4',
      poster:
        'https://images.unsplash.com/photo-1574391826416-a8df763ecd6d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Light Art Installation',
      duration: '1:58',
      caption: 'Mesmerizing light patterns and colors! ✨',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '3 weeks ago',
      likes: 245,
      comments: [
        {
          id: 1,
          author: 'Art Enthusiast',
          content: 'This is pure magic!',
          timestamp: '3 weeks ago',
        },
      ],
    },
    {
      id: 66,
      type: 'image',
      media:
        'https://images.unsplash.com/photo-1549451371-64aa98a6f999?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Local Farmers Market',
      caption: 'Fresh produce and supporting local farmers! 🥕',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '1 month ago',
      likes: 89,
      comments: [
        {
          id: 1,
          author: 'Green Living',
          content: 'Love seeing support for local!',
          timestamp: '1 month ago',
        },
      ],
    },
    {
      id: 67,
      type: 'image',
      media:
        'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Sunrise Yoga Retreat',
      caption: 'Finding inner peace at dawn 🌅',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '1 month ago',
      likes: 167,
      comments: [
        {
          id: 1,
          author: 'Yoga Teacher',
          content: 'Beautiful sunrise practice!',
          timestamp: '1 month ago',
        },
        {
          id: 2,
          author: 'Mindful Soul',
          content: 'So peaceful and inspiring',
          timestamp: '1 month ago',
        },
      ],
    },
    {
      id: 68,
      type: 'video',
      media: 'https://assets.mixkit.co/videos/preview/mixkit-party-with-confetti-1218-large.mp4',
      poster:
        'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'New Year Celebration',
      duration: '2:30',
      caption: 'What a way to welcome the new year! 🎊',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '1 month ago',
      likes: 312,
      comments: [
        {
          id: 1,
          author: 'Party Central',
          content: "Best New Year's ever!",
          timestamp: '1 month ago',
        },
      ],
    },
    {
      id: 69,
      type: 'image',
      media:
        'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Jazz & Blues Night',
      caption: 'Smooth saxophone melodies filled the air 🎷',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '1 month ago',
      likes: 134,
      comments: [
        {
          id: 1,
          author: 'Jazz Lover',
          content: 'The atmosphere looks incredible!',
          timestamp: '1 month ago',
        },
      ],
    },
    {
      id: 70,
      type: 'image',
      media:
        'https://images.unsplash.com/photo-1544306094-6dfd9f0787b1?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Independent Film Screening',
      caption: 'Supporting local filmmakers and their stories 🎬',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '1 month ago',
      likes: 78,
      comments: [
        { id: 1, author: 'Film Buff', content: 'Was it a good story?', timestamp: '1 month ago' },
      ],
    },
    {
      id: 71,
      type: 'video',
      media: 'https://assets.mixkit.co/videos/preview/mixkit-summer-festival-crowd-1221-large.mp4',
      poster:
        'https://images.unsplash.com/photo-1574391826416-a8df763ecd6d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Summer Street Festival',
      duration: '2:05',
      caption: 'Community spirit at its finest! ☀️',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '5 weeks ago',
      likes: 221,
      comments: [
        {
          id: 1,
          author: 'Community Leader',
          content: 'Great turnout this year!',
          timestamp: '5 weeks ago',
        },
      ],
    },
    {
      id: 72,
      type: 'image',
      media:
        'https://images.unsplash.com/photo-1582845512747-e42001c95638?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Coffee Cupping Session',
      caption: 'Learning to taste coffee like a professional ☕',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '5 weeks ago',
      likes: 95,
      comments: [
        {
          id: 1,
          author: 'Barista Expert',
          content: 'Great palate development!',
          timestamp: '5 weeks ago',
        },
      ],
    },
    {
      id: 73,
      type: 'image',
      media:
        'https://images.unsplash.com/photo-1559827260-dc66d52bef19?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Startup Networking Event',
      caption: 'Connecting with innovative minds and ideas 💡',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '6 weeks ago',
      likes: 142,
      comments: [
        {
          id: 1,
          author: 'Tech Entrepreneur',
          content: 'Did you meet any interesting founders?',
          timestamp: '6 weeks ago',
        },
      ],
    },
    {
      id: 74,
      type: 'video',
      media: 'https://assets.mixkit.co/videos/preview/mixkit-concert-stage-lights-1222-large.mp4',
      poster:
        'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'Live Concert Experience',
      duration: '1:35',
      caption: 'The stage production was absolutely incredible! 🎤',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '6 weeks ago',
      likes: 187,
      comments: [
        {
          id: 1,
          author: 'Concert Goer',
          content: 'The lighting was amazing!',
          timestamp: '6 weeks ago',
        },
        {
          id: 2,
          author: 'Music Producer',
          content: 'Great sound quality!',
          timestamp: '5 weeks ago',
        },
      ],
    },
    {
      id: 75,
      type: 'image',
      media:
        'https://images.unsplash.com/photo-1520637836862-4d197d17c92a?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      eventName: 'City Marathon',
      caption: 'Pushed my limits and finished strong! 🏃‍♂️',
      author: 'Alex Johnson',
      authorAvatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      timestamp: '2 months ago',
      likes: 256,
      comments: [
        {
          id: 1,
          author: 'Running Coach',
          content: 'Congratulations on finishing!',
          timestamp: '2 months ago',
        },
        {
          id: 2,
          author: 'Fellow Runner',
          content: 'What was your time?',
          timestamp: '2 months ago',
        },
      ],
    },
  ])
  .map((post, index) => {
    if (index >= 3 && !post.caption) {
      // For remaining posts, add basic social media data
      return {
        ...post,
        caption: `Had an amazing time at ${post.eventName}! 🎉`,
        author: 'Alex Johnson',
        authorAvatar:
          'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
        timestamp: `${Math.floor(Math.random() * 7) + 1} days ago`,
        likes: Math.floor(Math.random() * 200) + 50,
        comments: [{ id: 1, author: 'Friend', content: 'Looks amazing!', timestamp: '1 day ago' }],
      };
    }
    return post;
  });

// Mock liked posts data
const likedPosts = [
  {
    id: 1,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Jazz Night Downtown',
    author: 'Sarah Music',
    authorAvatar:
      'https://images.unsplash.com/photo-1494790108755-2616b612b2c5?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
  },
  {
    id: 2,
    type: 'video',
    media:
      'https://assets.mixkit.co/videos/preview/mixkit-people-dancing-at-a-party-1215-large.mp4',
    poster:
      'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Rooftop Dance Party',
    author: 'Mike Events',
    authorAvatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
  },
  {
    id: 3,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Gourmet Food Festival',
    author: 'Emma Foodie',
    authorAvatar:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
  },
  {
    id: 4,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1721322800607-8c38375eef04?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Modern Art Exhibition',
    author: 'David Artist',
    authorAvatar:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
  },
  {
    id: 5,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Fashion Week Runway',
    author: 'Lisa Style',
    authorAvatar:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
  },
  {
    id: 6,
    type: 'video',
    media: 'https://assets.mixkit.co/videos/preview/mixkit-concert-crowd-dancing-1219-large.mp4',
    poster:
      'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Summer Music Festival',
    author: 'Rock Events Co',
    authorAvatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
  },
];

// Mock saved posts data
const savedPosts = [
  {
    id: 1,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Cooking Masterclass',
    author: 'Chef Antonio',
    authorAvatar:
      'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    savedDate: '2025-06-15',
  },
  {
    id: 2,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Mountain Hiking Adventure',
    author: 'Nature Explorers',
    authorAvatar:
      'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    savedDate: '2025-06-12',
  },
  {
    id: 3,
    type: 'video',
    media: 'https://assets.mixkit.co/videos/preview/mixkit-dj-playing-music-1216-large.mp4',
    poster:
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Electronic Music Workshop',
    author: 'DJ Academy',
    authorAvatar:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    savedDate: '2025-06-10',
  },
  {
    id: 4,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Yoga & Meditation Retreat',
    author: 'Zen Studio',
    authorAvatar:
      'https://images.unsplash.com/photo-1554151228-14d9def656e4?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    savedDate: '2025-06-08',
  },
  {
    id: 5,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1578575437130-527eed3abbec?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Gaming Championship 2025',
    author: 'E-Sports League',
    authorAvatar:
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    savedDate: '2025-06-05',
  },
];

// Mock commented posts data
const commentedPosts = [
  {
    id: 1,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Summer Music Festival',
    author: 'Sarah Music',
    authorAvatar:
      'https://images.unsplash.com/photo-1494790108755-2616b612b2c5?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    commentDate: '2025-06-18',
    myComment: "This looks amazing! Can't wait for next year!",
  },
  {
    id: 2,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Food Festival Downtown',
    author: 'Foodie Central',
    authorAvatar:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    commentDate: '2025-06-16',
    myComment: 'The food here was incredible! 🍽️',
  },
  {
    id: 3,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1721322800607-8c38375eef04?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Art Gallery Opening',
    author: 'Modern Arts',
    authorAvatar:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    commentDate: '2025-06-14',
    myComment: 'Love the contemporary style!',
  },
];

// Mock event RSVPs data
const eventRSVPs = [
  {
    id: 1,
    eventName: 'Tech Conference 2025',
    eventImage:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventDate: '2025-07-15',
    status: 'Signed Up',
    category: 'Technology',
  },
  {
    id: 2,
    eventName: 'Summer Music Festival',
    eventImage:
      'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventDate: '2025-07-20',
    status: "RSVP'd",
    category: 'Music',
  },
  {
    id: 3,
    eventName: 'Food & Wine Tasting',
    eventImage:
      'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventDate: '2025-06-25',
    status: 'Attending',
    category: 'Food',
  },
  {
    id: 4,
    eventName: 'Yoga Retreat Weekend',
    eventImage:
      'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventDate: '2025-08-05',
    status: 'Interested',
    category: 'Fitness',
  },
];

// Mock ticket purchases data
const ticketPurchases = [
  {
    id: 1,
    eventName: 'Jazz Night Downtown',
    eventImage:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventDate: '2025-07-10',
    ticketType: 'VIP Pass',
    purchaseDate: '2025-06-01',
    price: '$75',
  },
  {
    id: 2,
    eventName: 'Comedy Night Special',
    eventImage:
      'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventDate: '2025-07-05',
    ticketType: 'General Admission',
    purchaseDate: '2025-05-28',
    price: '$45',
  },
  {
    id: 3,
    eventName: 'Art Exhibition Opening',
    eventImage:
      'https://images.unsplash.com/photo-1721322800607-8c38375eef04?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventDate: '2025-06-30',
    ticketType: 'Early Bird',
    purchaseDate: '2025-05-15',
    price: '$30',
  },
];

// Mock 1:1 video transactions data
const videoTransactions = [
  {
    id: 1,
    talentName: 'Sarah Johnson',
    talentAvatar:
      'https://images.unsplash.com/photo-1494790108755-2616b612b2c5?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    sessionDate: '2025-06-20',
    sessionTime: '2:00 PM',
    topic: 'Career Coaching',
    duration: '30 mins',
    price: '$50',
    status: 'Completed',
  },
  {
    id: 2,
    talentName: 'Mike Roberts',
    talentAvatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    sessionDate: '2025-07-08',
    sessionTime: '10:00 AM',
    topic: 'Tech Consultation',
    duration: '60 mins',
    price: '$100',
    status: 'Upcoming',
  },
  {
    id: 3,
    talentName: 'Emily Chen',
    talentAvatar:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    sessionDate: '2025-06-10',
    sessionTime: '4:00 PM',
    topic: 'Marketing Strategy',
    duration: '45 mins',
    price: '$75',
    status: 'Completed',
  },
];

// Mock shared posts data
const sharedPosts = [
  {
    id: 1,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Summer Music Festival',
    author: 'Mike Davis',
    authorAvatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    sharedDate: '2025-06-19',
    sharedWith: 'Friends',
  },
  {
    id: 2,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Food Festival',
    author: 'Emma Wilson',
    authorAvatar:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    sharedDate: '2025-06-17',
    sharedWith: 'Public',
  },
];

// Mock reposted content data
const reposts = [
  {
    id: 1,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1721322800607-8c38375eef04?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Art Gallery Opening',
    originalAuthor: 'Gallery NYC',
    originalAuthorAvatar:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    repostDate: '2025-06-18',
    caption: 'Amazing exhibition!',
  },
  {
    id: 2,
    type: 'image',
    media:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    eventName: 'Tech Conference',
    originalAuthor: 'Tech News',
    originalAuthorAvatar:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?ixlib=rb-1.2.1&auto=format&fit=crop&w=100&q=80',
    repostDate: '2025-06-15',
    caption: "Great insights from today's conference",
  },
];

// Mock content posted data (different from userPosts)
const contentPosted = userPosts.slice(0, 5);

// Mock groups joined data
const groupsJoined = [
  {
    id: 1,
    groupName: 'Photography Enthusiasts',
    groupImage:
      'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    memberCount: 1243,
    joinedDate: '2025-05-10',
    category: 'Photography',
  },
  {
    id: 2,
    groupName: 'Tech Innovators',
    groupImage:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    memberCount: 2567,
    joinedDate: '2025-04-22',
    category: 'Technology',
  },
  {
    id: 3,
    groupName: 'Food Lovers Network',
    groupImage:
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    memberCount: 3421,
    joinedDate: '2025-06-05',
    category: 'Food',
  },
  {
    id: 4,
    groupName: 'Music Festival Fans',
    groupImage:
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    memberCount: 1876,
    joinedDate: '2025-03-15',
    category: 'Music',
  },
];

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

const MediaThumbnail = ({ post, onClick }: any) => {
  const { containerRef, isVisible } = useElementOnScreen({
    root: null,
    rootMargin: '0px',
    threshold: 0.5,
  });

  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && post.type === 'video') {
      if (isVisible) {
        videoRef.current.play().catch(error => {
          console.log('Auto-play failed:', error);
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [isVisible, post.type]);

  return (
    <div
      ref={containerRef}
      className="relative aspect-square overflow-hidden rounded-md hover-lift cursor-pointer"
      onClick={() => onClick(post)}
    >
      {post.type === 'video' ? (
        <>
          <video
            ref={videoRef}
            src={post.media}
            poster={post.poster}
            className="w-full h-full object-cover"
            loop
            muted
            playsInline
          />
          <div className="absolute top-2 right-2">
            <Play className="h-4 w-4  text-primary dark:text-white drop-shadow-lg" />
          </div>
          {post.duration && (
            <div className="absolute bottom-2 right-2">
              <Badge
                variant="secondary"
                className="text-xs bg-black/70  text-primary dark:text-white border-0"
              >
                {post.duration}
              </Badge>
            </div>
          )}
        </>
      ) : (
        <img src={post.media} alt={post.eventName} className="w-full h-full object-cover" />
      )}

      {/* Likes overlay */}
      <div className="absolute top-2 left-2">
        <Badge
          variant="secondary"
          className="text-xs bg-black/70  text-primary dark:text-white border-0"
        >
          <Heart className="h-3 w-3 mr-1" />
          {post.likes}
        </Badge>
      </div>

      <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-end p-3">
        <span className=" text-primary dark:text-white text-sm">{post.eventName}</span>
      </div>
    </div>
  );
};

const LikedPostCard = ({ post, onClick }: any) => {
  const { containerRef, isVisible } = useElementOnScreen({
    root: null,
    rootMargin: '0px',
    threshold: 0.5,
  });

  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && post.type === 'video') {
      if (isVisible) {
        videoRef.current.play().catch(error => {
          console.log('Auto-play failed:', error);
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [isVisible, post.type]);

  return (
    <Card className="overflow-hidden hover-lift cursor-pointer" onClick={() => onClick(post)}>
      <CardContent className="p-0">
        <div ref={containerRef} className="relative aspect-square overflow-hidden">
          {post.type === 'video' ? (
            <>
              <video
                ref={videoRef}
                src={post.media}
                poster={post.poster}
                className="w-full h-full object-cover"
                loop
                muted
                playsInline
              />
              <div className="absolute top-2 right-2">
                <Play className="h-4 w-4  text-primary dark:text-white drop-shadow-lg" />
              </div>
            </>
          ) : (
            <img src={post.media} alt={post.eventName} className="w-full h-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-end p-3">
            <span className=" text-primary dark:text-white text-sm font-medium">
              {post.eventName}
            </span>
          </div>
        </div>
        <div className="p-3">
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={post.authorAvatar} alt={post.author} />
              <AvatarFallback>{post.author[0]}</AvatarFallback>
            </Avatar>
            <span className="text-sm text-muted-foreground">{post.author}</span>
            <Heart className="h-4 w-4 text-green-500 ml-auto" fill="currentColor" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const SavedPostCard = ({ post, onClick }: any) => {
  const { containerRef, isVisible } = useElementOnScreen({
    root: null,
    rootMargin: '0px',
    threshold: 0.5,
  });

  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && post.type === 'video') {
      if (isVisible) {
        videoRef.current.play().catch(error => {
          console.log('Auto-play failed:', error);
        });
      } else {
        videoRef.current.pause();
      }
    }
  }, [isVisible, post.type]);

  return (
    <Card className="overflow-hidden hover-lift cursor-pointer" onClick={() => onClick(post)}>
      <CardContent className="p-0">
        <div ref={containerRef} className="relative aspect-square overflow-hidden">
          {post.type === 'video' ? (
            <>
              <video
                ref={videoRef}
                src={post.media}
                poster={post.poster}
                className="w-full h-full object-cover"
                loop
                muted
                playsInline
              />
              <div className="absolute top-2 right-2">
                <Play className="h-4 w-4  text-primary dark:text-white drop-shadow-lg" />
              </div>
            </>
          ) : (
            <img src={post.media} alt={post.eventName} className="w-full h-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 hover:opacity-100 transition-opacity flex items-end p-3">
            <span className=" text-primary dark:text-white text-sm font-medium">
              {post.eventName}
            </span>
          </div>
        </div>
        <div className="p-3">
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={post.authorAvatar} alt={post.author} />
              <AvatarFallback>{post.author[0]}</AvatarFallback>
            </Avatar>
            <span className="text-sm text-muted-foreground">{post.author}</span>
            <div className="ml-auto flex items-center gap-1">
              <Clock className="h-3 w-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {new Date(post.savedDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
              <Bookmark className="h-4 w-4 text-blue-500 ml-1" fill="currentColor" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const Profile = () => {
  const navigate = useRouter();
  const {
    wallPosts,
    addWallPost,
    toggleLike,
    toggleShare,
    toggleComments,
    addComment: addWallComment,
    updateCommentText,
    deletePost,
  } = useWallPosts();
  const [selectedPost, setSelectedPost] = useState<any>(null);
  const [postLikes, setPostLikes] = useState<Record<number, number>>({});
  const [postComments, setPostComments] = useState<Record<number, any[]>>({});
  const [newComment, setNewComment] = useState('');
  const [showInterestsDialog, setShowInterestsDialog] = useState(false);
  const [userInterests, setUserInterests] = useState<UserInterest[]>(
    userData.interests.map(id => ({ categoryId: id, intensity: 50 }))
  );
  const [wallMessage, setWallMessage] = useState('');
  const [wall, setWall] = useState<
    Array<{
      id: number;
      author: string;
      authorAvatar: string;
      content: string;
      timestamp: string;
      approved: boolean;
    }>
  >(wallPosts as any);
  const [ownWallPost, setOwnWallPost] = useState('');
  const [priorityMessageOpen, setPriorityMessageOpen] = useState(false);
  const [prioritySubject, setPrioritySubject] = useState('');
  const [priorityMessage, setPriorityMessage] = useState('');
  const [generalMessageOpen, setGeneralMessageOpen] = useState(false);
  const [generalSubject, setGeneralSubject] = useState('');
  const [generalMessage, setGeneralMessage] = useState('');

  const handleOpenPost = (post: any) => {
    setSelectedPost(post);
    // Initialize likes and comments if not already set
    if (!postLikes[post.id]) {
      setPostLikes(prev => ({ ...prev, [post.id]: post.likes || 0 }));
    }
    if (!postComments[post.id]) {
      setPostComments(prev => ({ ...prev, [post.id]: post.comments || [] }));
    }
  };

  const handleLikePost = (postId: number) => {
    setPostLikes(prev => ({
      ...prev,
      [postId]: (prev[postId] || 0) + 1,
    }));
  };

  const handleAddModalComment = (postId: number) => {
    if (!newComment.trim()) return;

    const comment = {
      id: Date.now(),
      author: 'You',
      content: newComment,
      timestamp: 'Just now',
    };

    setPostComments(prev => ({
      ...prev,
      [postId]: [...(prev[postId] || []), comment],
    }));
    setNewComment('');
  };

  const handleSharePost = (postId: number) => {
    console.log('Sharing post:', postId);
  };

  const handleInterestsChange = (newInterests: UserInterest[]) => {
    setUserInterests(newInterests);
    console.log('User interests updated:', newInterests);
  };

  const handleSendPriorityMessage = () => {
    if (!prioritySubject.trim() || !priorityMessage.trim()) return;

    console.log('Sending priority message to Priority tab:', {
      subject: prioritySubject,
      message: priorityMessage,
    });
    // TODO: Implement actual send functionality

    setPriorityMessageOpen(false);
    setPrioritySubject('');
    setPriorityMessage('');
  };

  const handleSendGeneralMessage = () => {
    if (!generalSubject.trim() || !generalMessage.trim()) return;

    console.log('Sending general message to General tab:', {
      subject: generalSubject,
      message: generalMessage,
    });
    // TODO: Implement actual send functionality

    setGeneralMessageOpen(false);
    setGeneralSubject('');
    setGeneralMessage('');
  };

  const handlePostWallMessage = () => {
    if (!wallMessage.trim()) return;

    const newWallPost = {
      id: Date.now(),
      author: 'You',
      authorAvatar:
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      content: wallMessage,
      timestamp: 'Just now',
      approved: false,
    };

    setWall([newWallPost, ...wall]);
    setWallMessage('');
  };

  const handleApprovePost = (postId: number) => {
    setWall(wall.map(post => (post.id === postId ? { ...post, approved: true } : post)));
  };

  const handleRejectPost = (postId: number) => {
    setWall(wall.filter(post => post.id !== postId));
  };

  const handlePostOwnWall = () => {
    if (!ownWallPost.trim()) return;

    addWallPost({
      userId: 'user-1',
      userName: userData.name,
      userAvatar: userData.avatar,
      username: userData.username,
      isVerified: userData.isVerified,
      content: ownWallPost,
      timestamp: 'Just now',
    });

    setOwnWallPost('');
  };

  const handleToggleLikeOwnPost = (postId: number) => {
    toggleLike(postId);
  };

  const handleShareOwnPost = (postId: number) => {
    toggleShare(postId);
  };

  const handleToggleCommentsOwnPost = (postId: number) => {
    toggleComments(postId);
  };

  const handleUpdateCommentText = (postId: number, text: string) => {
    updateCommentText(postId, text);
  };

  const handleAddComment = (postId: number) => {
    const post = wallPosts.find(p => p.id === postId);
    if (post?.newComment?.trim()) {
      addWallComment(postId, {
        author: 'You',
        authorAvatar:
          'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
        content: post.newComment,
      });
    }
  };

  const handleDeleteOwnPost = (postId: number) => {
    deletePost(postId);
  };

  // Filter wall posts for current user
  const userWallPosts = wallPosts.filter(post => post.userId === 'user-1');

  const approvedPosts = wall.filter(post => post.approved);
  const pendingPosts = wall.filter(post => !post.approved);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Cover Video Section */}
      <div className="relative w-full h-64 md:h-80 mb-6 rounded-lg overflow-hidden bg-muted">
        <video
          className="w-full h-full object-cover"
          autoPlay
          loop
          muted
          playsInline
          poster="https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80"
        >
          <source
            src="https://assets.mixkit.co/videos/preview/mixkit-concert-crowd-dancing-1219-large.mp4"
            type="video/mp4"
          />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40" />
        {isOwnProfile && (
          <Button
            variant="secondary"
            size="sm"
            className="absolute top-4 right-4 bg-background/80 hover:bg-background"
          >
            <Video className="h-4 w-4 mr-2" />
            Change Cover
          </Button>
        )}
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
            <Avatar className="h-24 w-24 border-2 border-primary">
              <AvatarImage src={userData.avatar} alt={userData.name} />
              <AvatarFallback>
                <User className="h-12 w-12" />
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center gap-3 mb-3">
                <div className="flex items-center gap-1.5">
                  <h1 className="text-2xl font-bold">{userData.name}</h1>
                  {userData.isVerified && (
                    <div className="text-attend-purple" title="Verified Account">
                      <UserCheck className="h-5 w-5" />
                    </div>
                  )}
                  {userData.hasBookOneOnOne && (
                    <div className="text-primary" title="Available for 1:1 Video Chat">
                      <Video className="h-5 w-5" />
                    </div>
                  )}
                </div>
                <span className="text-muted-foreground">@{userData.username}</span>
              </div>

              <p className="mb-4 text-sm">{userData.bio}</p>

              <div className="flex flex-wrap justify-center md:justify-start gap-4 mb-4">
                <Dialog open={priorityMessageOpen} onOpenChange={setPriorityMessageOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="flex items-center gap-2">
                      <Send className="h-4 w-4" />
                      Send Priority Message - ${userData.priorityMessageFee}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Send Priority Message</DialogTitle>
                      <DialogDescription>
                        Send a priority message to increase your chances of getting a reply.
                        Receiver has 48 hours to respond or your money back.
                      </DialogDescription>
                    </DialogHeader>

                    {/* Influencer Info Panel */}
                    <Card className="bg-muted/30 border-0">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={userData.avatar} alt={userData.name} />
                            <AvatarFallback>
                              {userData.name
                                .split(' ')
                                .map(n => n[0])
                                .join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-4 text-sm">
                              <div>
                                <span className="text-muted-foreground">Reply Rate:</span>
                                <span className="ml-2 font-semibold text-foreground">
                                  {userData.replyRate}%
                                </span>
                              </div>
                              <div className="h-4 w-px bg-border" />
                              <div>
                                <span className="text-muted-foreground">Fee:</span>
                                <span className="ml-2 font-semibold text-foreground">
                                  ${userData.priorityMessageFee}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="subject">Subject</Label>
                        <Input
                          id="subject"
                          placeholder="Enter subject"
                          value={prioritySubject}
                          onChange={e => setPrioritySubject(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="message">Message</Label>
                        <Textarea
                          id="message"
                          placeholder="Enter your message"
                          value={priorityMessage}
                          onChange={e => setPriorityMessage(e.target.value)}
                          rows={5}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button
                        onClick={handleSendPriorityMessage}
                        disabled={!prioritySubject.trim() || !priorityMessage.trim()}
                      >
                        Send Message $10
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                <Dialog open={generalMessageOpen} onOpenChange={setGeneralMessageOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      Send Message
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Send Message</DialogTitle>
                      <DialogDescription>
                        Send a message that will appear in the General inbox tab.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="general-subject">Subject</Label>
                        <Input
                          id="general-subject"
                          placeholder="Enter subject"
                          value={generalSubject}
                          onChange={e => setGeneralSubject(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="general-message">Message</Label>
                        <Textarea
                          id="general-message"
                          placeholder="Enter your message"
                          value={generalMessage}
                          onChange={e => setGeneralMessage(e.target.value)}
                          rows={5}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <Button
                        onClick={handleSendGeneralMessage}
                        disabled={!generalSubject.trim() || !generalMessage.trim()}
                      >
                        Send Message
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>

                <Button
                  onClick={() => navigate.push('/book-1-on-1')}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Video className="h-4 w-4" />
                  <span>Book 1:1</span>
                  <div className="flex items-center gap-1 ml-1">
                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-semibold">{userData.videoChatRating}</span>
                  </div>
                </Button>
              </div>

              <div className="flex gap-4 justify-center md:justify-start mb-4">
                <div>
                  <span className="font-bold">{userData.following}</span>
                  <span className="text-sm text-muted-foreground ml-1">Following</span>
                </div>
                <div>
                  <span className="font-bold">{userData.followers}</span>
                  <span className="text-sm text-muted-foreground ml-1">Followers</span>
                </div>
              </div>

              {userData.interests && userData.interests.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-muted-foreground mb-2">Interests</h3>
                  <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                    {userData.interests.slice(0, 10).map(interestId => {
                      const interest = availableInterests.find(i => i.id === interestId);
                      return interest ? (
                        <Badge key={interestId} variant="secondary" className="text-xs">
                          <span className="mr-1">{interest.emoji}</span>
                          {interest.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Button variant="outline" className="gap-2">
                <Settings className="h-4 w-4" />
                <span>Edit Profile</span>
              </Button>

              <Dialog open={showInterestsDialog} onOpenChange={setShowInterestsDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Filter className="h-4 w-4" />
                    <span>Manage Interests</span>
                    {userInterests.length > 0 && (
                      <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                        {userInterests.length}
                      </Badge>
                    )}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md p-0">
                  <InterestsSelector
                    selectedInterests={userInterests}
                    onInterestsChange={handleInterestsChange}
                    onClose={() => setShowInterestsDialog(false)}
                  />
                </DialogContent>
              </Dialog>

              {userData.hasBookOneOnOne && (
                <Button
                  variant="outline"
                  className="gap-2"
                  onClick={() => navigate.push('/manage-schedule')}
                >
                  <Video className="h-4 w-4" />
                  <span>Manage Schedule</span>
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Write on Own Wall */}
      {isOwnProfile && (
        <Card className="mb-6">
          <CardContent className="pt-6">
            <h3 className="text-lg font-semibold mb-4">What&rsquo;s on your mind?</h3>
            <div className="space-y-3">
              <Textarea
                placeholder="Share something with your followers..."
                value={ownWallPost}
                onChange={e => setOwnWallPost(e.target.value)}
                className="min-h-[100px]"
                maxLength={500}
              />
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">{ownWallPost.length}/500</span>
                <Button onClick={handlePostOwnWall} disabled={!ownWallPost.trim()}>
                  <Send className="h-4 w-4 mr-2" />
                  Post
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* User's Own Wall Posts */}
      {userWallPosts.length > 0 && (
        <div className="mb-6 space-y-4">
          {userWallPosts.map(post => (
            <Card key={post.id}>
              <CardContent className="pt-6">
                <div className="flex gap-3 mb-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={post.userAvatar} alt={post.userName} />
                    <AvatarFallback>
                      <User className="h-5 w-5" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold">{post.userName}</h4>
                      {post.isVerified && (
                        <div className="text-attend-purple" title="Verified Account">
                          <UserCheck className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{post.timestamp}</p>
                  </div>
                  {isOwnProfile && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteOwnPost(post.id)}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <p className="mb-4 text-sm">{post.content}</p>

                <div className="flex items-center gap-4 pt-3 border-t">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={post.isLiked ? 'text-primary' : ''}
                    onClick={() => handleToggleLikeOwnPost(post.id)}
                  >
                    <Heart className={`h-4 w-4 mr-2 ${post.isLiked ? 'fill-current' : ''}`} />
                    <span>{post.likes}</span>
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleCommentsOwnPost(post.id)}
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    <span>{post.comments.length}</span>
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    className={post.isShared ? 'text-primary' : ''}
                    onClick={() => handleShareOwnPost(post.id)}
                  >
                    <Share2 className={`h-4 w-4 mr-2 ${post.isShared ? 'fill-current' : ''}`} />
                    <span>{post.shares}</span>
                  </Button>
                </div>

                {post.showComments && (
                  <div className="mt-4 pt-4 border-t space-y-4">
                    <div className="space-y-3">
                      {post.comments.map(comment => (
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

                    <div className="flex gap-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={userData.avatar} alt={userData.name} />
                        <AvatarFallback>
                          <User className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 flex gap-2">
                        <Textarea
                          placeholder="Write a comment..."
                          value={post.newComment || ''}
                          onChange={e => handleUpdateCommentText(post.id, e.target.value)}
                          className="min-h-[60px] flex-1"
                        />
                        <Button
                          size="sm"
                          onClick={() => handleAddComment(post.id)}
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
          ))}
        </div>
      )}

      <Tabs defaultValue="posts" className="mb-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="posts" className="flex gap-2">
            <Grid className="h-4 w-4" />
            <span className="hidden sm:inline">Posts</span>
          </TabsTrigger>
          <TabsTrigger value="wall" className="flex gap-2">
            <MessageSquare className="h-4 w-4" />
            <span className="hidden sm:inline">Wall</span>
          </TabsTrigger>
          <TabsTrigger value="activities" className="flex gap-2">
            <Star className="h-4 w-4" />
            <span className="hidden sm:inline">Activities</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="mt-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {userPosts.map(post => (
              <MediaThumbnail key={post.id} post={post} onClick={handleOpenPost} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="wall" className="mt-6">
          <Card className="mb-6">
            <CardContent className="pt-6">
              <h3 className="text-lg font-semibold mb-4">
                Write on {userData.name.split(' ')[0]}&rsquo;s wall
              </h3>
              <div className="space-y-3">
                <Textarea
                  placeholder="Share something positive..."
                  value={wallMessage}
                  onChange={e => setWallMessage(e.target.value)}
                  className="min-h-[100px]"
                  maxLength={280}
                />
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">{wallMessage.length}/280</span>
                  <Button onClick={handlePostWallMessage} disabled={!wallMessage.trim()}>
                    <Send className="h-4 w-4 mr-2" />
                    Post
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {isOwnProfile && pendingPosts.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                Pending Approval
                <Badge variant="secondary">{pendingPosts.length}</Badge>
              </h3>
              <div className="space-y-4">
                {pendingPosts.map(post => (
                  <Card key={post.id} className="border-yellow-500/50 bg-yellow-500/5">
                    <CardContent className="pt-6">
                      <div className="flex gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={post.authorAvatar} alt={post.author} />
                          <AvatarFallback>{post.author[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm">{post.author}</span>
                            <span className="text-xs text-muted-foreground">{post.timestamp}</span>
                          </div>
                          <p className="text-sm mb-3">{post.content}</p>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleApprovePost(post.id)}
                              className="h-8"
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleRejectPost(post.id)}
                              className="h-8"
                            >
                              Reject
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4">
            {approvedPosts.length > 0 ? (
              approvedPosts.map(post => (
                <Card key={post.id}>
                  <CardContent className="pt-6">
                    <div className="flex gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={post.authorAvatar} alt={post.author} />
                        <AvatarFallback>{post?.author?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm">{post.author}</span>
                          <span className="text-xs text-muted-foreground">{post.timestamp}</span>
                        </div>
                        <p className="text-sm">{post.content}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="pt-6 text-center text-muted-foreground">
                  No wall posts yet. Be the first to share something positive!
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="activities" className="mt-6">
          <Accordion type="single" collapsible className="w-full space-y-2">
            {/* Likes Section */}
            <AccordionItem value="likes" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-green-500" />
                  <h3 className="text-lg font-semibold">Likes</h3>
                  <Badge variant="secondary">{likedPosts.length}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-4">
                  {likedPosts.map(post => (
                    <LikedPostCard key={post.id} post={post} onClick={handleOpenPost} />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Saved Section */}
            <AccordionItem value="saved" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Bookmark className="h-5 w-5 text-blue-500" />
                  <h3 className="text-lg font-semibold">Saved</h3>
                  <Badge variant="secondary">{savedPosts.length}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-4">
                  {savedPosts.map(post => (
                    <SavedPostCard key={post.id} post={post} onClick={handleOpenPost} />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Commented Section */}
            <AccordionItem value="commented" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Commented</h3>
                  <Badge variant="secondary">{commentedPosts.length}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 pt-4">
                  {commentedPosts.map(post => (
                    <Card
                      key={post.id}
                      className="overflow-hidden hover-lift cursor-pointer"
                      onClick={() => handleOpenPost(post)}
                    >
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          <img
                            src={post.media}
                            alt={post.eventName}
                            className="w-20 h-20 rounded-md object-cover"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm mb-1">{post.eventName}</h4>
                            <div className="flex items-center gap-2 mb-2">
                              <Avatar className="h-5 w-5">
                                <AvatarImage src={post.authorAvatar} alt={post.author} />
                                <AvatarFallback>{post.author[0]}</AvatarFallback>
                              </Avatar>
                              <span className="text-xs text-muted-foreground">{post.author}</span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-1 line-clamp-2">
                              {post.myComment}
                            </p>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {new Date(post.commentDate).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Event RSVPs and Sign ups Section */}
            <AccordionItem value="rsvps" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Calendar1 className="h-5 w-5 text-purple-500" />
                  <h3 className="text-lg font-semibold">Event RSVPs & Sign ups</h3>
                  <Badge variant="secondary">{eventRSVPs.length}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                  {eventRSVPs.map(event => (
                    <Card key={event.id} className="overflow-hidden hover-lift">
                      <CardContent className="p-0">
                        <div className="relative h-32">
                          <img
                            src={event.eventImage}
                            alt={event.eventName}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-2 right-2">
                            <Badge
                              variant="secondary"
                              className="bg-black/70  text-primary dark:text-white border-0"
                            >
                              {event.status}
                            </Badge>
                          </div>
                        </div>
                        <div className="p-4">
                          <h4 className="font-semibold mb-2">{event.eventName}</h4>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              {new Date(event.eventDate).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {event.category}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Ticket Purchases Section */}
            <AccordionItem value="tickets" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Ticket className="h-5 w-5 text-green-500" />
                  <h3 className="text-lg font-semibold">Ticket Purchases</h3>
                  <Badge variant="secondary">{ticketPurchases.length}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 pt-4">
                  {ticketPurchases.map(ticket => (
                    <Card key={ticket.id} className="overflow-hidden hover-lift">
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          <img
                            src={ticket.eventImage}
                            alt={ticket.eventName}
                            className="w-24 h-24 rounded-md object-cover"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold mb-2">{ticket.eventName}</h4>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div>
                                <span className="text-muted-foreground">Type:</span>
                                <p className="font-medium">{ticket.ticketType}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Price:</span>
                                <p className="font-medium text-green-600">{ticket.price}</p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Event Date:</span>
                                <p className="font-medium">
                                  {new Date(ticket.eventDate).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </p>
                              </div>
                              <div>
                                <span className="text-muted-foreground">Purchased:</span>
                                <p className="font-medium">
                                  {new Date(ticket.purchaseDate).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* 1:1 Video Transactions Section */}
            <AccordionItem value="video-transactions" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-indigo-500" />
                  <h3 className="text-lg font-semibold">1:1 Video Transactions</h3>
                  <Badge variant="secondary">{videoTransactions.length}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 pt-4">
                  {videoTransactions.map(transaction => (
                    <Card key={transaction.id} className="overflow-hidden hover-lift">
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          <Avatar className="h-16 w-16">
                            <AvatarImage
                              src={transaction.talentAvatar}
                              alt={transaction.talentName}
                            />
                            <AvatarFallback>{transaction.talentName[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-semibold">{transaction.talentName}</h4>
                              <Badge
                                variant={
                                  transaction.status === 'Completed' ? 'secondary' : 'default'
                                }
                              >
                                {transaction.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {transaction.topic}
                            </p>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                                <span>
                                  {new Date(transaction.sessionDate).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                                <span>{transaction.sessionTime}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Video className="h-3.5 w-3.5 text-muted-foreground" />
                                <span>{transaction.duration}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <CreditCard className="h-3.5 w-3.5 text-muted-foreground" />
                                <span className="font-medium text-green-600">
                                  {transaction.price}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Shared Section */}
            <AccordionItem value="shared" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Share2 className="h-5 w-5 text-teal-500" />
                  <h3 className="text-lg font-semibold">Shared</h3>
                  <Badge variant="secondary">{sharedPosts.length}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 pt-4">
                  {sharedPosts.map(post => (
                    <Card
                      key={post.id}
                      className="overflow-hidden hover-lift cursor-pointer"
                      onClick={() => handleOpenPost(post)}
                    >
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          <img
                            src={post.media}
                            alt={post.eventName}
                            className="w-20 h-20 rounded-md object-cover"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm mb-1">{post.eventName}</h4>
                            <div className="flex items-center gap-2 mb-2">
                              <Avatar className="h-5 w-5">
                                <AvatarImage src={post.authorAvatar} alt={post.author} />
                                <AvatarFallback>{post.author[0]}</AvatarFallback>
                              </Avatar>
                              <span className="text-xs text-muted-foreground">{post.author}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {new Date(post.sharedDate).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </div>
                              <Badge variant="outline" className="text-xs">
                                {post.sharedWith}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Reposts Section */}
            <AccordionItem value="reposts" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Repeat2 className="h-5 w-5 text-orange-500" />
                  <h3 className="text-lg font-semibold">Reposts</h3>
                  <Badge variant="secondary">{reposts.length}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 pt-4">
                  {reposts.map(post => (
                    <Card
                      key={post.id}
                      className="overflow-hidden hover-lift cursor-pointer"
                      onClick={() => handleOpenPost(post)}
                    >
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          <img
                            src={post.media}
                            alt={post.eventName}
                            className="w-20 h-20 rounded-md object-cover"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm mb-1">{post.eventName}</h4>
                            <div className="flex items-center gap-2 mb-2">
                              <Avatar className="h-5 w-5">
                                <AvatarImage
                                  src={post.originalAuthorAvatar}
                                  alt={post.originalAuthor}
                                />
                                <AvatarFallback>{post.originalAuthor[0]}</AvatarFallback>
                              </Avatar>
                              <span className="text-xs text-muted-foreground">
                                {post.originalAuthor}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-1 line-clamp-2">
                              {post.caption}
                            </p>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              {new Date(post.repostDate).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Content Posted Section */}
            <AccordionItem value="content-posted" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-cyan-500" />
                  <h3 className="text-lg font-semibold">Content Posted</h3>
                  <Badge variant="secondary">{contentPosted.length}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-4">
                  {contentPosted.map(post => (
                    <MediaThumbnail key={post.id} post={post} onClick={handleOpenPost} />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Groups Joined Section */}
            <AccordionItem value="groups" className="border rounded-lg px-4">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-pink-500" />
                  <h3 className="text-lg font-semibold">Groups Joined</h3>
                  <Badge variant="secondary">{groupsJoined.length}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                  {groupsJoined.map(group => (
                    <Card key={group.id} className="overflow-hidden hover-lift cursor-pointer">
                      <CardContent className="p-0">
                        <div className="relative h-32">
                          <img
                            src={group.groupImage}
                            alt={group.groupName}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-2 right-2">
                            <Badge
                              variant="outline"
                              className="bg-black/70  text-primary dark:text-white border-0"
                            >
                              {group.category}
                            </Badge>
                          </div>
                        </div>
                        <div className="p-4">
                          <h4 className="font-semibold mb-2">{group.groupName}</h4>
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Users className="h-3.5 w-3.5" />
                              <span>{group.memberCount.toLocaleString()} members</span>
                            </div>
                            <div className="flex items-center gap-1 text-xs">
                              <Clock className="h-3 w-3" />
                              Joined{' '}
                              {new Date(group.joinedDate).toLocaleDateString('en-US', {
                                month: 'short',
                                year: 'numeric',
                              })}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </TabsContent>
      </Tabs>

      {/* Post Viewer Modal */}
      <Dialog open={!!selectedPost} onOpenChange={() => setSelectedPost(null)}>
        <DialogContent className="max-w-4xl w-full h-[90vh] p-0">
          {selectedPost && (
            <div className="flex h-full">
              {/* Media Display */}
              <div className="flex-1 bg-black flex items-center justify-center">
                {selectedPost.type === 'image' ? (
                  <img
                    src={selectedPost.media}
                    alt={selectedPost.eventName}
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <div className="relative">
                    <video
                      src={selectedPost.media}
                      poster={selectedPost.poster}
                      controls
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                )}
              </div>

              {/* Sidebar with details and comments */}
              <div className="w-80 bg-background border-l flex flex-col">
                {/* Header */}
                <div className="p-4 border-b">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={selectedPost.authorAvatar} />
                      <AvatarFallback>{selectedPost.author[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{selectedPost.author}</p>
                      <p className="text-xs text-muted-foreground">{selectedPost.timestamp}</p>
                    </div>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>
                  <p className="text-sm">{selectedPost.caption || selectedPost.eventName}</p>
                </div>

                {/* Actions */}
                <div className="p-4 border-b">
                  <div className="flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLikePost(selectedPost.id)}
                      className="hover:text-red-500"
                    >
                      <Heart className="h-4 w-4 mr-1" />
                      {postLikes[selectedPost.id] || selectedPost.likes}
                    </Button>
                    <Button variant="ghost" size="sm" className="hover:text-blue-500">
                      <MessageSquare className="h-4 w-4 mr-1" />
                      {(postComments[selectedPost.id] || selectedPost.comments || []).length}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSharePost(selectedPost.id)}
                      className="hover:text-green-500"
                    >
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Comments */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {(postComments[selectedPost.id] || selectedPost.comments || []).map(comment => (
                    <div key={comment.id} className="flex gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-xs">{comment.author[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-sm">
                          <span className="font-medium">{comment.author}</span> {comment.content}
                        </p>
                        <p className="text-xs text-muted-foreground">{comment.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add comment */}
                <div className="p-4 border-t">
                  <div className="flex gap-2">
                    <Textarea
                      placeholder="Add a comment..."
                      value={newComment}
                      onChange={e => setNewComment(e.target.value)}
                      className="min-h-[60px] resize-none"
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleAddModalComment(selectedPost.id);
                        }
                      }}
                    />
                    <Button
                      size="sm"
                      onClick={() => handleAddModalComment(selectedPost.id)}
                      disabled={!newComment.trim()}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Profile;
