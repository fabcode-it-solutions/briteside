/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

import {
  Users,
  MapPin,
  Tag,
  Lock,
  Globe,
  UserCheck,
  Pencil,
  X,
  Crown,
  ImageOff,
} from 'lucide-react';
import EditGroupForm from '../settings/GroupInfoForm';

// ─── Types ────────────────────────────────────────────────────────────────────
interface GroupInfo {
  id: string;
  name: string;
  slug?: string;
  description: string;
  coverImageUrl: string | null;
  isPublic: boolean;
  requiresApproval: boolean;
  maxMembers: number;
  isPaid: boolean;
  subscriptionPrice: number | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  category?: { id: string; name: string } | null;
  tags?: { id: string; name: string; tag: string }[];
  _count?: { members: number };
}

interface GroupInfoCardProps {
  groupId: string;
  slug?: string;
}

export function GroupInfoCard({ groupId, slug }: GroupInfoCardProps) {
  const toast = useToast();
  const [group, setGroup] = useState<GroupInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  console.log(group?.slug, group?.name, 'slug');
  const fetchGroup = async () => {
    try {
      setLoading(true);
      const identifier = slug || groupId;
      console.log(identifier, 'identifier');
      const res = await apiClient.get(`/groups/${identifier}`);
      const data: GroupInfo = res?.data?.group ?? res?.group;
      setGroup(data);
    } catch {
      toast.error('Error', 'Failed to load group info');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId]);

  // ── Loading skeleton ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="h-48 rounded-lg bg-muted animate-pulse" />
          <div className="space-y-2">
            <div className="h-6 w-1/2 bg-muted rounded animate-pulse" />
            <div className="h-4 w-full bg-muted rounded animate-pulse" />
            <div className="h-4 w-3/4 bg-muted rounded animate-pulse" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!group) return null;

  if (isEditing) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Editing group info — changes are saved when you click <strong>Save Changes</strong>.
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1 text-muted-foreground"
            onClick={() => setIsEditing(false)}
          >
            <X className="h-4 w-4" />
            Cancel Editing
          </Button>
        </div>
        <EditGroupForm groupId={groupId} />
      </div>
    );
  }

  // ── View mode ─────────────────────────────────────────────────────────────
  const location = [group.city, group.state, group.country].filter(Boolean).join(', ');
  const tags = group.tags ?? [];

  return (
    <Card className="overflow-hidden">
      <div className="relative h-48 bg-muted">
        {group.coverImageUrl ? (
          <img src={group.coverImageUrl} alt={group.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageOff className="h-8 w-8" />
            <span className="text-xs">No cover image</span>
          </div>
        )}
        {/* <button
          onClick={() => setIsEditing(true)}
          className="absolute top-3 right-3 flex items-center gap-1.5  rounded-md text-sm px-2 py-1 bg-primary hover:bg-primary/80 backdrop-blur-sm  text-foreground font-medium shadow-sm transition-colors"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit Group
        </button> */}
      </div>

      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold truncate">{group.name}</h2>
            {group.category && (
              <p className="text-xs text-muted-foreground mt-0.5">{group.category.name}</p>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line line-clamp-4">
          {group.description}
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          {group._count?.members != null && (
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              {group._count.members} / {group.maxMembers} members
            </span>
          )}
          {location && (
            <span className="flex items-center gap-1.5 min-w-0">
              <MapPin className="h-4 w-4 shrink-0" />
              <span className="truncate">{group.address ? group.address : location}</span>
            </span>
          )}
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <Tag className="h-3.5 w-3.5 text-muted-foreground mt-0.5" />
            {tags.map(t => (
              <Badge key={t.id} variant="secondary" className="text-xs px-2 py-0.5">
                {t.name ?? t.tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default GroupInfoCard;
