'use client';

import React, { useState, useEffect } from 'react';
import { X, Send, Users, User } from 'lucide-react';
import { useSocial, UserSearchResult } from '@/hooks/useSocial';
import { useToast } from '@/contexts/ToastContext';
import { useUserStore } from '@/stores/userStore';
import UserSearch from './UserSearch';

interface EventInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventId: string;
  eventTitle: string;
}

const EventInviteModal = ({ isOpen, onClose, eventId, eventTitle }: EventInviteModalProps) => {
  const { success, error } = useToast();
  const { user } = useUserStore();
  const { getFollowing, inviteToEvent, loading } = useSocial();
  const [selectedUsers, setSelectedUsers] = useState<UserSearchResult[]>([]);
  const [following, setFollowing] = useState<UserSearchResult[]>([]);
  const [activeTab, setActiveTab] = useState<'following' | 'search'>('following');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadFollowing();
    }
  }, [isOpen]);

  const loadFollowing = async () => {
    if (!user?.id) return;

    try {
      const followingList = await getFollowing(user.id);
      setFollowing(followingList);
    } catch (err) {
      console.error('Failed to load following:', err);
    }
  };

  const handleUserSelect = (user: UserSearchResult) => {
    if (!selectedUsers.find(u => u.id === user.id)) {
      setSelectedUsers([...selectedUsers, user]);
    }
  };

  const handleUserRemove = (userId: string) => {
    setSelectedUsers(selectedUsers.filter(u => u.id !== userId));
  };

  const handleSendInvites = async () => {
    if (selectedUsers.length === 0) {
      error('No users selected', 'Please select at least one user to invite');
      return;
    }

    try {
      const userIds = selectedUsers.map(u => u.id);
      await inviteToEvent(eventId, userIds);
      success(
        'Invitations sent!',
        `${selectedUsers.length} invitation${selectedUsers.length > 1 ? 's' : ''} sent successfully`
      );
      setSelectedUsers([]);
      onClose();
    } catch (err) {
      console.error(err);
      error('Failed to send invitations', 'Please try again later');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-input">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Invite People</h2>
            <p className="text-sm text-gray-600 mt-1">{eventTitle}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Users */}
        {selectedUsers.length > 0 && (
          <div className="p-4 bg-blue-50 border-b border-input">
            <div className="flex items-center mb-2">
              <Users className="w-4 h-4 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-900">
                {selectedUsers.length} user{selectedUsers.length > 1 ? 's' : ''} selected
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedUsers.map(user => (
                <div
                  key={user.id}
                  className="flex items-center bg-white rounded-full px-3 py-1 text-sm border border-blue-200"
                >
                  <span className="mr-2">
                    {user.firstName} {user.lastName}
                  </span>
                  <button
                    onClick={() => handleUserRemove(user.id)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-input">
          <nav className="flex px-6">
            <button
              onClick={() => setActiveTab('following')}
              className={`py-3 px-1 mr-8 border-b-2 font-medium text-sm ${
                activeTab === 'following'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Following ({following.length})
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'search'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Search Users
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 max-h-96 overflow-y-auto">
          {activeTab === 'following' ? (
            <div>
              {following.length > 0 ? (
                <div className="space-y-2">
                  {following.map(user => (
                    <button
                      key={user.id}
                      onClick={() => handleUserSelect(user)}
                      disabled={selectedUsers.find(u => u.id === user.id) !== undefined}
                      className={`w-full p-3 text-left rounded-lg border transition-colors ${
                        selectedUsers.find(u => u.id === user.id)
                          ? 'bg-blue-50 border-blue-200 cursor-not-allowed'
                          : 'hover:bg-gray-50 border-input'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          {user.image ? (
                            <img
                              src={user.image}
                              alt={user.firstName}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <User className="w-5 h-5 text-blue-600" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <p className="font-medium text-gray-900">
                              {user.firstName} {user.lastName}
                            </p>
                            {selectedUsers.find(u => u.id === user.id) && (
                              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                                Selected
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">@{user.username}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No following yet</h3>
                  <p className="text-gray-600">Follow people to invite them to your events</p>
                </div>
              )}
            </div>
          ) : (
            <UserSearch
              onUserSelect={handleUserSelect}
              selectedUsers={selectedUsers.map(u => u.id)}
              multiSelect={true}
              placeholder="Search for users to invite..."
            />
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-input p-6">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">
              {selectedUsers.length} user{selectedUsers.length !== 1 ? 's' : ''} selected
            </p>
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg
             hover:bg-gray-50 transition-colors
             disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>

              <button
                onClick={handleSendInvites}
                disabled={selectedUsers.length === 0 || isSubmitting}
                className="px-6 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700
             disabled:opacity-50 disabled:cursor-not-allowed
             transition-colors flex items-center"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      />
                    </svg>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Invites
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventInviteModal;
