export const eventBenefits = [
  {
    title: 'Discover Easily –',
    desc: 'Find events that match your interests.',
  },
  {
    title: 'Seamless Management –',
    desc: 'Track schedules, tickets, and updates in one place.',
  },
  {
    title: 'Stay Connected –',
    desc: 'Get real-time notifications and reminders.',
  },
  {
    title: 'Personalized Experiences –',
    desc: 'Explore curated events based on your preferences.',
  },
  {
    title: 'Networking Opportunities –',
    desc: 'Meet like-minded people and expand your circle.',
  },
];

export const groupBenefits = [
  {
    title: 'Join Communities –',
    desc: 'Connect with people who share your passions.',
  },
  {
    title: 'Engage & Share –',
    desc: 'Post, discuss, and collaborate within your group.',
  },
  {
    title: 'Organize Together –',
    desc: 'Plan activities, polls, and events effortlessly.',
  },
  {
    title: 'Stay Updated –',
    desc: 'Never miss an announcement or group activity.',
  },
  {
    title: 'Build Meaningful Bonds –',
    desc: 'Turn online connections into real friendships.',
  },
];

export const IMAGES = [
  '/images/category-slider-1.jpg',
  '/images/category-slider-2.jpg',
  '/images/category-slider-3.jpg',
  '/images/category-slider-4.jpg',
  '/images/communitiy-1.jpg',
  '/images/communitiy-2.jpg',
  '/images/communitiy-3.jpg',
];

export const EVENTS = [
  { src: '/images/category-slider-1.jpg', title: 'Fitness Bootcamp' },
  { src: '/images/category-slider-2.jpg', title: 'Midnight DJ Battle' },
  { src: '/images/category-slider-3.jpg', title: 'Craft Beer Festival' },
  { src: '/images/category-slider-4.jpg', title: 'London City Tour' },
  { src: '/images/communitiy-1.jpg', title: 'London City Tour' },
  { src: '/images/communitiy-2.jpg', title: 'London City Tour' },
];

// Mock data - updated to support multiple media items
export const posts = [
  {
    id: 1,
    category: 'music',
    user: {
      name: 'Alex Johnson',
      username: 'alexj',
      avatar:
        'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      isVerified: true,
    },
    event: {
      name: 'Summer Music Festival',
      location: 'Central Park',
      date: '2025-06-15',
      attendees: 4500,
    },
    media: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
      },
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
      },
      {
        type: 'video',
        url: 'https://assets.mixkit.co/videos/preview/mixkit-concert-lighting-in-a-colorful-festival-27851-large.mp4',
        poster:
          'https://images.unsplash.com/photo-1469041797191-50ace28483c3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
      },
    ],
    likes: 1240,
    comments: 89,
    caption:
      'Amazing night at the Summer Music Festival! The energy was incredible! #festival #music #summer',
    timestamp: '2 hours ago',
  },
  {
    id: 2,
    category: 'tech',
    user: {
      name: 'Maya Patel',
      username: 'mayapatels',
      avatar:
        'https://images.unsplash.com/photo-1721322800607-8c38375eef04?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      isVerified: false,
    },
    event: {
      name: 'Tech Conference 2025',
      location: 'Convention Center',
      date: '2025-05-20',
      attendees: 1200,
    },
    media: [
      {
        type: 'video',
        url: 'https://assets.mixkit.co/videos/preview/mixkit-concert-lighting-in-a-colorful-festival-27851-large.mp4',
        poster:
          'https://images.unsplash.com/photo-1469041797191-50ace28483c3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
      },
    ],
    likes: 856,
    comments: 43,
    caption:
      'Learning so much at the Tech Conference! Great speakers and networking opportunities. #tech #conference #innovation',
    timestamp: '5 hours ago',
  },
  {
    id: 3,
    category: 'food',
    user: {
      name: 'Carlos Rodriguez',
      username: 'carlosr',
      avatar:
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      isVerified: true,
    },
    event: {
      name: 'Street Food Market',
      location: 'Harbor District',
      date: '2025-05-28',
      attendees: 2800,
    },
    media: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
      },
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
      },
    ],
    likes: 642,
    comments: 67,
    caption:
      "Incredible flavors at today's street food market! Had the best tacos and Korean BBQ. #food #streetfood #foodie",
    timestamp: '1 day ago',
  },
  {
    id: 4,
    category: 'art',
    user: {
      name: 'Emma Chen',
      username: 'emmac',
      avatar:
        'https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      isVerified: false,
    },
    event: {
      name: 'Modern Art Exhibition',
      location: 'City Gallery',
      date: '2025-06-10',
      attendees: 890,
    },
    media: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
      },
    ],
    likes: 423,
    comments: 28,
    caption:
      'Mind-blowing contemporary pieces at the Modern Art Exhibition. The creativity is off the charts! #art #exhibition #contemporary',
    timestamp: '2 days ago',
  },
  {
    id: 5,
    category: 'gaming',
    user: {
      name: 'Jake Thompson',
      username: 'jaket',
      avatar:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      isVerified: true,
    },
    event: {
      name: 'Gaming Championship',
      location: 'Esports Arena',
      date: '2025-06-05',
      attendees: 1500,
    },
    media: [
      {
        type: 'video',
        url: 'https://assets.mixkit.co/videos/preview/mixkit-people-pouring-a-beer-27885-large.mp4',
        poster:
          'https://images.unsplash.com/photo-1511512578047-dfb367046420?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
      },
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
      },
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
      },
    ],
    likes: 789,
    comments: 156,
    caption:
      "Epic battles at the Gaming Championship! The skill level was insane. Can't wait for next year! #gaming #esports #championship",
    timestamp: '3 days ago',
  },
  {
    id: 6,
    category: 'fitness',
    user: {
      name: 'Sofia Martinez',
      username: 'sofiam',
      avatar:
        'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      isVerified: false,
    },
    event: {
      name: 'Fitness Bootcamp',
      location: 'Riverside Park',
      date: '2025-05-30',
      attendees: 350,
    },
    media: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
      },
    ],
    likes: 287,
    comments: 34,
    caption:
      'What an intense workout session! Pushed my limits and felt amazing afterwards. Join us next week! #fitness #workout #bootcamp',
    timestamp: '4 days ago',
  },
  {
    id: 7,
    category: 'business',
    user: {
      name: 'David Kim',
      username: 'davidk',
      avatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      isVerified: true,
    },
    event: {
      name: 'Startup Pitch Night',
      location: 'Innovation Hub',
      date: '2025-06-20',
      attendees: 580,
    },
    media: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
      },
    ],
    likes: 512,
    comments: 78,
    caption:
      "Incredible ideas and passionate entrepreneurs at tonight's pitch event. The future looks bright! #startup #entrepreneurship #innovation",
    timestamp: '5 days ago',
  },
];

// Mock data for discussions
export const mockDiscussions = [
  {
    id: 1,
    author: 'Sarah Chen',
    authorAvatar:
      'https://images.unsplash.com/photo-1494790108755-2616b9b123e0?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    title: 'Best spots for golden hour photography?',
    content:
      "Hey everyone! I'm planning a golden hour shoot this weekend. Any recommendations for scenic spots with great lighting? Looking for something accessible by subway.",
    timestamp: '2 hours ago',
    likes: 12,
    replies: 5,
    groupName: 'NYC Photography Enthusiasts',
  },
  {
    id: 2,
    author: 'Mike Rodriguez',
    authorAvatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    title: 'React 18 Features Discussion',
    content:
      "What are your thoughts on the new concurrent features in React 18? I've been experimenting with Suspense and it's pretty amazing. Anyone else building production apps with it?",
    timestamp: '4 hours ago',
    likes: 8,
    replies: 12,
    groupName: 'Tech Meetup Brooklyn',
  },
  {
    id: 3,
    author: 'Jessica Park',
    authorAvatar:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    title: 'Winter Running Tips?',
    content:
      "With winter coming up, I'm looking for advice on cold weather running gear. What are your must-haves for staying warm during morning runs?",
    timestamp: '6 hours ago',
    likes: 15,
    replies: 8,
    groupName: 'Morning Runners Club',
  },
  {
    id: 4,
    author: 'David Kim',
    authorAvatar:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    title: 'Dune Thoughts - No Spoilers!',
    content:
      "Just finished reading Dune for our upcoming discussion. What an incredible world-building experience! Can't wait to hear everyone's thoughts at our next meetup.",
    timestamp: '1 day ago',
    likes: 6,
    replies: 3,
    groupName: 'Book Club Chronicles',
  },
  {
    id: 5,
    author: 'Lisa Thompson',
    authorAvatar:
      'https://images.unsplash.com/photo-1489424731084-a5d8b219a5bb?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
    title: 'Hidden Jazz Gems in Brooklyn',
    content:
      'Discovered an amazing little jazz bar in Williamsburg last night. The acoustics were incredible and they had this amazing trumpet player. Anyone else been exploring new venues?',
    timestamp: '1 day ago',
    likes: 9,
    replies: 4,
    groupName: 'Jazz & Blues Society',
  },
];

// Mock event data for trending section
export const trendingEvents = [
  {
    id: 1,
    name: 'Annual Food Festival',
    image:
      'https://images.unsplash.com/photo-1469041797191-50ace28483c3?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    date: 'Jun 25',
    location: 'Downtown Square',
    attendees: 2300,
  },
  {
    id: 2,
    name: 'Art Gallery Opening',
    image:
      'https://images.unsplash.com/photo-1721322800607-8c38375eef04?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    date: 'Jul 02',
    location: 'Modern Art Museum',
    attendees: 450,
  },
  {
    id: 3,
    name: 'Startup Pitch Night',
    video: 'https://assets.mixkit.co/videos/preview/mixkit-people-pouring-a-beer-27885-large.mp4',
    poster:
      'https://images.unsplash.com/photo-1581090464777-f3220bbe1b8b?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    date: 'Jul 12',
    location: 'Innovation Hub',
    attendees: 320,
  },
];

// Mock data for short videos
export const shortVideos = [
  {
    id: 1,
    user: {
      name: 'Mike Rodriguez',
      username: 'mikerodriguez',
      avatar:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      isVerified: true,
    },
    video: {
      url: 'https://assets.mixkit.co/videos/preview/mixkit-concert-lighting-in-a-colorful-festival-27851-large.mp4',
      poster:
        'https://images.unsplash.com/photo-1469041797191-50ace28483c3?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
    },
    caption: 'Epic festival vibes! 🎵 #festival #music #summer',
    likes: 12400,
    comments: 340,
    shares: 89,
    views: 45600,
  },
  {
    id: 2,
    user: {
      name: 'Sarah Chen',
      username: 'sarahchen',
      avatar:
        'https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      isVerified: false,
    },
    video: {
      url: 'https://assets.mixkit.co/videos/preview/mixkit-people-pouring-a-beer-27885-large.mp4',
      poster:
        'https://images.unsplash.com/photo-1511512578047-dfb367046420?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
    },
    caption: 'Best coffee recipe ever! ☕️ Try this at home #coffee #recipe',
    likes: 8900,
    comments: 234,
    shares: 67,
    views: 23400,
  },
  {
    id: 3,
    user: {
      name: 'Alex Thompson',
      username: 'alexthompson',
      avatar:
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      isVerified: true,
    },
    video: {
      url: 'https://assets.mixkit.co/videos/preview/mixkit-concert-lighting-in-a-colorful-festival-27851-large.mp4',
      poster:
        'https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
    },
    caption: 'Street food magic! 🌮 Location in bio #streetfood #foodie',
    likes: 15600,
    comments: 567,
    shares: 123,
    views: 67800,
  },
  {
    id: 4,
    user: {
      name: 'Emma Wilson',
      username: 'emmawilson',
      avatar:
        'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      isVerified: false,
    },
    video: {
      url: 'https://assets.mixkit.co/videos/preview/mixkit-people-pouring-a-beer-27885-large.mp4',
      poster:
        'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
    },
    caption: "Morning workout routine 💪 Who's joining me? #fitness #workout",
    likes: 6700,
    comments: 189,
    shares: 45,
    views: 18900,
  },
  {
    id: 5,
    user: {
      name: 'David Kim',
      username: 'davidkim',
      avatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      isVerified: true,
    },
    video: {
      url: 'https://assets.mixkit.co/videos/preview/mixkit-concert-lighting-in-a-colorful-festival-27851-large.mp4',
      poster:
        'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
    },
    caption: 'Startup life be like... 🚀 #startup #entrepreneurship #tech',
    likes: 9300,
    comments: 298,
    shares: 78,
    views: 31200,
  },
  {
    id: 6,
    user: {
      name: 'Lisa Park',
      username: 'lisapark',
      avatar:
        'https://images.unsplash.com/photo-1721322800607-8c38375eef04?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
      isVerified: false,
    },
    video: {
      url: 'https://assets.mixkit.co/videos/preview/mixkit-people-pouring-a-beer-27885-large.mp4',
      poster:
        'https://images.unsplash.com/photo-1541961017774-22349e4a1262?ixlib=rb-1.2.1&auto=format&fit=crop&w=1400&q=80',
    },
    caption: 'Art therapy session 🎨 So therapeutic! #art #painting #creativity',
    likes: 4200,
    comments: 156,
    shares: 34,
    views: 12800,
  },
];

// Function to generate additional short videos
export const generateMoreShorts = (startId: number, count: number) => {
  const names = [
    'Jordan Taylor',
    'Casey Morgan',
    'Riley Chen',
    'Avery Johnson',
    'Quinn Davis',
    'Parker Smith',
    'Sage Wilson',
    'River Brown',
    'Phoenix Lee',
    'Rowan Garcia',
  ];
  const captions = [
    'Amazing transformation! ✨ #glow #beauty #skincare',
    'Cooking hack that changed my life! 🍳 #cooking #lifehack',
    'This dance is trending! 💃 #dance #viral #fun',
    'DIY room makeover on a budget 🏠 #diy #home #budget',
    'Study tips that actually work! 📚 #study #tips #student',
    'Workout you can do anywhere 💪 #workout #fitness #home',
    'Satisfying art process 🎨 #art #satisfying #creative',
    'Travel tips for beginners ✈️ #travel #tips #adventure',
    'Pet training made easy! 🐕 #pets #training #animals',
    'Fashion haul on a budget 👗 #fashion #haul #style',
  ];
  const avatars = [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1527980965255-d3b416303d12?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1522075469751-3847ae2e40a4?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1534308143481-c55c7e5e85de?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
  ];

  return Array.from({ length: count }, (_, i) => ({
    id: startId + i,
    user: {
      name: names[i % names.length],
      username: names[i % names.length].toLowerCase().replace(' ', ''),
      avatar: avatars[i % avatars.length],
      isVerified: Math.random() > 0.7,
    },
    video: {
      url:
        i % 2 === 0
          ? 'https://assets.mixkit.co/videos/preview/mixkit-concert-lighting-in-a-colorful-festival-27851-large.mp4'
          : 'https://assets.mixkit.co/videos/preview/mixkit-people-pouring-a-beer-27885-large.mp4',
      poster: avatars[i % avatars.length],
    },
    caption: captions[i % captions.length],
    likes: Math.floor(Math.random() * 50000) + 1000,
    comments: Math.floor(Math.random() * 1000) + 50,
    shares: Math.floor(Math.random() * 200) + 10,
    views: Math.floor(Math.random() * 100000) + 5000,
  }));
};
