'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Users } from 'lucide-react';
import Image from 'next/image';
import { useSocialApi } from '@/hooks/useSocialApi';
import LoadingSpinner from '@/components/social/LoadingSpinner';
import EmptyState from '@/components/social/EmptyState';

interface Following {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  image?: string;
  bio?: string;
  followedAt: string;
}

export default function FollowingPage() {
  const params = useParams();
  const router = useRouter();
  const { getFollowing } = useSocialApi();
  const username = params.username as string;

  const [following, setFollowing] = useState<Following[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFollowing = useCallback(async () => {
    try {
      setLoading(true);
      const { following: data } = await getFollowing(username);
      setFollowing(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load following');
    } finally {
      setLoading(false);
    }
  }, [getFollowing, username]);

  useEffect(() => {
    loadFollowing();
  }, [loadFollowing]);

  const handleUserClick = useCallback(
    (userId: string) => {
      router.push(`/profile/${userId}`);
    },
    [router]
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <LoadingSpinner size="lg" className="py-12" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto p-4">
        <div className="bg-white rounded-xl shadow-sm border border-input">
          <div className="p-6 border-b border-input">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-semibold">Following</h1>
            </div>
          </div>

          <div className="p-6">
            {error ? (
              <div className="text-center py-8">
                <p className="text-red-600 mb-4">{error}</p>
                <button
                  onClick={loadFollowing}
                  className="px-4 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            ) : following.length === 0 ? (
              <EmptyState
                icon={<Users className="w-16 h-16 text-gray-400" />}
                title="Not following anyone"
                description="When this user follows people, they'll appear here"
              />
            ) : (
              <div className="space-y-4">
                {following.map(user => (
                  <div
                    key={user.id}
                    onClick={() => handleUserClick(user.id)}
                    className="flex items-center space-x-4 p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                  >
                    <div className="relative w-12 h-12 flex-shrink-0">
                      {user.image ? (
                        <Image
                          src={user.image}
                          alt={user.firstName}
                          fill
                          className="rounded-full object-cover"
                          sizes="48px"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <span className=" text-primary dark:text-white font-semibold">
                            {user.firstName[0]}
                            {user.lastName[0]}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold text-gray-900 truncate">
                          {user.firstName} {user.lastName}
                        </h3>
                        <span className="text-gray-500">@{user.username}</span>
                      </div>
                      {user.bio && (
                        <p className="text-sm text-gray-600 truncate mt-1">{user.bio}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
