const mockGroupDetails = {
  1: {
    id: 1,
    name: 'NYC Photography Enthusiasts',
    description:
      'Weekly photo walks and workshops around the city. All skill levels welcome! We explore different neighborhoods, share techniques, and build a supportive community of photographers.',
    category: 'Photography',
    members: 1247,
    location: 'Manhattan, NY',
    coverImage:
      'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
    organizer: {
      name: 'Alex Chen',
      avatar:
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
      role: 'Organizer',
    },
    isJoined: false,
    notifications: true,
    upcomingEvents: [
      {
        id: 1,
        title: 'Photo Walk in Central Park',
        date: 'This Saturday, 2:00 PM',
        location: 'Central Park, Bethesda Fountain',
        attendees: 24,
      },
      {
        id: 2,
        title: 'Night Photography Workshop',
        date: 'Next Friday, 7:00 PM',
        location: 'Brooklyn Bridge',
        attendees: 18,
      },
    ],
    recentMembers: [
      {
        name: 'Sarah Kim',
        avatar:
          'https://images.unsplash.com/photo-1494790108755-2616b9b123e0?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
      },
      {
        name: 'Mike Rodriguez',
        avatar:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
      },
      {
        name: 'Emma Johnson',
        avatar:
          'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
      },
      {
        name: 'David Park',
        avatar:
          'https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
      },
    ],
  },
};

const mockDiscussions = [
  {
    id: 1,
    author: 'Sarah Kim',
    authorAvatar:
      'https://images.unsplash.com/photo-1494790108755-2616b9b123e0?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    title: 'Best camera settings for street photography?',
    content:
      "I'm still learning the basics of street photography. What camera settings do you recommend for capturing candid moments in changing light conditions?",
    timestamp: '2 hours ago',
    likes: 8,
    replies: 12,
    attachments: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
        name: 'street-photo.jpg',
      },
    ],
  },
  {
    id: 2,
    author: 'Mike Rodriguez',
    authorAvatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    title: 'Photo editing workflow tips',
    content:
      "Would love to hear about everyone's editing workflow. Do you shoot RAW? What software do you prefer for post-processing?",
    timestamp: '5 hours ago',
    likes: 15,
    replies: 8,
    attachments: [
      {
        type: 'video',
        url: 'https://images.unsplash.com/photo-1582562124811-c09040d0a901?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
        name: 'editing-tutorial.mp4',
      },
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
        name: 'before-after.jpg',
      },
    ],
  },
  {
    id: 3,
    author: 'Emma Johnson',
    authorAvatar:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    title: "Amazing sunset from yesterday's meetup!",
    content:
      'Had such a great time capturing this beautiful sunset with everyone. Thanks for the great company!',
    timestamp: '1 day ago',
    likes: 24,
    replies: 6,
    attachments: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1721322800607-8c38375eef04?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
        name: 'sunset-meetup.jpg',
      },
    ],
  },
  {
    id: 4,
    author: 'David Park',
    authorAvatar:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    title: 'Macro photography workshop was incredible!',
    content:
      'Just got back from the macro photography session in the botanical gardens. Here are some of my favorite shots from today. The detail you can capture is mind-blowing!',
    timestamp: '1 day ago',
    likes: 32,
    replies: 14,
    attachments: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
        name: 'macro-flower.jpg',
      },
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
        name: 'macro-butterfly.jpg',
      },
    ],
  },
  {
    id: 5,
    author: 'Lisa Chen',
    authorAvatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    title: 'Night photography tips for beginners',
    content:
      "For those interested in night photography, here's a quick tutorial I made covering the basics: camera settings, composition, and safety tips. Hope this helps!",
    timestamp: '2 days ago',
    likes: 18,
    replies: 9,
    attachments: [
      {
        type: 'video',
        url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
        name: 'night-photography-tutorial.mp4',
      },
    ],
  },
  {
    id: 6,
    author: 'James Wilson',
    authorAvatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    title: 'Portfolio review session this weekend',
    content:
      "Hey everyone! I'm organizing a portfolio review session this Saturday at Central Park. Bring 10-15 of your best shots and we'll give constructive feedback. Coffee and snacks provided!",
    timestamp: '2 days ago',
    likes: 27,
    replies: 22,
    attachments: [],
  },
  {
    id: 7,
    author: 'Anna Martinez',
    authorAvatar:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    title: 'Black and white film photography challenge',
    content:
      "Starting a month-long black and white film photography challenge! Who's in? Rules are simple: only film, only B&W, and one photo per day. Let's see those analog skills!",
    timestamp: '3 days ago',
    likes: 41,
    replies: 28,
    attachments: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
        name: 'bw-film-sample.jpg',
      },
    ],
  },
  {
    id: 8,
    author: 'Tom Anderson',
    authorAvatar:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    title: 'Equipment swap meet next month',
    content:
      "Planning an equipment swap meet for next month. Bring gear you're looking to sell/trade and find new equipment from fellow photographers. Great way to try before you buy!",
    timestamp: '4 days ago',
    likes: 19,
    replies: 15,
    attachments: [],
  },
  {
    id: 9,
    author: 'Rachel Green',
    authorAvatar:
      'https://images.unsplash.com/photo-1557053910-d9eadeed1570?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    title: 'Street art photography tour in Brooklyn',
    content:
      "Discovered some amazing murals in Bushwick today! The street art scene there is incredible. Here's a behind-the-scenes video of my photo session and some final shots.",
    timestamp: '5 days ago',
    likes: 35,
    replies: 11,
    attachments: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
        name: 'street-art-1.jpg',
      },
      {
        type: 'video',
        url: 'https://images.unsplash.com/photo-1493504828100-4d96d4dc5cf3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
        name: 'street-art-bts.mp4',
      },
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
        name: 'street-art-2.jpg',
      },
    ],
  },
];

// Mock media data
const mockMediaItems = [
  {
    id: 1,
    type: 'image',
    url: 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
    thumbnail:
      'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    caption: 'Beautiful sunset from our photography walk!',
    author: 'Sarah Kim',
    authorAvatar:
      'https://images.unsplash.com/photo-1494790108755-2616b9b123e0?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    timestamp: '2 hours ago',
    likes: 24,
    comments: [
      {
        id: 1,
        author: 'Mike Rodriguez',
        content: 'Amazing shot! What camera did you use?',
        timestamp: '1 hour ago',
      },
      {
        id: 2,
        author: 'Emma Johnson',
        content: 'Love the composition 📸',
        timestamp: '45 mins ago',
      },
    ],
  },
  {
    id: 2,
    type: 'image',
    url: 'https://images.unsplash.com/photo-1721322800607-8c38375eef04?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
    thumbnail:
      'https://images.unsplash.com/photo-1721322800607-8c38375eef04?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    caption: 'Group meetup at the local café',
    author: 'Alex Chen',
    authorAvatar:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    timestamp: '5 hours ago',
    likes: 31,
    comments: [
      { id: 1, author: 'David Park', content: 'Great meeting everyone!', timestamp: '3 hours ago' },
    ],
  },
  {
    id: 3,
    type: 'image',
    url: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
    thumbnail:
      'https://images.unsplash.com/photo-1472396961693-142e6e269027?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    caption: 'Wildlife photography session in the mountains',
    author: 'Mike Rodriguez',
    authorAvatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    timestamp: '1 day ago',
    likes: 18,
    comments: [],
  },
  {
    id: 4,
    type: 'video',
    url: 'https://images.unsplash.com/photo-1582562124811-c09040d0a901?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80',
    thumbnail:
      'https://images.unsplash.com/photo-1582562124811-c09040d0a901?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    duration: '2:34',
    caption: 'Behind the scenes of our photo shoot',
    author: 'Emma Johnson',
    authorAvatar:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    timestamp: '2 days ago',
    likes: 42,
    comments: [
      { id: 1, author: 'Sarah Kim', content: 'Love seeing the process!', timestamp: '1 day ago' },
      { id: 2, author: 'Alex Chen', content: 'Great work everyone', timestamp: '1 day ago' },
    ],
  },
];

export { mockGroupDetails, mockDiscussions, mockMediaItems };
