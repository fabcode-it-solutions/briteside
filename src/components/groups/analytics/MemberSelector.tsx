'use client';

import React, { useState, useMemo } from 'react';
import { Search, X, Users } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Member } from '@/types/group';

interface MemberSelectorProps {
  members: Member[];
  loading: boolean;
  selectedMemberId: string | null;
  onSelectMember: (userId: string | null) => void;
}

function getInitials(firstName: string, lastName: string): string {
  return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase() || '?';
}

function getRoleBadgeColor(role: string): string {
  switch (role) {
    case 'admin':
      return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    case 'moderator':
      return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    default:
      return 'bg-muted text-muted-foreground';
  }
}

export function MemberSelector({
  members,
  loading,
  selectedMemberId,
  onSelectMember,
}: MemberSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMembers = useMemo(() => {
    if (!searchQuery.trim()) return members;

    const query = searchQuery.toLowerCase();
    return members.filter(member => {
      const fullName = `${member.firstName} ${member.lastName}`.toLowerCase();
      return (
        fullName.includes(query) ||
        member.firstName?.toLowerCase().includes(query) ||
        member.lastName?.toLowerCase().includes(query)
      );
    });
  }, [members, searchQuery]);

  const selectedMember = useMemo(
    () => members.find(m => m.userId === selectedMemberId),
    [members, selectedMemberId]
  );

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            Member Activity Lookup
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-10 bg-muted rounded" />
            <div className="h-20 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          Member Activity Lookup
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Selected Member Display */}
        {selectedMember && (
          <div className="flex items-center gap-3 p-3 bg-primary/5 border border-primary/20 rounded-lg">
            <Avatar className="h-10 w-10">
              <AvatarImage src={selectedMember.image || undefined} />
              <AvatarFallback className="bg-primary/10 text-primary">
                {getInitials(selectedMember.firstName, selectedMember.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">
                {selectedMember.firstName} {selectedMember.lastName}
              </div>
              <Badge
                variant="outline"
                className={`text-xs capitalize ${getRoleBadgeColor(selectedMember.role)}`}
              >
                {selectedMember.role}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onSelectMember(null)}
              className="shrink-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search members..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-10"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              title="Clear search"
              aria-label="Clear search"
            >
              <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
            </button>
          )}
        </div>

        {/* Member List */}
        <div className="max-h-64 overflow-y-auto space-y-1">
          {filteredMembers.length > 0 ? (
            filteredMembers.map(member => {
              const isSelected = member.userId === selectedMemberId;
              return (
                <button
                  key={member.userId}
                  onClick={() => onSelectMember(member.userId)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-left transition-colors ${
                    isSelected ? 'bg-primary/10 border border-primary/30' : 'hover:bg-accent/50'
                  }`}
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={member.image || undefined} />
                    <AvatarFallback className="bg-muted text-xs">
                      {getInitials(member.firstName, member.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                      {member.firstName} {member.lastName}
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-xs capitalize ${getRoleBadgeColor(member.role)}`}
                  >
                    {member.role}
                  </Badge>
                </button>
              );
            })
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">
                {searchQuery ? 'No members found' : 'No members in this group'}
              </p>
            </div>
          )}
        </div>

        {/* Member Count */}
        <div className="text-xs text-muted-foreground text-center pt-2 border-t border-border">
          {filteredMembers.length} of {members.length} members
        </div>
      </CardContent>
    </Card>
  );
}
