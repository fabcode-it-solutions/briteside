import { FileText } from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import InviteFollowers from '@/components/events/forms/InviteFollowers';

interface InvitePeopleCardProps {
  invitedEmails: string[];
  invitedUserIds: string[];
  disabled: boolean;
  onCsvUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onInvitesChange: (ids: string[]) => void;
}

/**
 * Card 8 — Invite People
 * Manual follower invite (InviteFollowers) + CSV bulk email upload.
 * Both lists are shown as chips below their respective sections.
 */
export function InvitePeopleCard({
  invitedEmails,
  invitedUserIds,
  disabled,
  onCsvUpload,
  onInvitesChange,
}: InvitePeopleCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Invite People</CardTitle>
        <CardDescription>
          Invite followers directly or upload a CSV of email addresses for bulk invites.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Follower search */}
        <div>
          <label className="text-sm font-medium">Manual Invite</label>
          <InviteFollowers onInvitesChange={onInvitesChange} />
        </div>

        {/* Bulk CSV */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Bulk Upload</label>
          <p className="text-xs text-muted-foreground">
            Upload a CSV file with email addresses (one per line)
          </p>
          <label className="block border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 cursor-pointer hover:border-muted-foreground/50 transition-colors">
            <div className="flex items-center justify-center gap-2">
              <FileText className="h-8 w-8 text-muted-foreground" />
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-1">
                  Drop CSV here or click to upload
                </p>
                <p className="text-xs text-muted-foreground">Format: one email per line</p>
              </div>
            </div>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={onCsvUpload}
              className="hidden"
              disabled={disabled}
            />
          </label>
        </div>

        {/* CSV email chips */}
        {invitedEmails.length > 0 && (
          <div className="space-y-1">
            <label className="text-sm font-medium">Invited via CSV ({invitedEmails.length})</label>
            <div className="bg-muted p-3 rounded-lg max-h-32 overflow-y-auto">
              <div className="flex flex-wrap gap-1">
                {invitedEmails.map((email, i) => (
                  <span key={i} className="text-xs bg-background px-2 py-1 rounded">
                    {email}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Follower invite chips */}
        {invitedUserIds.length > 0 && (
          <div className="space-y-1">
            <label className="text-sm font-medium">Invited ({invitedUserIds.length})</label>
            <div className="bg-muted p-3 rounded-lg max-h-32 overflow-y-auto">
              <div className="flex flex-wrap gap-1">
                {invitedUserIds.map((id, i) => (
                  <span key={i} className="text-xs bg-background px-2 py-1 rounded">
                    {id}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
