/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import React, { useState, useCallback, useMemo, useRef, Suspense, useEffect } from 'react';
import {
  Link as LinkIcon,
  Calendar,
  Settings,
  UserPlus,
  UserMinus,
  Camera,
  BarChart3,
  Loader2,
  X,
  ImagePlus,
  UserCheck,
  Filter,
  Pencil,
  ListOrdered,
  Video,
  Star,
  Send,
  Globe,
  Lock,
} from 'lucide-react';
import type { SocialProfile } from '@/types/social';
import { SendMessageButton } from './SendMessageButton';
import { Card, CardContent } from '../ui/Card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { Button } from '../ui/Button';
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
import { Textarea } from '../ui/TextArea';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useImageUpload } from '@/hooks/useImageUpload';
import { useRouter } from 'next/navigation';
import { ImageCropDialog } from '../ui/ImageCropDialog';
import { useToast } from '@/contexts/ToastContext';
import { useAuth } from '@/contexts/AuthContext';
import InterestsSelector, { UserInterest } from '../profile/InterestSelector';
import { Badge } from '../ui/Badge';
import { FollowersDialog } from './FollowersDialog';
import FollowRequestsModal from './FollowRequestModal';
import { useFollowToggle } from '@/hooks/useFollowToggle';
import { CoverUploadDialog } from './CoverImageUploadDialog';

interface InterestCategory {
  id: string;
  name: string;
  icon?: string;
}

interface UserInterestData {
  categoryId: string;
  intensity: number;
  isVisible: boolean;
}

interface ProfileHeaderProps {
  profile: SocialProfile;
  isOwnProfile: boolean;
  onFollow: () => Promise<void>;
  onUnfollow: () => Promise<void>;
  onEdit: () => void;
  onInsights: () => void;
  onBook1on1: () => void;
  onFollowersClick: () => void;
  onFollowingClick: () => void;
  onSendPriorityMessage?: (subject: string, message: string) => Promise<void>;
  onSendGeneralMessage?: (subject: string, message: string) => Promise<void>;
  onProfileUpdated?: (updated: SocialProfile) => void;
  onStatusUpdated?: () => void;
}

// ─── Cover section ────────────────────────────────────────────────────────────
interface CoverSectionProps {
  coverImages: string[];
  isOwnProfile: boolean;
  onCoverButtonClick: () => void;
  uploading: boolean;
}

const CoverSection = React.memo<CoverSectionProps>(
  ({ coverImages, isOwnProfile, onCoverButtonClick, uploading }) => {
    const activeCover = coverImages?.[0] ?? null;

    return (
      <div className="relative w-full h-64 md:h-80 mb-6 rounded-lg overflow-hidden bg-muted">
        {activeCover ? (
          <img src={activeCover} alt="Cover" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground gap-2">
            <ImagePlus className="h-10 w-10 opacity-40" />
            <span className="text-sm opacity-60">No cover image</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40 pointer-events-none" />

        {isOwnProfile && (
          <Button
            variant="secondary"
            size="sm"
            className="absolute top-4 right-4 bg-background/80 hover:bg-background"
            onClick={onCoverButtonClick}
            disabled={uploading}
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Uploading…
              </>
            ) : (
              <>
                <Camera className="h-4 w-4 mr-2" />
                {activeCover ? 'Change Cover' : 'Add Cover'}
              </>
            )}
          </Button>
        )}
      </div>
    );
  }
);
CoverSection.displayName = 'CoverSection';

// ─── Private Account Lock Banner ──────────────────────────────────────────────
interface PrivateLockBannerProps {
  isRequested: boolean;
  followLoading: boolean;
  onFollowToggle: () => void;
}

const PrivateLockBanner = React.memo<PrivateLockBannerProps>(
  ({ isRequested, followLoading, onFollowToggle }) => (
    <div className="flex flex-col items-center gap-3 py-8 px-6 mt-4 rounded-xl border border-dashed border-muted-foreground/30 bg-muted/10 text-center">
      <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
        <Lock className="h-6 w-6 text-muted-foreground" />
      </div>
      <div>
        <p className="text-sm font-semibold">This account is private</p>
        <p className="text-xs text-muted-foreground mt-1 max-w-[240px] leading-relaxed">
          Follow this account to see their photos, videos, followers and following.
        </p>
      </div>
      <Button
        onClick={onFollowToggle}
        disabled={followLoading}
        variant={isRequested ? 'outline' : 'default'}
        size="sm"
        className="mt-1"
      >
        {followLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isRequested ? (
          <>
            <UserCheck className="h-4 w-4 mr-1.5" />
            Requested
          </>
        ) : (
          <>
            <UserPlus className="h-4 w-4 mr-1.5" />
            Follow Request
          </>
        )}
      </Button>
    </div>
  )
);
PrivateLockBanner.displayName = 'PrivateLockBanner';

// ─── Profile header ───────────────────────────────────────────────────────────
const ProfileHeader = React.memo<ProfileHeaderProps>(
  ({
    profile,
    isOwnProfile,
    onFollow,
    onUnfollow,
    onEdit,
    onInsights,
    onFollowersClick,
    onFollowingClick,
    onSendPriorityMessage,
    onSendGeneralMessage,
    onProfileUpdated,
    onStatusUpdated,
  }) => {
    const { updateProfile } = useSocialApi();
    const {
      uploadFile: uploadCoverFile,
      uploading: coverUploading,
      error: uploadError,
    } = useImageUpload();
    const { uploadFile: uploadAvatarFile } = useImageUpload();
    const { updateUser } = useAuth();
    const toast = useToast();

    // ── Follow state via shared hook ──────────────────────────────────────────
    const { toggleFollow, loadingIds, seedStates, getState } = useFollowToggle();

    // Force-sync whenever we navigate to a different profile
    useEffect(() => {
      seedStates([
        {
          id: profile?.user?.id,
          isFollowing: profile?.isFollowing ?? false,
          isRequested: (profile as any)?.isRequested ?? false,
        },
      ]);
    }, [profile?.user?.id, profile?.isFollowing, (profile as any)?.isRequested]);

    const { following: isFollowing, requested: isRequested } = getState(profile?.user?.id);
    const followLoading = loadingIds[profile?.user?.id] ?? false;

    const handleFollowToggle = useCallback(async () => {
      if (!profile?.user?.id) {
        console.error('User ID missing');
        return;
      }

      await toggleFollow(profile.user.id);
    }, [toggleFollow, profile?.user?.id]);

    // ── Follow requests modal ─────────────────────────────────────────────────
    const [openRequests, setOpenRequests] = useState(false);

    // ── Priority message dialog ───────────────────────────────────────────────
    const [priorityMessageOpen, setPriorityMessageOpen] = useState(false);

    // ── Cover ─────────────────────────────────────────────────────────────────
    const [coverImages, setCoverImages] = useState<string[]>(
      (profile as SocialProfile & { coverImages?: string[] }).coverImages ?? []
    );
    const [coverError, setCoverError] = useState<string | null>(null);
    const [coverUploadDialogOpen, setCoverUploadDialogOpen] = useState(false);
    const displayCoverError = coverError ?? uploadError;

    // ── Profile visibility ────────────────────────────────────────────────────
    const [isPublic, setIsPublic] = useState<boolean>(profile.isPublic ?? true);
    const [visibilityLoading, setVisibilityLoading] = useState(false);

    useEffect(() => {
      setIsPublic(profile.isPublic ?? true);
    }, [profile?.isPublic]);

    // ── Privacy helper ────────────────────────────────────────────────────────
    const canViewPrivateContent = isOwnProfile || isPublic || isFollowing;

    // ── Derived ───────────────────────────────────────────────────────────────
    const displayName = useMemo(
      () => `${profile?.user?.firstName || ''} ${profile?.user?.lastName || ''}`.trim(),
      [profile?.user?.firstName, profile?.user?.lastName]
    );

    const initials = useMemo(
      () =>
        `${profile?.user?.firstName?.[0] ?? ''}${profile?.user?.lastName?.[0] ?? ''}`.toUpperCase(),
      [profile?.user?.firstName, profile?.user?.lastName]
    );

    // ── What's on my mind ─────────────────────────────────────────────────────
    const [mindStatus, setMindStatus] = useState(profile.status ?? "Share what's on your mind…");
    const [tempMindStatus, setTempMindStatus] = useState(mindStatus);
    const [isEditingMind, setIsEditingMind] = useState(false);
    const [mindSaving, setMindSaving] = useState(false);

    // ── Avatar ────────────────────────────────────────────────────────────────
    const avatarInputRef = useRef<HTMLInputElement>(null);
    const [avatarUploading, setAvatarUploading] = useState(false);
    const [avatarError, setAvatarError] = useState<string | null>(null);
    const [cropDialogOpen, setCropDialogOpen] = useState(false);
    const [selectedImageSrc, setSelectedImageSrc] = useState<string>('');

    // ── Interests ─────────────────────────────────────────────────────────────
    const [showInterestsDialog, setShowInterestsDialog] = useState(false);
    const [userInterests, setUserInterests] = useState<UserInterest[]>([]);
    const [availableInterests, setAvailableInterests] = useState<
      { id: string; name: string; emoji: string }[]
    >([]);
    const [interestsLoading, setInterestsLoading] = useState(false);

    const { getInterestCategories, getUserInterests, updateUserInterests } = useSocialApi();

    useEffect(() => {
      const loadInterestsData = async () => {
        if (!isOwnProfile) return;
        try {
          setInterestsLoading(true);
          const [categories, userInterestsData] = await Promise.all([
            getInterestCategories(),
            getUserInterests(),
          ]);

          const transformedCategories = (categories as InterestCategory[]).map(cat => ({
            id: cat.id,
            name: cat.name,
            emoji: cat.icon || '📂',
          }));
          setAvailableInterests(transformedCategories);

          const transformedUserInterests = (userInterestsData as UserInterestData[]).map(
            interest => ({
              categoryId: interest.categoryId,
              intensity: interest.intensity,
              isVisible: interest.isVisible,
            })
          );
          setUserInterests(transformedUserInterests);
        } catch (error) {
          console.error('Failed to load interests:', error);
        } finally {
          setInterestsLoading(false);
        }
      };

      loadInterestsData();
    }, [isOwnProfile, getInterestCategories, getUserInterests]);

    const handleInterestsChange = async (newInterests: UserInterest[]) => {
      try {
        setInterestsLoading(true);
        await updateUserInterests(newInterests);
        setUserInterests(newInterests);
        toast.success('Interests updated successfully!');
      } catch (error) {
        console.error('Failed to update interests:', error);
        toast.error('Failed to update interests. Please try again.');
      } finally {
        setInterestsLoading(false);
      }
    };

    const userData = useMemo(
      () => ({
        name: displayName,
        avatar: profile?.user?.image ?? '',
        username: (profile as SocialProfile & { username?: string })?.username ?? '',
        isVerified: (profile as SocialProfile & { isVerified?: boolean })?.isVerified ?? false,
      }),
      [displayName, profile]
    );

    const addWallPost = useCallback(
      async (post: {
        userId: string;
        userName: string;
        userAvatar?: string;
        username?: string;
        isVerified?: boolean;
        content: string;
        timestamp: string;
        isStatusUpdate?: boolean;
      }) => {
        setMindSaving(true);
        try {
          const updated = await updateProfile({ status: post.content } as Parameters<
            typeof updateProfile
          >[0]);
          onProfileUpdated?.({ ...updated, user: { ...profile.user, ...updated.user } });
        } catch (err) {
          console.error('Failed to save status:', err);
          throw err;
        } finally {
          setMindSaving(false);
        }
      },
      [updateProfile, onProfileUpdated, profile.user]
    );

    // ── Cover save (called by CoverUploadDialog after crop/edit) ─────────────
    const handleCoverSave = useCallback(
      async (file: File) => {
        setCoverError(null);
        try {
          const url = await uploadCoverFile(file, 'profile');
          const updated = await updateProfile({ coverImages: [url] } as Parameters<
            typeof updateProfile
          >[0]);
          const newCovers = (updated as SocialProfile & { coverImages?: string[] }).coverImages ?? [
            url,
          ];
          setCoverImages(newCovers);
          onProfileUpdated?.(updated);
          toast.success('Cover photo updated!');
        } catch (err) {
          console.error('Cover change failed:', err);
          setCoverError('Failed to update cover image. Please try again.');
        }
      },
      [uploadCoverFile, updateProfile, onProfileUpdated, toast]
    );

    const handleAvatarChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImageSrc(reader.result as string);
        setCropDialogOpen(true);
      };
      reader.readAsDataURL(file);
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }, []);

    const handleCropComplete = useCallback(
      async (croppedImageUrl: string) => {
        setAvatarError(null);
        setAvatarUploading(true);
        try {
          const response = await fetch(croppedImageUrl);
          const blob = await response.blob();
          const file = new File([blob], `avatar-${Date.now()}.jpg`, { type: 'image/jpeg' });
          const url = await uploadAvatarFile(file, 'profile');
          await import('@/lib/api-client').then(m =>
            m.apiClient.put('/users/profile', { image: url })
          );
          onProfileUpdated?.({ ...profile, user: { ...profile.user, image: url } });
          updateUser({ image: url });
          toast.success('Profile picture updated successfully!');
        } catch (err) {
          const msg = 'Failed to update profile image. Please try again.';
          setAvatarError(msg);
          toast.error(msg);
        } finally {
          setAvatarUploading(false);
        }
      },
      [uploadAvatarFile, profile, onProfileUpdated, updateUser, toast]
    );

    const handleVisibilityToggle = useCallback(async () => {
      setVisibilityLoading(true);
      const next = !isPublic;
      setIsPublic(next);
      try {
        const updated = await updateProfile({ isPublic: next } as Parameters<
          typeof updateProfile
        >[0]);
        onProfileUpdated?.(updated);
        toast.success(`Profile is successfully ${next ? 'public' : 'private'}`);
      } catch (err) {
        setIsPublic(!next);
        toast.error('Failed to update visibility. Please try again.');
      } finally {
        setVisibilityLoading(false);
      }
    }, [isPublic, updateProfile, onProfileUpdated, toast]);

    const router = useRouter();

    return (
      <>
        <CoverSection
          coverImages={coverImages}
          isOwnProfile={isOwnProfile}
          onCoverButtonClick={() => setCoverUploadDialogOpen(true)}
          uploading={coverUploading}
        />

        {/* ── Cover upload dialog ── */}
        <CoverUploadDialog
          open={coverUploadDialogOpen}
          onOpenChange={setCoverUploadDialogOpen}
          currentCover={coverImages?.[0] ?? null}
          onCoverSave={handleCoverSave}
          uploading={coverUploading}
        />

        {displayCoverError && (
          <div className="flex items-center justify-between gap-2 px-4 py-2 mb-4 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20">
            <span>{displayCoverError}</span>
            <button onClick={() => setCoverError(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {avatarError && (
          <div className="flex items-center justify-between gap-2 px-4 py-2 mb-4 rounded-lg bg-destructive/10 text-destructive text-sm border border-destructive/20">
            <span>{avatarError}</span>
            <button onClick={() => setAvatarError(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
              {/* ── Avatar + stats column ─────────────────────────────── */}
              <div className="flex flex-col items-center max-w-[230px]">
                {isOwnProfile ? (
                  <div
                    className="relative group cursor-pointer"
                    onClick={() => !avatarUploading && avatarInputRef.current?.click()}
                  >
                    <div
                      className={`rounded-full ${profile.hasStory ? 'p-[3px] bg-gradient-to-tr from-orange-500 to-orange-400' : ''}`}
                    >
                      <Avatar
                        className={`h-24 w-24 ${profile.hasStory ? 'border-2 border-background' : 'border-2 border-primary'}`}
                      >
                        {profile?.user?.image && (
                          <AvatarImage src={profile.user.image} alt={displayName} />
                        )}
                        <AvatarFallback>
                          <span className="font-bold text-xl">{initials}</span>
                        </AvatarFallback>
                      </Avatar>
                    </div>
                    <div className="absolute top-1 right-1 bg-primary  text-primary dark:text-white rounded-full p-1 shadow-md transition-opacity group-hover:opacity-0">
                      <Pencil className="h-3.5 w-3.5" />
                    </div>
                    <div
                      className={`absolute inset-0 bg-black/40 rounded-full flex items-center justify-center transition-opacity ${avatarUploading ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
                    >
                      {avatarUploading ? (
                        <Loader2 className="h-6 w-6  text-primary dark:text-white animate-spin" />
                      ) : (
                        <Camera className="h-6 w-6 text-primary" />
                      )}
                    </div>
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarChange}
                      disabled={avatarUploading}
                    />
                  </div>
                ) : (
                  <div className="relative">
                    <div
                      className={`rounded-full ${profile.hasStory ? 'p-[3px] bg-gradient-to-tr from-orange-500 to-orange-400' : ''}`}
                    >
                      <Avatar
                        className={`h-24 w-24 ${profile.hasStory ? 'border-2 border-background' : 'border-2 border-primary'}`}
                      >
                        {profile?.user?.image && (
                          <AvatarImage src={profile.user.image} alt={displayName} />
                        )}
                        <AvatarFallback>
                          <span className="font-bold text-xl">{initials}</span>
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </div>
                )}

                <div className="flex flex-col items-center mt-3 gap-1">
                  {canViewPrivateContent ? (
                    <>
                      <FollowersDialog
                        username={profile?.user?.username}
                        defaultTab="following"
                        triggerButton={
                          <button className="text-center group">
                            <span className="font-bold">{profile.followingCount}</span>
                            <span className="text-sm text-muted-foreground ml-1 group-hover:text-muted-foreground/40">
                              Following
                            </span>
                          </button>
                        }
                      />
                      <FollowersDialog
                        username={profile?.user?.username}
                        defaultTab="followers"
                        triggerButton={
                          <button className="text-center group">
                            <span className="font-bold">{profile.followersCount}</span>
                            <span className="text-sm text-muted-foreground ml-1 group-hover:text-muted-foreground/40">
                              Followers
                            </span>
                          </button>
                        }
                      />
                    </>
                  ) : (
                    <>
                      <div
                        className="text-center cursor-not-allowed opacity-50 select-none"
                        title="Follow to see following"
                      >
                        <span className="font-bold">{profile.followingCount}</span>
                        <span className="text-sm text-muted-foreground ml-1">Following</span>
                      </div>
                      <div
                        className="text-center cursor-not-allowed opacity-50 select-none"
                        title="Follow to see followers"
                      >
                        <span className="font-bold">{profile.followersCount}</span>
                        <span className="text-sm text-muted-foreground ml-1">Followers</span>
                      </div>
                    </>
                  )}

                  {profile.location && (
                    <div className="flex items-center text-center text-sm text-muted-foreground mt-1">
                      {profile.location}
                    </div>
                  )}
                </div>
              </div>

              {/* ── Bio + actions column ──────────────────────────────── */}
              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center gap-2 mb-3 justify-center md:justify-start">
                  <h2 className="text-2xl font-bold">
                    {profile?.user?.firstName} {profile?.user?.lastName}
                  </h2>
                  {profile.isVerified && (
                    <div className="text-attend-purple" title="Verified Account">
                      <UserCheck className="h-5 w-5" />
                    </div>
                  )}
                  {!isPublic && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-xs border border-border">
                      <Lock className="h-3 w-3" />
                      Private
                    </span>
                  )}
                </div>

                {profile.bio && (
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold mb-1">About Me</h3>
                    <p className="text-sm">{profile.bio}</p>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4 justify-center md:justify-start">
                  {profile.website && (
                    <a
                      href={profile.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center  text-primary dark:text-white hover:underline"
                    >
                      <LinkIcon className="w-3.5 h-3.5 mr-1" />
                      {profile.website.replace(/^https?:\/\//, '')}
                    </a>
                  )}
                  <div className="flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1" />
                    Joined{' '}
                    {new Date(profile.createdAt).toLocaleDateString('en-US', {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </div>
                </div>

                {/* ── All private-gated content in ONE place ── */}
                {canViewPrivateContent ? (
                  <>
                    <div className="mb-4">
                      <h3 className="text-sm font-semibold mb-1">What&rsquo;s on my mind</h3>
                      {isOwnProfile && isEditingMind ? (
                        <div className="flex flex-col gap-2">
                          <Input
                            value={tempMindStatus}
                            onChange={e => setTempMindStatus(e.target.value)}
                            placeholder="What's on your mind?"
                            maxLength={150}
                            className="text-sm"
                            autoFocus
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              disabled={!tempMindStatus.trim() || mindSaving}
                              onClick={async () => {
                                setMindStatus(tempMindStatus);
                                setIsEditingMind(false);
                                try {
                                  await addWallPost({
                                    userId: profile?.user?.id || '',
                                    userName: userData.name,
                                    userAvatar: userData.avatar,
                                    username: userData.username,
                                    isVerified: userData.isVerified,
                                    content: tempMindStatus,
                                    timestamp: 'Just now',
                                    isStatusUpdate: true,
                                  });
                                  toast.success('Status updated successfully!');
                                  onStatusUpdated?.();
                                } catch (error) {
                                  toast.error('Failed to update status. Please try again.');
                                  setMindStatus(profile?.status ?? "Share what's on your mind…");
                                }
                              }}
                            >
                              {mindSaving ? (
                                <>
                                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                  Saving…
                                </>
                              ) : (
                                'Save'
                              )}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setIsEditingMind(false)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div
                          className={`p-3 rounded-md border border-dashed border-muted-foreground/30 bg-muted/20 ${isOwnProfile ? 'cursor-pointer hover:border-primary/50 hover:bg-muted/40 transition-colors' : ''}`}
                          onClick={() => {
                            if (isOwnProfile) {
                              setTempMindStatus(mindStatus);
                              setIsEditingMind(true);
                            }
                          }}
                        >
                          <p className="text-sm text-muted-foreground italic">{mindStatus}</p>
                        </div>
                      )}

                      {userInterests && userInterests.length > 0 && (
                        <div className="mt-4">
                          <h3 className="text-sm font-semibold text-muted-foreground mb-2">
                            Interests
                          </h3>
                          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                            {userInterests.slice(0, 10).map(userInterest => {
                              const interest = availableInterests.find(
                                i => i.id === userInterest.categoryId
                              );
                              return interest ? (
                                <Badge
                                  key={userInterest.categoryId}
                                  variant="secondary"
                                  className="text-xs"
                                >
                                  <span className="mr-1">{interest.emoji}</span>
                                  {interest.name}
                                </Badge>
                              ) : null;
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {isOwnProfile && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mb-3"
                          onClick={() => setOpenRequests(true)}
                        >
                          Follow Requests
                        </Button>
                        <FollowRequestsModal
                          open={openRequests}
                          onOpenChange={setOpenRequests}
                          onRequestActioned={() => onProfileUpdated?.(profile)}
                        />
                      </>
                    )}

                    {!isOwnProfile && (
                      <>
                        <div className="flex flex-nowrap justify-center md:justify-start gap-2 overflow-x-auto pb-1">
                          <Button
                            onClick={handleFollowToggle}
                            disabled={followLoading}
                            variant={isFollowing || isRequested ? 'outline' : 'default'}
                          >
                            {followLoading ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : isFollowing ? (
                              <>
                                <UserMinus className="h-4 w-4 mr-1.5" /> Unfollow
                              </>
                            ) : isRequested ? (
                              <>
                                <UserCheck className="h-4 w-4 mr-1.5" /> Requested
                              </>
                            ) : (
                              <>
                                <UserPlus className="h-4 w-4 mr-1.5" /> Follow
                              </>
                            )}
                          </Button>
                        </div>

                        {isFollowing && (
                          <div className="flex flex-nowrap justify-center md:justify-start gap-3 overflow-x-auto mt-3">
                            <Dialog
                              open={priorityMessageOpen}
                              onOpenChange={setPriorityMessageOpen}
                            >
                              <DialogTrigger asChild>
                                <Button variant="outline" className="flex items-center gap-2">
                                  <Send className="h-4 w-4" />
                                  Send Priority Message - $10
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                  <DialogTitle>Send Priority Message</DialogTitle>
                                  <DialogDescription>
                                    Send a priority message to increase your chances of getting a
                                    reply. Receiver has 48 hours to respond or your money back.
                                  </DialogDescription>
                                </DialogHeader>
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
                                            <span className="text-muted-foreground">
                                              Reply Rate:
                                            </span>
                                            <span className="ml-2 font-semibold text-foreground">
                                              92%
                                            </span>
                                          </div>
                                          <div className="h-4 w-px bg-border" />
                                          <div>
                                            <span className="text-muted-foreground">Fee:</span>
                                            <span className="ml-2 font-semibold text-foreground">
                                              $10
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                                <div className="space-y-4 py-4">
                                  <div className="space-y-2">
                                    <Label htmlFor="priority-subject">Subject</Label>
                                    <Input id="priority-subject" placeholder="Enter subject" />
                                  </div>
                                  <div className="space-y-2">
                                    <Label htmlFor="priority-message">Message</Label>
                                    <Textarea
                                      id="priority-message"
                                      placeholder="Enter your message"
                                      rows={5}
                                    />
                                  </div>
                                </div>
                                <div className="flex justify-end">
                                  <Button>Send Message $10</Button>
                                </div>
                              </DialogContent>
                            </Dialog>

                            <Suspense fallback={null}>
                              <SendMessageButton userId={profile?.user?.id || ''} />
                            </Suspense>

                            <Button
                              onClick={() => router.push('/book-1-on-1')}
                              variant="outline"
                              className="flex items-center gap-2"
                            >
                              <Video className="h-4 w-4" />
                              <span>Book 1:1</span>
                              <div className="flex items-center gap-1 ml-1">
                                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                                <span className="text-sm font-semibold">4.9</span>
                              </div>
                            </Button>
                          </div>
                        )}
                      </>
                    )}
                  </>
                ) : (
                  <PrivateLockBanner
                    isRequested={isRequested}
                    followLoading={followLoading}
                    onFollowToggle={handleFollowToggle}
                  />
                )}
              </div>

              {/* ── Own profile sidebar actions ───────────────────────── */}
              {isOwnProfile && (
                <div className="flex flex-col gap-2">
                  <Button
                    variant="outline"
                    className="gap-2 inline-flex items-center justify-start"
                    onClick={() =>
                      router.push(`/profile/${profile?.user?.username ?? profile?.user?.id}/edit`)
                    }
                  >
                    <Settings className="h-4 w-4" />
                    <span>Edit Profile</span>
                  </Button>

                  <Button
                    variant="outline"
                    className="gap-2 inline-flex items-center justify-start"
                    onClick={onInsights}
                  >
                    <BarChart3 className="h-4 w-4" />
                    <span>Insights</span>
                  </Button>

                  <Dialog open={showInterestsDialog} onOpenChange={setShowInterestsDialog}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="gap-2 inline-flex items-center justify-start"
                        disabled={interestsLoading}
                      >
                        <Filter className="h-4 w-4" />
                        <span>Set Interests</span>
                        {userInterests.length > 0 && (
                          <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                            {userInterests.length}
                          </Badge>
                        )}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md p-0">
                      {interestsLoading ? (
                        <div className="flex items-center justify-center p-8">
                          <Loader2 className="h-6 w-6 animate-spin" />
                          <span className="ml-2">Loading...</span>
                        </div>
                      ) : (
                        <InterestsSelector
                          selectedInterests={userInterests}
                          onInterestsChange={handleInterestsChange}
                          onClose={() => setShowInterestsDialog(false)}
                        />
                      )}
                    </DialogContent>
                  </Dialog>

                  <Button
                    variant="outline"
                    className="gap-2 inline-flex items-center justify-start"
                    onClick={() => router.push('/profile/orders')}
                  >
                    <ListOrdered className="h-4 w-4" />
                    <span>Orders</span>
                  </Button>

                  <Button
                    variant="outline"
                    className={`gap-2 inline-flex items-center justify-start transition-colors ${
                      !isPublic
                        ? 'border-amber-500 text-amber-600 hover:text-amber-700 hover:border-amber-600'
                        : 'text-green-600 border-green-500 hover:text-green-700 hover:border-green-600'
                    }`}
                    onClick={handleVisibilityToggle}
                    disabled={visibilityLoading}
                  >
                    {visibilityLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isPublic ? (
                      <Globe className="h-4 w-4 text-green-500" />
                    ) : (
                      <Lock className="h-4 w-4 text-amber-500" />
                    )}
                    <span>{isPublic ? 'Public Profile' : 'Private Profile'}</span>
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <ImageCropDialog
          open={cropDialogOpen}
          onOpenChange={setCropDialogOpen}
          imageSrc={selectedImageSrc}
          onCropComplete={handleCropComplete}
        />
      </>
    );
  }
);

ProfileHeader.displayName = 'ProfileHeader';
export default ProfileHeader;
