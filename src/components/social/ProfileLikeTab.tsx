'use client';

import React from 'react';
import { Heart } from 'lucide-react';
import ProfilePostList from './ProfilePostList';
import type { Post } from '@/types/social';

interface ProfileLikedTabProps {
  posts: Post[];
  loading: boolean;
  onLike: (postId: string) => Promise<void>;
  onSave: (postId: string) => Promise<void>;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  onRepost: (postId: string) => Promise<void>;
  onUserClick: (userId: string) => void;
}

const ProfileLikedTab = React.memo<ProfileLikedTabProps>(
  ({ posts, loading, onLike, onSave, onComment, onShare, onRepost, onUserClick }) => {
    return (
      <ProfilePostList
        posts={posts}
        loading={loading}
        emptyIcon={<Heart className="w-16 h-16 text-gray-400" />}
        emptyTitle="No liked posts"
        emptyDescription="Posts you like will appear here"
        onLike={onLike}
        onSave={onSave}
        onComment={onComment}
        onShare={onShare}
        onRepost={onRepost}
        onUserClick={onUserClick}
      />
    );
  }
);

ProfileLikedTab.displayName = 'ProfileLikedTab';

export default ProfileLikedTab;
