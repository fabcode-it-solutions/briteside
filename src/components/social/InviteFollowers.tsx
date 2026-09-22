import React, { useState } from 'react';
import { Users, Search, X, Check } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { AvatarFallback, AvatarImage, Avatar as AvatarComponent } from '../ui/Avatar';
import { ScrollArea } from '../ui/SocialArea';
import { Button } from '../ui/Button';

interface Follower {
  id: string;
  name: string;
  username: string;
  avatar?: string;
  isOnline?: boolean;
}

interface InviteFollowersProps {
  onInvitesChange: (invitedUserIds: string[]) => void;
}

// Mock followers data - in a real app, this would come from your backend
const mockFollowers: Follower[] = [
  {
    id: '1',
    name: 'Alice Johnson',
    username: '@alice_j',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=150',
    isOnline: true,
  },
  {
    id: '2',
    name: 'Bob Smith',
    username: '@bobsmith',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    isOnline: false,
  },
  {
    id: '3',
    name: 'Carol Davis',
    username: '@carol_d',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    isOnline: true,
  },
  {
    id: '4',
    name: 'David Wilson',
    username: '@dwilson',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    isOnline: true,
  },
  {
    id: '5',
    name: 'Emma Brown',
    username: '@emma_b',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    isOnline: false,
  },
  {
    id: '6',
    name: 'Frank Miller',
    username: '@frankmiller',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    isOnline: true,
  },
];

export const InviteFollowers: React.FC<InviteFollowersProps> = ({ onInvitesChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [invitedUsers, setInvitedUsers] = useState<string[]>([]);

  const filteredFollowers = mockFollowers.filter(
    follower =>
      follower.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      follower.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleInviteToggle = (userId: string) => {
    const newInvitedUsers = invitedUsers.includes(userId)
      ? invitedUsers.filter(id => id !== userId)
      : [...invitedUsers, userId];

    setInvitedUsers(newInvitedUsers);
    onInvitesChange(newInvitedUsers);
  };

  const removeInvite = (userId: string) => {
    const newInvitedUsers = invitedUsers.filter(id => id !== userId);
    setInvitedUsers(newInvitedUsers);
    onInvitesChange(newInvitedUsers);
  };

  const invitedFollowers = mockFollowers.filter(follower => invitedUsers.includes(follower.id));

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
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search followers..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Invited Users Pills */}
            {invitedUsers.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Invited ({invitedUsers.length})</p>
                <div className="flex flex-wrap gap-2">
                  {invitedFollowers.map(follower => (
                    <Badge
                      key={follower.id}
                      variant="secondary"
                      className="flex items-center gap-1 pr-1"
                    >
                      <AvatarComponent className="h-4 w-4">
                        <AvatarImage src={follower.avatar} alt={follower.name} />
                        <AvatarFallback className="text-xs">
                          {follower.name.charAt(0)}
                        </AvatarFallback>
                      </AvatarComponent>
                      {follower.name}
                      <button
                        onClick={() => removeInvite(follower.id)}
                        className="ml-1 hover:bg-muted rounded-full p-0.5"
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
              <p className="text-sm font-medium">Your Followers</p>
              <ScrollArea className="h-48 w-full border rounded-md">
                <div className="p-2 space-y-1">
                  {filteredFollowers.map(follower => {
                    const isInvited = invitedUsers.includes(follower.id);
                    return (
                      <div
                        key={follower.id}
                        className="flex items-center justify-between p-2 hover:bg-muted rounded-md cursor-pointer"
                        onClick={() => handleInviteToggle(follower.id)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <AvatarComponent className="h-8 w-8">
                              <AvatarImage src={follower.avatar} alt={follower.name} />
                              <AvatarFallback className="text-sm">
                                {follower.name.charAt(0)}
                              </AvatarFallback>
                            </AvatarComponent>
                            {follower.isOnline && (
                              <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-green-500 border-2 border-background rounded-full" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{follower.name}</p>
                            <p className="text-xs text-muted-foreground">{follower.username}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant={isInvited ? 'default' : 'outline'}
                            className="h-7 px-2"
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
                  {filteredFollowers.length === 0 && (
                    <div className="text-center py-4 text-muted-foreground">No followers found</div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
