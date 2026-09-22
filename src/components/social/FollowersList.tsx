'use client';

import React, { useState, useEffect } from 'react';
import { User, Users, UserPlus, UserMinus } from 'lucide-react';
import { useSocial, UserSearchResult } from '@/hooks/useSocial';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

interface FollowersListProps {
  userId: string;
  type: 'followers' | 'following';
}

const FollowersList = ({ userId, type }: FollowersListProps) => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const { getFollowers, getFollowing, followUser, unfollowUser, loading } = useSocial();
  const [users, setUsers] = useState<UserSearchResult[]>([]);
  const [followingUsers, setFollowingUsers] = useState<Set<string>>(new Set());
  const [loadingUsers, setLoadingUsers] = useState(true);

  useEffect(() => {
    loadUsers();
  }, [userId, type]);

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const usersList =
        type === 'followers' ? await getFollowers(userId) : await getFollowing(userId);
      setUsers(usersList);
    } catch (err) {
      console.error(`Failed to load ${type}:`, err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleFollow = async (targetUserId: string, userName: string) => {
    try {
      await followUser(targetUserId);
      setFollowingUsers(prev => new Set([...prev, targetUserId]));
      success('Following', `You are now following ${userName}`);
    } catch (err) {
      error('Follow failed', 'Please try again later');
    }
  };

  const handleUnfollow = async (targetUserId: string, userName: string) => {
    try {
      await unfollowUser(targetUserId);
      setFollowingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(targetUserId);
        return newSet;
      });
      success('Unfollowed', `You unfollowed ${userName}`);
    } catch (err) {
      error('Unfollow failed', 'Please try again later');
    }
  };

  if (loadingUsers) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="flex items-center space-x-3 p-4 animate-pulse">
            <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/4"></div>
            </div>
            <div className="w-20 h-8 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="text-center py-12">
        <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No {type} yet</h3>
        <p className="text-gray-600">
          {type === 'followers'
            ? 'No one is following this user yet'
            : "This user isn't following anyone yet"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {users.map(targetUser => {
        const isCurrentUser = user?.id === targetUser.id;
        const isFollowing = followingUsers.has(targetUser.id);

        return (
          <div
            key={targetUser.id}
            className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-lg"
          >
            <div className="flex items-center space-x-3">
              <button
                onClick={() => (window.location.href = `/social/profile/${targetUser.id}`)}
                className="flex items-center space-x-3"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  {targetUser.image ? (
                    <img
                      src={targetUser.image}
                      alt={targetUser.firstName}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-6 h-6 text-blue-600" />
                  )}
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-900 hover:text-blue-600">
                    {targetUser.firstName} {targetUser.lastName}
                  </p>
                  <p className="text-sm text-gray-600">@{targetUser.username}</p>
                  {targetUser.bio && (
                    <p className="text-xs text-gray-500 mt-1 max-w-xs truncate">{targetUser.bio}</p>
                  )}
                </div>
              </button>
            </div>

            {!isCurrentUser && (
              <div className="flex items-center space-x-2">
                <div className="text-right text-xs text-gray-500">
                  <div>{targetUser.followersCount} followers</div>
                </div>
                {isFollowing ? (
                  <button
                    onClick={() =>
                      handleUnfollow(
                        targetUser.id,
                        `${targetUser.firstName} ${targetUser.lastName}`
                      )
                    }
                    disabled={loading}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center"
                  >
                    <UserMinus className="w-4 h-4 mr-1" />
                    Following
                  </button>
                ) : (
                  <button
                    onClick={() =>
                      handleFollow(targetUser.id, `${targetUser.firstName} ${targetUser.lastName}`)
                    }
                    disabled={loading}
                    className="px-4 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                  >
                    <UserPlus className="w-4 h-4 mr-1" />
                    Follow
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default FollowersList;
