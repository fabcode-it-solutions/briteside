'use client';

import React from 'react';
import { EyeOff } from 'lucide-react';
import ProfilePostList from './ProfilePostList';
import { Post } from '@/types/social';

interface ProfileHiddenTabProps {
  posts: Post[];
  loading: boolean;
  onLike: (postId: string) => Promise<void>;
  onSave: (postId: string) => Promise<void>;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  onRepost: (postId: string) => Promise<void>;
  onUserClick: (userId: string) => void;
  onUnhidden: (postId: string) => void;
}

const ProfileHiddenTab = React.memo<ProfileHiddenTabProps>(
  ({ posts, loading, onLike, onSave, onComment, onShare, onRepost, onUserClick, onUnhidden }) => {
    return (
      <ProfilePostList
        posts={posts}
        loading={loading}
        emptyIcon={<EyeOff className="w-16 h-16 text-gray-400" />}
        emptyTitle="No hidden posts"
        emptyDescription="Posts you hide will appear here"
        onLike={onLike}
        onSave={onSave}
        onComment={onComment}
        onShare={onShare}
        onRepost={onRepost}
        onUserClick={onUserClick}
        onHidden={onUnhidden}
        isHiddenContext
      />
    );
  }
);

ProfileHiddenTab.displayName = 'ProfileHiddenTab';

export default ProfileHiddenTab;
