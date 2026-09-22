/* eslint-disable @next/next/no-img-element */
'use client';

import React from 'react';
import { Globe, Calendar, Star, Users, CheckCircle, Mail, Loader2, ArrowLeft } from 'lucide-react';
import { OrganizerProfile, OrganizerStats } from '@/types/organizerProfile';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Separator } from '@/components/ui/Separator';
import { Card, CardContent } from '@/components/ui/Card';
import { useFollowOrganizer } from '@/hooks/useFollow';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface OrganizerProfileHeaderProps {
  organizer: OrganizerProfile;
  stats: OrganizerStats;
  currentUserId?: string;
}

const OrganizerProfileHeader: React.FC<OrganizerProfileHeaderProps> = ({
  organizer,
  stats,
  currentUserId,
}) => {
  const socialUserId = organizer.user?.id ?? organizer.user ?? undefined;
  const isOwner = Boolean(currentUserId && socialUserId && currentUserId === socialUserId);

  const { isFollowing, loading, toggleFollow } = useFollowOrganizer(
    socialUserId,
    organizer.isFollowing ?? false
  );
  const router = useRouter();
  console.log(organizer.coverImage, 'organizer.profilePicture');
  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>
      <div className="relative h-48 md:h-64 rounded-lg overflow-hidden">
        {organizer.coverImage ? (
          <img
            src={organizer.coverImage || '/assets/images/download.png'}
            alt="Cover"
            className="object-cover w-full h-full"
          />
        ) : (
          <Image
            src="/assets/images/download.png"
            alt=""
            width={896}
            height={256}
            className="object-cover w-full h-full"
          />
        )}
        <div className="absolute inset-0 bg-black/20" />
      </div>

      {/* Organizer Header */}
      <div className="relative px-6">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <Avatar className="h-24 w-24 md:h-32 md:w-32 border-4 border-background">
            <AvatarImage src={organizer.profilePicture} />
            <AvatarFallback className="text-2xl">
              {organizer.organizationName?.[0] ?? <Users className="h-8 w-8" />}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 space-y-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl md:text-3xl font-bold">{organizer.organizationName}</h1>
                {organizer.isVerified && (
                  <CheckCircle className="h-6 w-6 text-blue-500 fill-current" />
                )}
              </div>

              <p className="text-muted-foreground leading-relaxed mb-2 line-clamp-2">
                {organizer.description || 'No description available'}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                {organizer.website && (
                  <a
                    href={organizer.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    <Globe className="h-4 w-4" />
                    Website
                  </a>
                )}
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>Joined {new Date(organizer.createdAt).getFullYear()}</span>
                </div>
              </div>
            </div>

            {/* Action buttons — hidden for the organizer owner */}
            {!isOwner && (
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={toggleFollow}
                  disabled={loading}
                  className={`min-w-[110px] transition-all duration-200 ${
                    isFollowing ? 'bg-green-600 hover:bg-green-800' : ''
                  }`}
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : isFollowing ? (
                    'Following'
                  ) : (
                    'Follow'
                  )}
                </Button>

                <Link
                  href="/contact "
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2"
                >
                  <Mail className="h-4 w-4 mr-2" />
                  Contact
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <Separator />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{stats.totalEvents}</div>
            <div className="text-sm text-muted-foreground">Events Organized</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{stats.upcomingEvents}</div>
            <div className="text-sm text-muted-foreground">Upcoming Events</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-1">
              <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
              <span className="text-2xl font-bold">{stats.averageRating.toFixed(1)}</span>
            </div>
            <div className="text-sm text-muted-foreground">{stats.totalReviews} reviews</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{stats.totalTicketsSold}</div>
            <div className="text-sm text-muted-foreground">Tickets Sold</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OrganizerProfileHeader;
