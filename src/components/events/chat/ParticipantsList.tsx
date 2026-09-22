'use client';

import React from 'react';
import { ChatParticipant } from '@/types/chat';
import { Crown, Shield, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';

interface ParticipantsListProps {
  participants: ChatParticipant[];
  loading: boolean;
  currentUserId: string;
  onClose: () => void;
}

export const ParticipantsList: React.FC<ParticipantsListProps> = ({
  participants,
  loading,
  currentUserId,
  onClose,
}) => {
  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'organizer':
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case 'moderator':
        return <Shield className="w-4 h-4 text-blue-500" />;
      default:
        return <User className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'organizer':
        return 'Organizer';
      case 'moderator':
        return 'Moderator';
      default:
        return 'Participant';
    }
  };

  const sortedParticipants = [...(participants || [])].sort((a, b) => {
    const roleOrder = { organizer: 0, moderator: 1, participant: 2 };

    const roleCompare =
      roleOrder[a.role as keyof typeof roleOrder] - roleOrder[b.role as keyof typeof roleOrder];

    if (roleCompare !== 0) return roleCompare;

    if (a.lastActiveAt && b.lastActiveAt) {
      return new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime();
    }

    return `${a.user?.firstName || ''} ${a.user?.lastName || ''}`.localeCompare(
      `${b.user?.firstName || ''} ${b.user?.lastName || ''}`
    );
  });

  return (
    <Dialog open onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-w-md max-h-[80vh] p-0 flex flex-col">
        <DialogHeader className="p-4 border-b">
          <DialogTitle>Participants ({participants?.length || 0})</DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
              <span className="ml-3 text-muted-foreground">Loading participants...</span>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedParticipants.map(participant => (
                <div
                  key={participant.id}
                  className={`flex items-center space-x-3 p-3 rounded-lg ${
                    participant.userId === currentUserId
                      ? 'bg-muted border border-border'
                      : 'hover:bg-muted/50'
                  }`}
                >
                  <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-medium">
                    {participant.user?.firstName?.[0] || '?'}
                    {participant.user?.lastName?.[0] || ''}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium truncate text-foreground capitalize">
                        {participant.user?.firstName || 'Unknown'}{' '}
                        {participant.user?.lastName || ''}
                        {participant.userId === currentUserId && (
                          <span className=" text-primary dark:text-white ml-1">(You)</span>
                        )}
                      </p>
                      {getRoleIcon(participant.role)}
                    </div>

                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          participant.role === 'organizer'
                            ? 'bg-yellow-500/15 text-yellow-600 dark:text-yellow-400'
                            : participant.role === 'moderator'
                              ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                              : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {getRoleLabel(participant.role)}
                      </span>

                      {participant.isMuted && (
                        <span className="text-xs px-2 py-1 rounded-full bg-destructive/15 text-destructive">
                          Muted
                        </span>
                      )}
                    </div>

                    {participant.lastActiveAt && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Active{' '}
                        {formatDistanceToNow(new Date(participant.lastActiveAt), {
                          addSuffix: true,
                        })}
                      </p>
                    )}
                  </div>
                </div>
              ))}

              {participants.length === 0 && (
                <div className="text-center py-8">
                  <User className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                  <p className="text-muted-foreground">No participants found</p>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
