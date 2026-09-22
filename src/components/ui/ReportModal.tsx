'use client';

import { useState } from 'react';
import { useReport } from '@/hooks/useReport';
import { REPORT_REASONS, ReportReason } from '@/types/reports';
import { useToast } from '@/contexts/ToastContext';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/RadioGroup';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/TextArea';

type ReportType = 'user' | 'post' | 'group' | 'event' | 'social_chat' | 'discussion';

interface ReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: ReportType;
  targetUserId?: string;
  postId?: string;
  groupId?: string;
  eventId?: string;
  conversationId?: string;
  discussionId?: string;
  onSuccess?: () => void;
}

export function ReportModal({
  open,
  onOpenChange,
  type,
  targetUserId,
  postId,
  groupId,
  eventId,
  conversationId,
  discussionId,
  onSuccess,
}: ReportModalProps) {
  const [reason, setReason] = useState<ReportReason | ''>('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const { submitReport: submitReportApi } = useReport();
  const { error: showErrorToast, success: showSuccessToast } = useToast();

  const handleClose = () => {
    setReason('');
    setDescription('');
    onOpenChange(false);
  };

  const submitReport = async () => {
    if (!reason) {
      showErrorToast('Select Reason', 'Please select a reason for reporting.');
      return;
    }

    setLoading(true);
    try {
      await submitReportApi({
        type,
        conversationId,
        targetUserId,
        postId,
        groupId,
        eventId,
        discussionId,
        reason,
        // send undefined instead of empty string so DB doesn't get ""
        description: description.trim() || undefined,
        metadata: {
          source: 'web',
        },
      });

      showSuccessToast('Report Sent', 'Thanks for keeping our community safe.');

      handleClose();
      onSuccess?.();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      showErrorToast('Report Failed', message);
      console.error('Error submitting report:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-primary">
            Report this {type}
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Why are you reporting this {type}? Your report is anonymous.
          </p>
        </DialogHeader>

        <div className="py-4">
          <RadioGroup
            value={reason}
            onValueChange={v => setReason(v as ReportReason)}
            className="space-y-3 max-h-[400px] overflow-y-auto pr-2"
          >
            {REPORT_REASONS.map(item => (
              <div key={item} className="flex items-center space-x-3">
                <RadioGroupItem value={item} id={item} />
                <Label htmlFor={item} className="cursor-pointer font-normal text-primary">
                  {item}
                </Label>
              </div>
            ))}
          </RadioGroup>

          {reason === 'Other' && (
            <div className="mt-4">
              <Label htmlFor="additional-info" className="text-sm font-medium text-primary">
                Please provide more details
              </Label>
              <Textarea
                id="additional-info"
                placeholder="Describe the issue..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="mt-2"
                rows={3}
              />
            </div>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={submitReport} disabled={!reason || loading}>
            {loading ? (
              <span className="flex items-center gap-2">
                <svg
                  className="animate-spin h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Sending...
              </span>
            ) : (
              'Submit Report'
            )}
          </Button>
        </DialogFooter>

        <p className="mt-4 text-center text-xs text-gray-500">
          Reports are kept private and help us maintain a safe community.
        </p>
      </DialogContent>
    </Dialog>
  );
}
