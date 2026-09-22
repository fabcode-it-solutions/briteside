'use client';

import React, { useState, useCallback, useMemo, Suspense } from 'react';
import { Search, Users, UserPlus } from 'lucide-react';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useSearch } from '@/hooks/useSearch';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import LoadingSpinner from '@/components/social/LoadingSpinner';
import ExploreFeed from '@/components/social/ExploreFeed';
import type { SearchUser } from '@/types/social';

const UserCard = React.memo<{
  user: SearchUser;
  onUserClick: (userId: string) => void;
  onFollow: (userId: string) => void;
}>(({ user, onUserClick, onFollow }) => {
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFollow = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    try {
      await onFollow(user.id);
      setFollowing(true);
    } catch (error) {
      console.error('Failed to follow user:', error);
    } finally {
      setLoading(false);
    }
  }, [loading, onFollow, user.id]);

  const displayName = useMemo(
    () => `${user.firstName} ${user.lastName}`,
    [user.firstName, user.lastName]
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-input p-6">
      <div className="flex items-center space-x-4">
        <button onClick={() => onUserClick(user.id)} className="flex-shrink-0">
          <div className="relative w-16 h-16">
            {user.image ? (
              <Image
                src={user.image}
                alt={displayName}
                fill
                className="rounded-full object-cover"
                sizes="64px"
              />
            ) : (
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className=" text-primary dark:text-white font-semibold text-lg">
                  {user.firstName[0]}
                  {user.lastName[0]}
                </span>
              </div>
            )}
          </div>
        </button>

        <div className="flex-1 min-w-0">
          <button onClick={() => onUserClick(user.id)} className="text-left">
            <h3 className="font-semibold text-gray-900 truncate">{displayName}</h3>
            <p className="text-gray-600 text-sm">@{user.username}</p>
            {user.bio && <p className="text-gray-600 text-sm mt-1 line-clamp-2">{user.bio}</p>}
          </button>

          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
            <span>{user.followersCount} followers</span>
            <span>{user.postsCount} posts</span>
          </div>
        </div>

        <button
          onClick={handleFollow}
          disabled={loading || following}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            following
              ? 'bg-gray-100 text-gray-600 cursor-default'
              : 'bg-blue-600  text-primary dark:text-white hover:bg-blue-700'
          } ${loading ? 'opacity-50' : ''}`}
        >
          {loading ? (
            <LoadingSpinner size="sm" />
          ) : following ? (
            'Following'
          ) : (
            <>
              <UserPlus className="w-4 h-4 mr-2 inline" />
              Follow
            </>
          )}
        </button>
      </div>
    </div>
  );
});

UserCard.displayName = 'UserCard';

const DiscoverPage = React.memo(() => {
  const router = useRouter();
  const { followUser } = useSocialApi();

  const [activeTab, setActiveTab] = useState<'posts' | 'people'>('posts');

  const {
    query: searchQuery,
    setQuery: setSearchQuery,
    results: searchResults,
    loading: searching,
    hasSearched,
  } = useSearch({ minLength: 2, debounceDelay: 300 });

  const handleUserClick = useCallback(
    (userId: string) => {
      router.push(`/social/profile/${userId}`);
    },
    [router]
  );

  const handleFollow = useCallback(
    async (userId: string) => {
      await followUser(userId);
    },
    [followUser]
  );

  const tabs = useMemo(
    () => [
      { id: 'posts' as const, label: 'Posts', icon: Users },
      { id: 'people' as const, label: 'People', icon: Search },
    ],
    []
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border border-input mb-6">
          <div className="p-6 border-b border-input">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Discover</h1>

            {/* Tabs */}
            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search Bar for People Tab */}
          {activeTab === 'people' && (
            <div className="p-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search people..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {searching && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <LoadingSpinner size="sm" />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        {activeTab === 'posts' ? (
          <Suspense fallback={<LoadingSpinner size="lg" className="py-12" />}>
            <ExploreFeed />
          </Suspense>
        ) : (
          <div className="space-y-4">
            {searching ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : searchResults.length > 0 ? (
              searchResults.map(user => (
                <UserCard
                  key={user.id}
                  user={user}
                  onUserClick={handleUserClick}
                  onFollow={handleFollow}
                />
              ))
            ) : hasSearched ? (
              <div className="bg-white rounded-xl shadow-sm border border-input p-12 text-center">
                <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No users found</h3>
                <p className="text-gray-600">Try searching with different keywords</p>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-input p-12 text-center">
                <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Discover People</h3>
                <p className="text-gray-600">Search for people to connect with</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

DiscoverPage.displayName = 'DiscoverPage';

export default DiscoverPage;
