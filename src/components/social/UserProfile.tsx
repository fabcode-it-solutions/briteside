/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useSocialFeed } from '@/hooks/useSocialFeed';
import { useProfileStore } from '@/stores/profileStore';
import { useProfileActivities } from '@/hooks/useProfileActivities';

import ProfileTabs from './ProfileTabs';
import ProfileContentTab from './ProfileContentTab';
import ShareModal from './ShareModal';
import ProfileHeader from './UserProfileHeader';
import ProfilePostsTab from './ProfilePostTab';
import ProfileWallTab from './ProfileWallTab';
import ProfileActivitiesTab from './ProfileActivitiesTab';
import { Post, SocialProfile } from '@/types/social';
import { ArrowLeft, UserX, Search, Home } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import { Button } from '../ui/Button';

interface UserProfileProps {
  userId: string; // the logged-in user's ID (used for feed filtering)
  username: string; // the profile being viewed
  isOwnProfile?: boolean;
}

// ─── Skeleton primitives ──────────────────────────────────────────────────────

const Bone = ({ className = '' }: { className?: string }) => (
  <div
    aria-hidden="true"
    className={`relative overflow-hidden rounded-md bg-white/[0.06] ${className}`}
  >
    <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
  </div>
);

const ProfileSkeleton = () => (
  <>
    <style>{`@keyframes shimmer { 100% { transform: translateX(100%); } }`}</style>
    <Bone className="w-full h-64 md:h-80 rounded-xl mb-6" />
    <div className="rounded-xl border border-white/10 bg-[#111] p-6 mb-6">
      <div className="flex gap-6 items-start">
        <div className="flex flex-col items-center gap-3 shrink-0">
          <Bone className="h-22 w-22 rounded-full" />
          <div className="flex items-center gap-1.5">
            <Bone className="h-4 w-4 rounded" />
            <Bone className="h-3.5 w-20" />
          </div>
          <div className="flex items-center gap-1.5">
            <Bone className="h-4 w-4 rounded" />
            <Bone className="h-3.5 w-16" />
          </div>
        </div>
        <div className="flex-1 space-y-4 min-w-0">
          <Bone className="h-4 w-20" />
          <div className="space-y-2">
            <Bone className="h-3.5 w-full" />
            <Bone className="h-3.5 w-4/5" />
          </div>
          <div className="flex items-center gap-2">
            <Bone className="h-3.5 w-3.5 rounded-sm" />
            <Bone className="h-3.5 w-36" />
          </div>
          <Bone className="h-4 w-36 mt-1" />
          <Bone className="h-11 w-full rounded-md" />
        </div>
        <div className="flex flex-col gap-2 shrink-0">
          <Bone className="h-9 w-36 rounded-md" />
          <Bone className="h-9 w-36 rounded-md" />
          <Bone className="h-9 w-36 rounded-md" />
          <Bone className="h-9 w-36 rounded-md" />
        </div>
      </div>
    </div>
    <Bone className="h-12 w-full rounded-xl mb-6" />
    <div className="grid grid-cols-3 gap-3">
      <Bone className="aspect-square rounded-xl" />
      <Bone className="aspect-square rounded-xl" />
      <Bone className="aspect-square rounded-xl" />
      <Bone className="aspect-4/3 rounded-xl" />
      <Bone className="aspect-4/3 rounded-xl" />
      <Bone className="aspect-4/3 rounded-xl" />
    </div>
  </>
);

const UserProfile = React.memo<UserProfileProps>(({ userId, username, isOwnProfile = false }) => {
  const router = useRouter();
  const { getProfile, followUser, unfollowUser, repostPost } = useSocialApi();

  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [selectedPostCaption, setSelectedPostCaption] = useState<string | undefined>();
  const toast = useToast();
  const {
    profile,
    loading,
    error,
    activeTab,
    setProfile,
    setLoading,
    setError,
    setActiveTab,
    updateFollowStatus,
    reset,
  } = useProfileStore();

  const {
    posts,
    loading: postsLoading,
    hasMore,
    loadMore,
    toggleLike,
    toggleSave,
    removePost,
    refresh,
  } = useSocialFeed({ feedType: 'user', userId: profile?.user?.id || '' });

  const {
    likedPosts,
    likedLoading,
    savedPosts,
    savedLoading,
    hiddenPosts,
    hiddenLoading,
    commentedPosts,
    commentedLoading,
    sharedPosts,
    sharedLoading,
    repostedPosts,
    repostedLoading,
    tickets,
    ticketsLoading,
    refetchAll,
  } = useProfileActivities();

  // ── Data loading ──────────────────────────────────────────────────────────

  const loadProfile = useCallback(async () => {
    try {
      setLoading(true);
      const profileData = await getProfile(username);
      setProfile(profileData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [getProfile, username, setLoading, setProfile, setError]);

  React.useEffect(() => {
    reset();
    loadProfile();
  }, [username, reset, loadProfile]);

  React.useEffect(() => {
    if (activeTab === 'activities' && isOwnProfile) refetchAll();
  }, [activeTab, isOwnProfile, refetchAll]);

  const handleFollow = useCallback(async () => {
    if (!profile) return;
    const profileUserId = profile.user.id;
    try {
      await followUser(profileUserId);
      updateFollowStatus(true);
    } catch (err) {
      console.error('Follow failed:', err);
      throw err;
    }
  }, [followUser, profile, updateFollowStatus]);
  const handleUnfollow = useCallback(async () => {
    if (!profile) return;
    const profileUserId = profile.user.id;
    try {
      await unfollowUser(profileUserId);
      updateFollowStatus(false);
    } catch (err) {
      console.error('Unfollow failed:', err);
      throw err; // re-throw so ProfileHeader reverts optimistic state
    }
  }, [unfollowUser, profile, updateFollowStatus]);

  // ── Profile updated callback ──────────────────────────────────────────────

  const handleProfileUpdated = useCallback(
    (updated: SocialProfile) => {
      setProfile(updated);
    },
    [setProfile]
  );

  // ── Status updated callback ────────────────────────────────────────────────
  const handleStatusUpdated = useCallback(() => {
    // Refresh posts when status is updated to show the new status post
    refresh();
  }, [refresh]);

  // ── Navigation handlers ───────────────────────────────────────────────────

  const handleEdit = useCallback(() => router.push('/profile/edit'), [router]);
  const handleInsights = useCallback(
    () => router.push(`/profile/${username}/insights`),
    [router, username]
  );
  const handleBook1on1 = useCallback(() => router.push('/book-1-on-1'), [router]);
  const handleSendPriorityMessage = useCallback(async (subject: string, message: string) => {
    console.log('Priority message', { subject, message });
  }, []);
  const handleSendGeneralMessage = useCallback(async (subject: string, message: string) => {
    console.log('General message', { subject, message });
  }, []);
  const handleFollowersClick = useCallback(
    () => router.push(`/profile/${username}/followers`),
    [router, username]
  );
  const handleFollowingClick = useCallback(
    () => router.push(`/profile/${username}/following`),
    [router, username]
  );

  // ── Post handlers ─────────────────────────────────────────────────────────

  const handleUserClick = useCallback((id: string) => router.push(`/profile/${id}`), [router]);
  const handleComment = useCallback(
    (postId: string) => router.push(`/feed/post/${postId}`),
    [router]
  );
  const handleShare = useCallback(
    (postId: string) => {
      const post = posts.find((p: Post) => p.id === postId);
      setSelectedPostId(postId);
      setSelectedPostCaption(post?.caption);
      setShareModalOpen(true);
    },
    [posts]
  );
  const handleLike = useCallback(
    async (postId: string) => {
      try {
        await toggleLike(postId);
      } catch (e) {
        console.error(e);
      }
    },
    [toggleLike]
  );
  const handleSave = useCallback(
    async (postId: string) => {
      try {
        await toggleSave(postId);
      } catch (e) {
        console.error(e);
      }
    },
    [toggleSave]
  );
  const handleRepost = useCallback(
    async (postId: string) => {
      try {
        await repostPost(postId);
      } catch (e) {
        console.error(e);
      }
    },
    [repostPost]
  );
  const handlePostHidden = useCallback((postId: string) => removePost(postId), [removePost]);
  const handlePostDeleted = useCallback(
    (postId: string) => {
      removePost(postId);
      // Also update the profile posts count
      if (profile) {
        setProfile({
          ...profile,
          postsCount: Math.max(0, profile.postsCount - 1),
        });
      }
    },
    [removePost, profile, setProfile]
  );
  const handlePostUnhiddenFromHiddenTab = useCallback((_: string) => refetchAll(), [refetchAll]);

  const postActions = {
    onLike: handleLike,
    onSave: handleSave,
    onComment: handleComment,
    onShare: handleShare,
    onRepost: handleRepost,
    onUserClick: handleUserClick,
    onDeletePost: handlePostDeleted,
  };

  // ── Render states ─────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <ProfileSkeleton />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-4xl mx-auto p-4">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-primary/60 hover: text-primary dark:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-[14px]">Back</span>
        </button>

        <div className="rounded-xl border border-white/10 bg-[#111] p-12 text-center">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center">
                <UserX className="w-12 h-12 text-red-400" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                <span className="text-red-400 text-xl">!</span>
              </div>
            </div>
          </div>

          <h2 className="text-2xl font-semibold  text-primary dark:text-white mb-2">
            Oops! We couldn&apos;t find that User
          </h2>
          <p className="text-primary/60 mb-8 mx-auto">
            {error?.includes('not found') || error?.includes('User not found')
              ? `The user @${username} doesn't exist or may have been removed.`
              : error || 'This profile is not available at the moment.'}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={() => router.push('/feed')}
              // className="flex items-center justify-center gap-2 px-6 py-2.5  text-primary dark:text-white bg-white/10 hover:bg-white/15 rounded-lg transition-colors"
            >
              <Home className="w-4 h-4" />
              Go to Feed
            </Button>
            {/* <button
              onClick={() => router.push('/social/explore')}
              className="flex items-center  justify-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700  text-primary dark:text-white rounded-lg transition-colors"
            >
              <Search className="w-4 h-4" />
              Explore Users
            </button> */}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-primary/60 hover: text-primary dark:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="text-[14px]">Back</span>
      </button>

      <ProfileHeader
        profile={profile}
        isOwnProfile={isOwnProfile}
        onFollow={handleFollow}
        onUnfollow={handleUnfollow}
        onEdit={handleEdit}
        onInsights={handleInsights}
        onBook1on1={handleBook1on1}
        onFollowersClick={handleFollowersClick}
        onFollowingClick={handleFollowingClick}
        onSendPriorityMessage={handleSendPriorityMessage}
        onSendGeneralMessage={handleSendGeneralMessage}
        onProfileUpdated={handleProfileUpdated}
        onStatusUpdated={handleStatusUpdated}
      />

      <ProfileTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        postsCount={profile.postsCount}
        isOwnProfile={isOwnProfile}
      />

      {activeTab === 'posts' && (
        <ProfilePostsTab
          posts={posts}
          loading={postsLoading}
          hasMore={hasMore}
          loadMore={loadMore}
          isOwnProfile={isOwnProfile}
          onHidden={handlePostHidden}
          {...postActions}
        />
      )}

      {activeTab === 'wall' && (
        <ProfileWallTab
          username={username}
          isOwnProfile={isOwnProfile}
          profileUser={profile.user ?? profile}
          onPostDeleted={handlePostDeleted}
        />
      )}

      {isOwnProfile && activeTab === 'activities' && (
        <ProfileActivitiesTab
          likedPosts={likedPosts}
          likedLoading={likedLoading}
          savedPosts={savedPosts}
          savedLoading={savedLoading}
          hiddenPosts={hiddenPosts}
          hiddenLoading={hiddenLoading}
          commentedPosts={commentedPosts}
          commentedLoading={commentedLoading}
          sharedPosts={sharedPosts}
          sharedLoading={sharedLoading}
          repostedPosts={repostedPosts}
          repostedLoading={repostedLoading}
          onUnhidden={handlePostUnhiddenFromHiddenTab}
          {...postActions}
          purchasedTickets={tickets}
          ticketsLoading={ticketsLoading}
        />
      )}

      {selectedPostId && (
        <ShareModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          postId={selectedPostId}
          postCaption={selectedPostCaption}
        />
      )}
    </div>
  );
});

UserProfile.displayName = 'UserProfile';
export default UserProfile;
