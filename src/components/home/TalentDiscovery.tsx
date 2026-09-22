/* eslint-disable @next/next/no-img-element */
import { ArrowRight, MessageCircle, Star, Video } from 'lucide-react';
import React from 'react';
import { Card } from '../ui/Card';
import Link from 'next/link';
import { Button } from '../ui/Button';
import { useTalentSession } from '@/hooks/useTalentSession';

const features = [
  {
    title: 'Video Calls',
    description: 'Face-to-face sessions',
    icon: Video,
    bg: 'bg-primary/20',
    iconColor: 'text-primary',
  },
  {
    title: 'Direct Messages',
    description: 'Priority responses',
    icon: MessageCircle,
    bg: 'bg-secondary/20',
    iconColor: 'text-secondary',
  },
];

const TalentDiscovery = () => {
  return (
    <section className="py-24 bg-gradient-to-br from-primary/5 to-secondary/5 max-des-xs:py-[60px] max-mb-xl:py-[30px]">
      <div className="max-w-[1400px] w-full mx-auto px-[2rem]">
        <div className="grid lg:grid-cols-2 gap-16 items-center max-tab-lg:gap-8">
          {/* Left Content */}
          <div className="space-y-6 max-mb-md:space-y-4">
            <div className="inline-flex items-center gap-2 bg-primary/10  text-primary dark:text-white px-4 py-2 rounded-full text-sm font-medium">
              <Star className="h-4 w-4" />
              Featured Talent
            </div>

            <h2 className="text-3xl md:text-4xl font-bold">Connect with amazing people</h2>

            <p className="text-muted-foreground text-lg">
              Book 1:1 video sessions with celebrities, coaches, mentors, influencers, and creators.
              Get personalized advice and build meaningful relationships.
            </p>

            <div className="grid grid-cols-2 gap-4">
              {features.map(({ title, description, icon: Icon, bg, iconColor }) => (
                <Card key={title} className="p-4">
                  <div className="flex items-center gap-3 max-sm:flex-col">
                    <div
                      className={`h-10 w-10  rounded-full ${bg} flex items-center justify-center`}
                    >
                      <Icon className={`h-5 max-mb-xl:w-4 max-mb-xl:h-4 w-5 ${iconColor}`} />
                    </div>
                    <div className="max-mb-xl:text-center">
                      <div className="font-semibold">{title}</div>
                      <div className="text-sm text-muted-foreground">{description}</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Right Image */}
          <div className="relative">
            {/* Browser Window Frame */}
            <div className="rounded-2xl shadow-2xl overflow-hidden bg-muted/80 border border-border">
              {/* Browser Header */}
              <div className="flex items-center justify-between px-4 py-2 bg-muted">
                <div className="flex items-center gap-2">
                  <div className="h-2.5 w-2.5 rounded-full bg-destructive/70"></div>
                  <div className="h-2.5 w-2.5 rounded-full bg-yellow-400/70"></div>
                  <div className="h-2.5 w-2.5 rounded-full bg-green-400/70"></div>
                </div>
                <div className="text-xs text-muted-foreground font-medium">
                  Briteside Video Call
                </div>
                <div className="w-14"></div>
              </div>

              {/* Video Content with Controls */}
              <div className="relative">
                <video
                  src="/assets/video/video-call-straight-DwHKJ2CZ.mp4"
                  loop
                  muted
                  playsInline
                  autoPlay
                  className="w-full h-[400px] object-cover"
                />

                {/* Video Call Controls Overlay */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                  <div className="grid grid-cols-2 gap-4">
                    {/* Devon J. Controls */}
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-primary/70 text-xs font-medium">Devon J.</span>
                      <div className="flex items-center justify-center gap-2">
                        <button className="h-8 w-8 rounded-full bg-muted/30 backdrop-blur-sm flex items-center justify-center border border-white/20">
                          <Video className="h-4 w-4 text-primary" />
                        </button>
                        <button className="h-8 w-8 rounded-full bg-muted/30 backdrop-blur-sm flex items-center justify-center border border-white/20">
                          <MessageCircle className="h-4 w-4 text-primary" />
                        </button>
                        <button className="h-9 w-9 rounded-full bg-destructive flex items-center justify-center">
                          <span className=" text-primary dark:text-white text-sm rotate-[135deg]">
                            📞
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Sarah P. Controls */}
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-primary/70 text-xs font-medium">Sarah P.</span>
                      <div className="flex items-center justify-center gap-2">
                        <button className="h-8 w-8 rounded-full bg-muted/30 backdrop-blur-sm flex items-center justify-center border border-white/20">
                          <Video className="h-4 w-4 text-primary" />
                        </button>
                        <button className="h-8 w-8 rounded-full bg-muted/30 backdrop-blur-sm flex items-center justify-center border border-white/20">
                          <MessageCircle className="h-4 w-4 text-primary" />
                        </button>
                        <button className="h-9 w-9 rounded-full bg-destructive flex items-center justify-center">
                          <span className=" text-primary dark:text-white text-sm rotate-[135deg]">
                            📞
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Timer */}
                  <div className="text-center mt-2">
                    <span className="text-primary/80 text-xs">12:34</span>
                  </div>
                </div>
              </div>
            </div>

            <Card className="absolute max-lg:hidden -bottom-14 -left-6 p-4 shadow-xl bg-card max-tab-lg:left-2 max-tab-lg:bottom-2 max-sm:p-2 max-des-xs:-left-4 max-des-xs:-bottom-4">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/images/photo-profile.jfif"
                  alt="Creator"
                  className="h-12 w-12 rounded-full object-cover"
                />
                <div>
                  <div className="font-semibold">Devon Johnson</div>
                  <div className="text-sm text-muted-foreground">Business Coach</div>
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span>4.9</span>
                    <span className="text-muted-foreground">(128 reviews)</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TalentDiscovery;
// "use client"

// import { useState } from "react";

// import { cn } from "@/lib/utils";
// import { Search } from "lucide-react";
// import { Input } from "../ui/Input";
// import { ScrollArea, ScrollBar } from "../ui/SocialArea";
// import { TalentCard } from "./TalentCard";
// import { Card } from "../ui/Card";
// import { Button } from "../ui/Button";

// // Category data with emojis
// const categoryData = [
//   { id: "Business", name: "Business", emoji: "💼" },
//   { id: "Technology", name: "Technology", emoji: "💻" },
//   { id: "Fitness", name: "Fitness", emoji: "💪" },
//   { id: "Art", name: "Art", emoji: "🎨" },
//   { id: "Food", name: "Food", emoji: "🍔" },
//   { id: "Fashion", name: "Fashion", emoji: "👗" },
//   { id: "Music", name: "Music", emoji: "🎵" },
// ];

// // Mock talent data
// const talentUsers = [
//   {
//     id: 1,
//     name: "Sarah Johnson",
//     username: "sarahjohnson",
//     avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
//     isVerified: true,
//     category: "Business",
//     title: "Marketing Strategist & Brand Consultant",
//     location: "New York, NY",
//     rating: 4.9,
//     reviewCount: 127,
//     price: 150,
//     availability: "Available Today",
//     description: "15+ years of experience helping businesses scale their marketing efforts. Specialized in digital strategy, brand positioning, and growth marketing."
//   },
//   {
//     id: 2,
//     name: "Michael Chen",
//     username: "michaelchen",
//     avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
//     isVerified: true,
//     category: "Technology",
//     title: "Senior Software Engineer & Tech Lead",
//     location: "San Francisco, CA",
//     rating: 5.0,
//     reviewCount: 89,
//     price: 200,
//     availability: "Available This Week",
//     description: "Expert in full-stack development, system design, and mentoring junior developers. Former FAANG engineer with 10+ years of experience."
//   },
//   {
//     id: 3,
//     name: "Emma Rodriguez",
//     username: "emmarodriguez",
//     avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
//     isVerified: false,
//     category: "Fitness",
//     title: "Certified Personal Trainer & Nutritionist",
//     location: "Los Angeles, CA",
//     rating: 4.8,
//     reviewCount: 203,
//     price: 80,
//     availability: "Available Today",
//     description: "Helping clients achieve their fitness goals through personalized training and nutrition plans. NASM certified with specialization in strength training."
//   },
//   {
//     id: 4,
//     name: "David Kim",
//     username: "davidkim",
//     avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
//     isVerified: true,
//     category: "Business",
//     title: "Startup Advisor & Venture Capitalist",
//     location: "Austin, TX",
//     rating: 4.9,
//     reviewCount: 156,
//     price: 250,
//     availability: "Available Next Week",
//     description: "Invested in 50+ startups, mentored hundreds of founders. Available for fundraising advice, pitch deck reviews, and strategic guidance."
//   },
//   {
//     id: 5,
//     name: "Lisa Park",
//     username: "lisapark",
//     avatar: "https://images.unsplash.com/photo-1721322800607-8c38375eef04?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
//     isVerified: true,
//     category: "Art",
//     title: "Professional Artist & Creative Director",
//     location: "Portland, OR",
//     rating: 4.7,
//     reviewCount: 94,
//     price: 120,
//     availability: "Available This Week",
//     description: "Award-winning artist specializing in contemporary art and digital illustration. Available for creative consultations and portfolio reviews."
//   },
//   {
//     id: 6,
//     name: "James Wilson",
//     username: "jameswilson",
//     avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
//     isVerified: false,
//     category: "Food",
//     title: "Executive Chef & Culinary Instructor",
//     location: "Chicago, IL",
//     rating: 4.8,
//     reviewCount: 167,
//     price: 100,
//     availability: "Available Today",
//     description: "20+ years of culinary experience in Michelin-starred restaurants. Offering cooking lessons, menu consultations, and culinary career advice."
//   },
//   {
//     id: 7,
//     name: "Rachel Thompson",
//     username: "rachelthompson",
//     avatar: "https://images.unsplash.com/photo-1544725176-7c40e5a71c5e?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
//     isVerified: true,
//     category: "Fashion",
//     title: "Fashion Stylist & Personal Shopper",
//     location: "Miami, FL",
//     rating: 4.9,
//     reviewCount: 221,
//     price: 90,
//     availability: "Available Today",
//     description: "Professional stylist with 12 years of experience. Specializing in wardrobe makeovers, personal shopping, and style consultations."
//   },
//   {
//     id: 8,
//     name: "Alex Martinez",
//     username: "alexmartinez",
//     avatar: "https://images.unsplash.com/photo-1522075469751-3847ae2e40a4?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
//     isVerified: false,
//     category: "Music",
//     title: "Music Producer & Sound Engineer",
//     location: "Nashville, TN",
//     rating: 4.8,
//     reviewCount: 112,
//     price: 130,
//     availability: "Available This Week",
//     description: "Grammy-nominated producer offering music production consultations, mixing/mastering advice, and career guidance for aspiring artists."
//   }
// ];

// const DiscoverTalent = () => {
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

//   // Filter talent based on search and category
//   const filteredTalent = talentUsers.filter((talent) => {
//     const matchesSearch =
//       talent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       talent.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       talent.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       talent.description.toLowerCase().includes(searchQuery.toLowerCase());

//     const matchesCategory = selectedCategory === null || talent.category === selectedCategory;

//     return matchesSearch && matchesCategory;
//   });

//   return (
//     <div className="max-w-4xl mx-auto">
//       <div className="mb-6">
//         <h1 className="text-3xl font-bold mb-2">Discover Talent</h1>
//         <p className="text-muted-foreground">
//           Connect with experts and book 1:1 sessions
//         </p>
//       </div>

//       <div className="space-y-6">
//         {/* Search */}
//         <div className="relative">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//           <Input
//             placeholder="Search by name, expertise, or category..."
//             value={searchQuery}
//             onChange={(e) => setSearchQuery(e.target.value)}
//             className="pl-10"
//           />
//         </div>

//         {/* Category Filters */}
//         <div className="flex justify-center">
//           <div className="w-full max-w-4xl">
//             <ScrollArea className="w-full whitespace-nowrap">
//               <div className="flex gap-3 p-4 pb-2 justify-center">
//                 {/* All Categories */}
//                 <button
//                   onClick={() => setSelectedCategory(null)}
//                   className={cn(
//                     "flex flex-col items-center gap-2 min-w-[72px] p-3 rounded-lg transition-all hover:scale-105",
//                     selectedCategory === null
//                       ? "bg-primary text-primary-foreground shadow-md"
//                       : "bg-muted hover:bg-muted/80"
//                   )}
//                 >
//                   <div className="text-2xl">✨</div>
//                   <span className="text-xs font-medium text-center">All</span>
//                 </button>

//                 {/* Category Filters */}
//                 {categoryData.map((category) => (
//                   <button
//                     key={category.id}
//                     onClick={() => setSelectedCategory(category.id)}
//                     className={cn(
//                       "flex flex-col items-center gap-2 min-w-[72px] p-3 rounded-lg transition-all hover:scale-105",
//                       selectedCategory === category.id
//                         ? "bg-primary text-primary-foreground shadow-md"
//                         : "bg-muted hover:bg-muted/80"
//                     )}
//                   >
//                     <div className="text-2xl">{category.emoji}</div>
//                     <span className="text-xs font-medium text-center">{category.name}</span>
//                   </button>
//                 ))}
//               </div>
//               <ScrollBar orientation="horizontal" />
//             </ScrollArea>
//           </div>
//         </div>

//         {/* Talent Grid */}
//         <div className="space-y-4">
//           {filteredTalent.length > 0 ? (
//             filteredTalent.map((talent) => (
//               <TalentCard key={talent.id} talent={talent} />
//             ))
//           ) : (
//             <Card className="p-8 text-center">
//               <p className="text-muted-foreground">No talent found matching your criteria</p>
//               <Button
//                 variant="link"
//                 onClick={() => {
//                   setSearchQuery("");
//                   setSelectedCategory(null);
//                 }}
//                 className="mt-2"
//               >
//                 Clear filters
//               </Button>
//             </Card>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default DiscoverTalent;
