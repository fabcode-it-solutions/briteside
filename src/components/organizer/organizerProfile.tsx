/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  MapPin,
  Calendar,
  Users,
  Star,
  ExternalLink,
  ArrowLeft,
  Globe,
  Mail,
  Ticket,
  TrendingUp,
  BadgeCheck,
  Phone,
  Building2,
} from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import Link from 'next/link';

interface OrganizerEvent {
  id: string;
  slug?: string;
  title: string;
  startDate: string;
  coverImageUrl?: string | null;
  city?: string | null;
  state?: string | null;
  isFree: boolean;
  price?: number | null;
  category?: { name: string } | null;
}

interface OrganizerProfile {
  id: string;
  organizerCode: string;
  businessName?: string | null;
  businessDescription?: string | null;
  businessType?: string | null;
  logoUrl?: string | null;
  websiteUrl?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  businessAddress?: string | null;
  isVerified: boolean;
  rating?: string | number | null;
  totalEvents?: number;
  user: { id: string; firstName: string; lastName: string; email: string; username: string };
  upcomingEvents?: OrganizerEvent[];
  pastEvents?: OrganizerEvent[];
  stats?: {
    totalEvents: number;
    averageRating: number;
    totalReviews: number;
    totalTicketsSold: number;
  };
}

function ProfileSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="rounded-xl overflow-hidden border border-border">
        <div className="h-40 bg-muted" />
        <div className="p-6 space-y-4">
          <div className="flex gap-4 -mt-16">
            <div className="h-24 w-24 rounded-full bg-muted border-4 border-background shrink-0" />
            <div className="mt-10 space-y-2 flex-1">
              <div className="h-6 w-48 bg-muted rounded" />
              <div className="h-4 w-32 bg-muted rounded" />
            </div>
          </div>
          <div className="h-4 w-full bg-muted rounded" />
          <div className="h-4 w-2/3 bg-muted rounded" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-24 bg-muted rounded-lg" />
        ))}
      </div>
      {[1, 2, 3].map(i => (
        <div key={i} className="h-28 bg-muted rounded-xl" />
      ))}
    </div>
  );
}

function EventCard({ event }: { event: OrganizerEvent }) {
  return (
    <Link href={`/events/${event.slug}`}>
      <div className="group flex gap-4 p-4 rounded-xl border border-border hover:border-primary/40 hover:bg-muted/40 transition-all">
        <div className="h-20 w-20 rounded-lg overflow-hidden bg-muted shrink-0">
          {event.coverImageUrl ? (
            <img
              src={event.coverImageUrl}
              alt={event.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold truncate group-hover: text-primary dark:text-white transition-colors">
            {event.title}
          </h4>
          <p className="text-sm text-muted-foreground mt-0.5">
            {new Date(event.startDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
          {(event.city || event.state) && (
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <MapPin className="h-3 w-3" />
              {[event.city, event.state].filter(Boolean).join(', ')}
            </p>
          )}
          <div className="flex items-center gap-2 mt-2">
            <Badge variant={event.isFree ? 'secondary' : 'outline'} className="text-xs">
              {event.isFree ? 'Free' : `$${event.price ?? '—'}`}
            </Badge>
            {event.category && (
              <Badge variant="outline" className="text-xs">
                {event.category.name}
              </Badge>
            )}
          </div>
        </div>
        <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0 opacity-0 group-hover:opacity-100 transition-opacity mt-1" />
      </div>
    </Link>
  );
}

export default function OrganizerProfilePage() {
  const params = useParams();
  const router = useRouter();
  const username = params?.username as string;

  const [profile, setProfile] = useState<OrganizerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;
    const fetchProfile = async () => {
      try {
        setLoading(true);

        // Step 1: find organizer by username from the list
        const listRes = await apiClient.get('/organizers');
        const allOrganizers: OrganizerProfile[] =
          listRes?.data?.organizers ?? listRes?.organizers ?? [];
        const matched = allOrganizers.find(
          o => o.user?.username?.toLowerCase() === username.toLowerCase()
        );

        if (!matched) {
          setError('Organizer not found.');
          return;
        }

        // Step 2: fetch full profile + events in parallel using existing routes
        const [profileRes, eventsRes] = await Promise.allSettled([
          apiClient.get(`/organizer-profiles/${matched.id}`),
          apiClient.get(`/organizer-profiles/${matched.id}/events?limit=20&status=published`),
        ]);

        const profileData: OrganizerProfile =
          profileRes.status === 'fulfilled'
            ? (profileRes.value?.data?.organizer ??
              profileRes.value?.data?.data?.organizer ??
              matched)
            : matched;

        const now = new Date();
        const allEvents: OrganizerEvent[] =
          eventsRes.status === 'fulfilled'
            ? (eventsRes.value?.data?.events ?? eventsRes.value?.data?.data?.events ?? [])
            : [];

        const upcomingEvents = allEvents
          .filter(e => new Date(e.startDate) >= now)
          .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
          .slice(0, 10);

        const pastEvents = allEvents
          .filter(e => new Date(e.startDate) < now)
          .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
          .slice(0, 6);

        setProfile({ ...profileData, upcomingEvents, pastEvents });
      } catch (err: unknown) {
        const e = err as { response?: { status?: number } };
        setError(
          e?.response?.status === 404
            ? 'Organizer not found.'
            : 'Failed to load profile. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [username]);

  if (loading)
    return (
      <div className="max-w-4xl mx-auto py-8 px-4">
        <ProfileSkeleton />
      </div>
    );

  if (error || !profile) {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4 flex flex-col items-center text-center gap-4">
        <div className="p-5 rounded-full bg-muted">
          <Users className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold">{error ?? 'Organizer not found'}</h2>
        <p className="text-muted-foreground text-sm max-w-sm">
          This organizer profile may not exist or has been removed.
        </p>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Go Back
        </Button>
      </div>
    );
  }

  const displayName = profile.businessName ?? `${profile.user.firstName} ${profile.user.lastName}`;
  const rating = parseFloat(String(profile.rating ?? 0));
  const stats = [
    { icon: Calendar, label: 'Total Events', value: profile.totalEvents ?? 0 },
    {
      icon: Star,
      label: 'Avg Rating',
      value: profile.stats?.averageRating
        ? profile.stats.averageRating.toFixed(1)
        : rating > 0
          ? rating.toFixed(1)
          : '—',
    },
    { icon: Ticket, label: 'Tickets Sold', value: profile.stats?.totalTicketsSold ?? '—' },
  ];
  const socials = [
    { icon: Globe, href: profile.websiteUrl, label: 'Website' },
    {
      icon: Mail,
      href: profile.contactEmail ? `mailto:${profile.contactEmail}` : null,
      label: 'Email',
    },
    {
      icon: Phone,
      href: profile.contactPhone ? `tel:${profile.contactPhone}` : null,
      label: 'Phone',
    },
  ].filter(s => s.href);

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-6">
      <Button
        variant="ghost"
        size="sm"
        className="gap-2 text-muted-foreground"
        onClick={() => router.back()}
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </Button>

      <Card className="overflow-hidden">
        <div className="h-40 bg-gradient-to-br from-primary/20 via-primary/10 to-muted" />
        <CardContent className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 mb-4">
            <Avatar className="h-24 w-24 border-4 border-background shadow-lg shrink-0">
              <AvatarImage src={profile.logoUrl ?? undefined} />
              <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                {displayName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="sm:mb-1 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold">{displayName}</h1>
                {profile.isVerified && (
                  <Badge className="bg-blue-500/10 text-blue-500 border border-blue-500/20 gap-1">
                    <BadgeCheck className="h-3 w-3" /> Verified
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground text-sm">@{profile.user.username}</p>
              {profile.businessType && (
                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                  <Building2 className="h-3.5 w-3.5" />
                  {profile.businessType}
                </p>
              )}
              {profile.businessAddress && (
                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {profile.businessAddress}
                </p>
              )}
            </div>
            {socials.length > 0 && (
              <div className="flex gap-2 shrink-0">
                {socials.map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href!}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={label}
                    className="p-2 rounded-lg border border-border hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>
          {profile.businessDescription && (
            <p className="text-sm text-muted-foreground leading-relaxed mt-2">
              {profile.businessDescription}
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-4">
        {stats.map(({ icon: Icon, label, value }) => (
          <Card key={label}>
            <CardContent className="p-4 flex flex-col items-center text-center gap-1">
              <div className="p-2 rounded-full bg-primary/10">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {(profile.upcomingEvents?.length ?? 0) > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Ticket className="h-5 w-5 text-primary" /> Upcoming Events
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {profile.upcomingEvents!.map(event => (
              <EventCard key={event.id} event={event} />
            ))}
          </CardContent>
        </Card>
      )}

      {(profile.pastEvents?.length ?? 0) > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-5 w-5 text-primary" /> Past Events
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {profile.pastEvents!.map(event => (
              <EventCard key={event.id} event={event} />
            ))}
          </CardContent>
        </Card>
      )}

      {(profile.upcomingEvents?.length ?? 0) === 0 && (profile.pastEvents?.length ?? 0) === 0 && (
        <Card>
          <CardContent className="py-16 flex flex-col items-center text-center gap-3">
            <Calendar className="h-10 w-10 text-muted-foreground" />
            <p className="font-medium">No events yet</p>
            <p className="text-sm text-muted-foreground">
              This organizer hasn&rsquo;t published any events.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
