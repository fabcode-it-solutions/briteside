'use client';

import React, { useState, useEffect } from 'react';
import { User, MapPin, Globe, Users, Calendar, Settings, UserPlus, UserMinus } from 'lucide-react';
import { useSocial, SocialProfile as SocialProfileType } from '@/hooks/useSocial';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import FollowersList from './FollowersList';
import Image from 'next/image';

interface SocialProfileProps {
  userId: string;
}

type activeTabType = 'events' | 'followers' | 'following';

const SocialProfile = ({ userId }: SocialProfileProps) => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const { getSocialProfile, followUser, unfollowUser, loading } = useSocial();
  const [profile, setProfile] = useState<SocialProfileType | null>(null);
  const [activeTab, setActiveTab] = useState<activeTabType>('events');

  const isOwnProfile = user?.id === userId;

  useEffect(() => {
    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    try {
      const profileData = await getSocialProfile(userId);
      setProfile(profileData);
    } catch (err) {
      error('Failed to load profile', 'Please try again later');
    }
  };

  const handleFollow = async () => {
    if (!profile) return;

    try {
      if (profile.isFollowing) {
        await unfollowUser(userId);
        success('Unfollowed', `You unfollowed ${profile.user.firstName}`);
      } else {
        await followUser(userId);
        success('Following', `You are now following ${profile.user.firstName}`);
      }
      await loadProfile(); // Refresh profile to update counts
    } catch (err) {
      error('Action failed', 'Please try again later');
    }
  };

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded-lg mb-4"></div>
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Profile Header */}
      <div className="bg-white rounded-xl shadow-sm border border-input p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
              {profile.user.image ? (
                <Image
                  width={150}
                  height={150}
                  src={profile.user.image}
                  alt={profile.user.firstName}
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <User className="w-10 h-10 text-blue-600" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {profile.user.firstName} {profile.user.lastName}
              </h1>
              <p className="text-gray-600">@{profile.user.username}</p>
              {profile.bio && <p className="text-gray-700 mt-2 max-w-md">{profile.bio}</p>}
              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                {profile.location && (
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {profile.location}
                  </div>
                )}
                {profile.website && (
                  <div className="flex items-center">
                    <Globe className="w-4 h-4 mr-1" />
                    <a
                      href={profile.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700"
                    >
                      Website
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {isOwnProfile ? (
              <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <Settings className="w-4 h-4 mr-2" />
                Edit Profile
              </button>
            ) : (
              <button
                onClick={handleFollow}
                disabled={loading}
                className={`px-6 py-2 rounded-lg font-medium transition-colors flex items-center ${
                  profile.isFollowing
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    : 'bg-blue-600  text-primary dark:text-white hover:bg-blue-700'
                }`}
              >
                {profile.isFollowing ? (
                  <>
                    <UserMinus className="w-4 h-4 mr-2" />
                    Following
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Follow
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center space-x-8 mt-6 pt-6 border-t border-input">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{profile.eventsCount}</div>
            <div className="text-sm text-gray-600">Events</div>
          </div>
          <button
            onClick={() => setActiveTab('followers')}
            className="text-center hover:bg-gray-50 px-3 py-1 rounded"
          >
            <div className="text-2xl font-bold text-gray-900">{profile.followersCount}</div>
            <div className="text-sm text-gray-600">Followers</div>
          </button>
          <button
            onClick={() => setActiveTab('following')}
            className="text-center hover:bg-gray-50 px-3 py-1 rounded"
          >
            <div className="text-2xl font-bold text-gray-900">{profile.followingCount}</div>
            <div className="text-sm text-gray-600">Following</div>
          </button>
        </div>

        {/* Organizer Info */}
        {profile.organizer && (
          <div className="mt-6 pt-6 border-t border-input">
            <div className="flex items-center">
              <Calendar className="w-5 h-5 text-blue-600 mr-2" />
              <span className="font-medium text-gray-900">Event Organizer</span>
              <span className="ml-2 text-gray-600">• {profile.organizer.businessName}</span>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-input">
        <div className="border-b border-input">
          <nav className="flex space-x-8 px-6">
            {['events', 'followers', 'following'].map(tab => (
              <button
                key={tab}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                onClick={() => setActiveTab(tab as activeTabType)}
                className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'events' && (
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No events yet</h3>
              <p className="text-gray-600">
                {isOwnProfile ? 'Create your first event to get started' : 'No events to show'}
              </p>
              {isOwnProfile && (
                <button
                  onClick={() => (window.location.href = '/events/create')}
                  className="mt-4 px-6 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Create Event
                </button>
              )}
            </div>
          )}

          {activeTab === 'followers' && <FollowersList userId={userId} type="followers" />}

          {activeTab === 'following' && <FollowersList userId={userId} type="following" />}
        </div>
      </div>
    </div>
  );
};

export default SocialProfile;
