'use client';

import React from 'react';
import { Bookmark } from 'lucide-react';
import ProfilePostList from './ProfilePostList';
import { Post } from '@/types/social';

interface ProfileSavedTabProps {
  posts: Post[];
  loading: boolean;
  onLike: (postId: string) => Promise<void>;
  onSave: (postId: string) => Promise<void>;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  onRepost: (postId: string) => Promise<void>;
  onUserClick: (userId: string) => void;
}

const ProfileSavedTab = React.memo<ProfileSavedTabProps>(
  ({ posts, loading, onLike, onSave, onComment, onShare, onRepost, onUserClick }) => {
    return (
      <ProfilePostList
        posts={posts}
        loading={loading}
        emptyIcon={<Bookmark className="w-16 h-16 text-gray-400" />}
        emptyTitle="No saved posts"
        emptyDescription="Posts you save will appear here"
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

ProfileSavedTab.displayName = 'ProfileSavedTab';

export default ProfileSavedTab;
