'use client';

import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Users, Search, X, Check, AlertCircle, CheckCircle } from 'lucide-react';

import { useSocial, UserSearchResult } from '@/hooks/useSocial';
import { useAuth } from '@/contexts/AuthContext';
import { useDebounce } from '@/hooks/useDebounce';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ScrollArea } from '@/components/ui/SocialArea';
import { Button } from '@/components/ui/Button';
import Image from 'next/image';

interface InviteFollowersProps {
  onInvitesChange: (userIds: string[]) => void;
  selectedUserIds?: string[];
}

const InviteFollowers = React.memo<InviteFollowersProps>(
  ({ onInvitesChange, selectedUserIds = [] }) => {
    const { user } = useAuth();
    const { getFollowers, searchUsers } = useSocial();
    const [followers, setFollowers] = useState<UserSearchResult[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
    const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set(selectedUserIds));
    const [selectedUsersData, setSelectedUsersData] = useState<Map<string, UserSearchResult>>(
      new Map()
    );
    const [loading, setLoading] = useState(true);
    const [searching, setSearching] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const debouncedSearchQuery = useDebounce(searchQuery, 300);

    useEffect(() => {
      const loadFollowers = async () => {
        if (!user?.username) return;

        setLoading(true);
        setError(null);
        try {
          const followingList = await getFollowers(user.username);
          setFollowers(followingList);
        } catch (error) {
          console.error('Failed to load followers:', error);
          setError('Failed to load followers. Please try again.');
        } finally {
          setLoading(false);
        }
      };

      loadFollowers();
    }, [user?.username, getFollowers]);

    useEffect(() => {
      const performSearch = async () => {
        if (
          !debouncedSearchQuery ||
          debouncedSearchQuery.trim().length < 2 ||
          debouncedSearchQuery.trim() === ''
        ) {
          setSearchResults([]);
          setSearching(false);
          setError(null);
          return;
        }

        setSearching(true);
        setError(null);
        try {
          const results = await searchUsers(debouncedSearchQuery.trim());
          const filteredResults = results.filter(result => result.id !== user?.id);
          setSearchResults(filteredResults);
        } catch (error) {
          console.error('Search failed:', error);
          setError('Search failed. Please check your connection and try again.');
          setSearchResults([]);
        } finally {
          setSearching(false);
        }
      };

      if (debouncedSearchQuery && debouncedSearchQuery.trim().length >= 2) {
        performSearch();
      } else {
        setSearchResults([]);
        setSearching(false);
        setError(null);
      }
    }, [debouncedSearchQuery, searchUsers, user?.id]);

    // Set searching state immediately when user types
    useEffect(() => {
      if (searchQuery.trim().length >= 2) {
        setSearching(true);
      }
    }, [searchQuery]);

    // UPDATED: Now accepts userData parameter
    const handleUserToggle = useCallback(
      (userId: string, userData: UserSearchResult) => {
        if (searching || loading) return;
        setSelectedUsers(prev => {
          const newSet = new Set(prev);
          if (newSet.has(userId)) {
            newSet.delete(userId);
            // Remove user data when deselecting
            setSelectedUsersData(prevData => {
              const newMap = new Map(prevData);
              newMap.delete(userId);
              return newMap;
            });
          } else {
            newSet.add(userId);
            // Store user data when selecting
            setSelectedUsersData(prevData => {
              const newMap = new Map(prevData);
              newMap.set(userId, userData);
              return newMap;
            });
          }
          return newSet;
        });
      },
      [searching, loading]
    );

    // UPDATED: Also remove from selectedUsersData
    const handleRemoveUser = useCallback(
      (userId: string) => {
        if (searching || loading) return;
        setSelectedUsers(prev => {
          const newSet = new Set(prev);
          newSet.delete(userId);
          return newSet;
        });
        setSelectedUsersData(prevData => {
          const newMap = new Map(prevData);
          newMap.delete(userId);
          return newMap;
        });
      },
      [searching, loading]
    );

    const prevSelectedUsersRef = useRef<string[]>([]);
    useEffect(() => {
      const currentSelection = Array.from(selectedUsers);
      const prevSelection = prevSelectedUsersRef.current;
      if (JSON.stringify(currentSelection.sort()) !== JSON.stringify(prevSelection.sort())) {
        prevSelectedUsersRef.current = currentSelection;
        onInvitesChange(currentSelection);
        if (currentSelection.length > prevSelection.length) {
          setSuccess(`${currentSelection.length - prevSelection.length} user(s) added to invites.`);
          setTimeout(() => setSuccess(null), 3000);
        } else if (currentSelection.length < prevSelection.length) {
          setSuccess(
            `${prevSelection.length - currentSelection.length} user(s) removed from invites.`
          );
          setTimeout(() => setSuccess(null), 3000);
        }
      }
    }, [selectedUsers, onInvitesChange]);

    // UPDATED: Use stored user data instead of searching in followers/searchResults
    const selectedUsersList = useMemo(() => {
      return Array.from(selectedUsers)
        .map(userId => selectedUsersData.get(userId))
        .filter(Boolean) as UserSearchResult[];
    }, [selectedUsers, selectedUsersData]);

    // Combine followers and search results, removing duplicates
    const displayedUsers = useMemo(() => {
      if (searchQuery.trim().length >= 2) {
        // Show search results
        return searchResults;
      }
      // Show all followers when not searching
      return followers;
    }, [searchQuery, searchResults, followers]);

    const filteredUsers = useMemo(() => {
      return displayedUsers.filter(
        user =>
          user.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.username.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }, [displayedUsers, searchQuery]);

    console.log('filteredUsers', filteredUsers);
    if (!user?.username) {
      return (
        <div className="space-y-4">
          <label className="text-sm font-medium mb-2 block">Invite Followers (Optional)</label>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-4 w-4" />
                Invite Your Followers
              </CardTitle>
            </CardHeader>

            <CardContent>
              <div className="p-4 rounded-lg border border-input bg-accent flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-primary" />
                <p className="text-sm text-primary">
                  Your session has expired. Please log in again.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    if (loading) {
      return (
        <div className="space-y-4">
          <label className="text-sm font-medium mb-2 block">Invite Followers (Optional)</label>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-4 w-4" />
                Invite Your Followers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="animate-pulse space-y-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-12 bg-gray-200 rounded-lg"></div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Invite Followers (Optional)</label>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-4 w-4" />
                Invite Your Followers
              </CardTitle>
              <CardDescription>
                Select followers you&lsquo;d like to invite to this event
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Error Message */}
              {error && (
                <div className="p-3 bg-accent border border-red-200 rounded-lg flex items-center">
                  <AlertCircle className="w-4 h-4 text-red-600 mr-2 flex-shrink-0" />
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div className="p-3 bg-accent border border-green-200 rounded-lg flex items-center">
                  <CheckCircle className="w-4 h-4  text-primary dark:text-white mr-2 flex-shrink-0" />
                  <p className=" text-primary dark:text-white text-sm">{success}</p>
                </div>
              )}

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search followers..."
                  value={searchQuery}
                  onChange={e => {
                    setSearchQuery(e.target.value);
                    setError(null);
                  }}
                  className="pl-10"
                  disabled={loading}
                />
                {searching && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                  </div>
                )}
              </div>

              {/* Invited Users Pills */}
              {selectedUsers.size > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Invited ({selectedUsers.size})</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedUsersList.map(follower => (
                      <Badge
                        key={follower.id}
                        variant="secondary"
                        className="flex items-center gap-1 pr-1"
                      >
                        <Image
                          src={follower.image || '/assets/darkPlaceholer.jpg'}
                          alt=""
                          width={16}
                          height={16}
                          className="w-4 h-4 rounded-full object-cover"
                        />
                        {follower.firstName} {follower.lastName}
                        <button
                          onClick={() => handleRemoveUser(follower.id)}
                          className="ml-1 hover:bg-muted rounded-full p-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
                          disabled={searching || loading}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Followers List */}
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  {searchQuery.trim().length >= 2 ? 'Search Results' : 'Your Followers'}
                </p>
                <ScrollArea className="h-48 w-full border rounded-md">
                  <div className="sm:p-2 space-y-1">
                    {filteredUsers.map(follower => {
                      const isInvited = selectedUsers.has(follower.id);
                      return (
                        <div
                          key={follower.id}
                          className="flex items-center justify-between p-2 hover:bg-muted rounded-md cursor-pointer"
                          onClick={() => handleUserToggle(follower.id, follower)}
                        >
                          <div className="flex items-center gap-3">
                            <Image
                              src={follower.image || '/assets/darkPlaceholer.jpg'}
                              alt="profile image"
                              width={40}
                              height={40}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                            <div>
                              <p className="text-sm font-medium">
                                {follower.firstName} {follower.lastName}
                              </p>
                              <p className="text-xs text-muted-foreground">@{follower.username}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              type="button"
                              variant={isInvited ? 'default' : 'outline'}
                              className="h-7 px-2"
                              disabled={searching || loading}
                            >
                              {isInvited ? (
                                <>
                                  <Check className="h-3 w-3 mr-1" />
                                  Invited
                                </>
                              ) : (
                                'Invite'
                              )}
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                    {searching && (
                      <div className="text-center py-4 text-muted-foreground flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#09C375] mr-2"></div>
                        Searching...
                      </div>
                    )}
                    {!searching && filteredUsers.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        {searchQuery.trim().length >= 2 ? (
                          <div>
                            <p className="font-medium">No users found with this name</p>
                            <p className="text-xs mt-1">Try a different name to search</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div className="flex justify-center">
                              <div className="bg-muted rounded-full p-3">
                                <Search className="h-6 w-6 text-muted-foreground" />
                              </div>
                            </div>
                            <div>
                              <p className="font-medium">No followers yet</p>
                              <p className="text-xs mt-1">
                                Search above to find and invite users to your event
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
);

InviteFollowers.displayName = 'InviteFollowers';
export default InviteFollowers;

// import React, { useState } from 'react';
// import { Users, Search, X, Check } from 'lucide-react';
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
// import { Input } from '@/components/ui/Input';
// import { Badge } from '@/components/ui/Badge';
// import { AvatarFallback, AvatarImage, Avatar as AvatarComponent } from '@/components/ui/Avatar';
// import { ScrollArea } from '@/components/ui/SocialArea';
// import { Button } from '@/components/ui/Button';

// interface Follower {
//   id: string;
//   name: string;
//   username: string;
//   avatar?: string;
//   isOnline?: boolean;
// }

// interface InviteFollowersProps {
//   onInvitesChange: (invitedUserIds: string[]) => void;
// }

// // Mock followers data - in a real app, this would come from your backend
// const mockFollowers: Follower[] = [
//   {
//     id: '1',
//     name: 'Alice Johnson',
//     username: '@alice_j',
//     avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=150',
//     isOnline: true,
//   },
//   {
//     id: '2',
//     name: 'Bob Smith',
//     username: '@bobsmith',
//     avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
//     isOnline: false,
//   },
//   {
//     id: '3',
//     name: 'Carol Davis',
//     username: '@carol_d',
//     avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
//     isOnline: true,
//   },
//   {
//     id: '4',
//     name: 'David Wilson',
//     username: '@dwilson',
//     avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
//     isOnline: true,
//   },
//   {
//     id: '5',
//     name: 'Emma Brown',
//     username: '@emma_b',
//     avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
//     isOnline: false,
//   },
//   {
//     id: '6',
//     name: 'Frank Miller',
//     username: '@frankmiller',
//     avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
//     isOnline: true,
//   },
// ];

// const InviteFollowers: React.FC<InviteFollowersProps> = ({ onInvitesChange }) => {
//   const [searchTerm, setSearchTerm] = useState('');
//   const [invitedUsers, setInvitedUsers] = useState<string[]>([]);

//   const filteredFollowers = mockFollowers.filter(
//     follower =>
//       follower.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       follower.username.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   const handleInviteToggle = (userId: string) => {
//     const newInvitedUsers = invitedUsers.includes(userId)
//       ? invitedUsers.filter(id => id !== userId)
//       : [...invitedUsers, userId];

//     setInvitedUsers(newInvitedUsers);
//     onInvitesChange(newInvitedUsers);
//   };

//   const removeInvite = (userId: string) => {
//     const newInvitedUsers = invitedUsers.filter(id => id !== userId);
//     setInvitedUsers(newInvitedUsers);
//     onInvitesChange(newInvitedUsers);
//   };

//   const invitedFollowers = mockFollowers.filter(follower => invitedUsers.includes(follower.id));

//   return (
//     <div className="space-y-4">
//       <div>
//         <label className="text-sm font-medium mb-2 block">Invite Followers (Optional)</label>
//         <Card>
//           <CardHeader className="pb-3">
//             <CardTitle className="text-base flex items-center gap-2">
//               <Users className="h-4 w-4" />
//               Invite Your Followers
//             </CardTitle>
//             <CardDescription>
//               Select followers you&rsquo;d like to invite to this event
//             </CardDescription>
//           </CardHeader>
//           <CardContent className="space-y-4">
//             {/* Search */}
//             <div className="relative">
//               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//               <Input
//                 placeholder="Search followers..."
//                 value={searchTerm}
//                 onChange={e => setSearchTerm(e.target.value)}
//                 className="pl-10"
//               />
//             </div>

//             {/* Invited Users Pills */}
//             {invitedUsers.length > 0 && (
//               <div className="space-y-2">
//                 <p className="text-sm font-medium">Invited ({invitedUsers.length})</p>
//                 <div className="flex flex-wrap gap-2">
//                   {invitedFollowers.map(follower => (
//                     <Badge
//                       key={follower.id}
//                       variant="secondary"
//                       className="flex items-center gap-1 pr-1"
//                     >
//                       <AvatarComponent className="h-4 w-4">
//                         <AvatarImage src={follower.avatar} alt={follower.name} />
//                         <AvatarFallback className="text-xs">
//                           {follower.name.charAt(0)}
//                         </AvatarFallback>
//                       </AvatarComponent>
//                       {follower.name}
//                       <button
//                         onClick={() => removeInvite(follower.id)}
//                         className="ml-1 hover:bg-muted rounded-full p-0.5"
//                       >
//                         <X className="h-3 w-3" />
//                       </button>
//                     </Badge>
//                   ))}
//                 </div>
//               </div>
//             )}

//             {/* Followers List */}
//             <div className="space-y-2">
//               <p className="text-sm font-medium">Your Followers</p>
//               <ScrollArea className="h-48 w-full border rounded-md">
//                 <div className="p-2 space-y-1">
//                   {filteredFollowers.map(follower => {
//                     const isInvited = invitedUsers.includes(follower.id);
//                     return (
//                       <div
//                         key={follower.id}
//                         className="flex items-center justify-between p-2 hover:bg-muted rounded-md cursor-pointer"
//                         onClick={() => handleInviteToggle(follower.id)}
//                       >
//                         <div className="flex items-center gap-3">
//                           <div className="relative">
//                             <AvatarComponent className="h-8 w-8">
//                               <AvatarImage src={follower.avatar} alt={follower.name} />
//                               <AvatarFallback className="text-sm">
//                                 {follower.name.charAt(0)}
//                               </AvatarFallback>
//                             </AvatarComponent>
//                             {follower.isOnline && (
//                               <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 border-2 border-background rounded-full" />
//                             )}
//                           </div>
//                           <div>
//                             <p className="text-sm font-medium">{follower.name}</p>
//                             <p className="text-xs text-muted-foreground">{follower.username}</p>
//                           </div>
//                         </div>
//                         <div className="flex items-center gap-2">
//                           <Button
//                             size="sm"
//                             variant={isInvited ? 'default' : 'outline'}
//                             className="h-7 px-2"
//                           >
//                             {isInvited ? (
//                               <>
//                                 <Check className="h-3 w-3 mr-1" />
//                                 Invited
//                               </>
//                             ) : (
//                               'Invite'
//                             )}
//                           </Button>
//                         </div>
//                       </div>
//                     );
//                   })}
//                   {filteredFollowers.length === 0 && (
//                     <div className="text-center py-4 text-muted-foreground">No followers found</div>
//                   )}
//                 </div>
//               </ScrollArea>
//             </div>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// };

// export default InviteFollowers;
