/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/Dialog';
import { Flag } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';

const REPORT_REASONS = [
  'Spam or misleading',
  'Harassment or bullying',
  'Hate speech',
  'Violence or dangerous content',
  'False information',
  'Inappropriate content',
  'Other',
] as const;

type ReportReason = (typeof REPORT_REASONS)[number];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  discussionId: string;
  discussionTitle: string;
}

export function ReportDiscussionModal({ isOpen, onClose, discussionId, discussionTitle }: Props) {
  const [reason, setReason] = useState<ReportReason | ''>('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const resetForm = () => {
    setReason('');
    setDescription('');
  };

  const handleClose = () => {
    if (submitting) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    if (!reason) return;
    setSubmitting(true);
    try {
      await apiClient.post('/reports', {
        type: 'discussion',
        discussionId,
        reason,
        description: description.trim() || undefined,
      });
      toast.success('Report submitted. Our team will review it shortly.');
      handleClose();
    } catch (err: any) {
      const message =
        err?.response?.data?.message ??
        err?.message ??
        'Failed to submit report. Please try again.';
      // 409 = already reported
      if (err?.response?.status === 409) {
        toast.error('You have already reported this discussion.');
        handleClose();
      } else {
        toast.error(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const isDisabled = submitting || !reason;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={v => {
        if (!v) handleClose();
      }}
    >
      <DialogContent
        className="max-w-md rounded-2xl p-6 border-0"
        style={{ background: '#0f1117', border: '1px solid rgba(255,255,255,0.08)' }}
      >
        <DialogHeader className="mb-4">
          <div className="flex items-center gap-2">
            <div
              className="flex items-center justify-center w-8 h-8 rounded-full flex-shrink-0"
              style={{ background: 'rgba(239,68,68,0.12)' }}
            >
              <Flag className="h-4 w-4" style={{ color: '#f87171' }} />
            </div>
            <DialogTitle className="text-base font-semibold" style={{ color: '#f1f5f9' }}>
              Report discussion
            </DialogTitle>
          </div>
          <p className="text-xs mt-2 pl-10 line-clamp-2">&ldquo;{discussionTitle}&rdquo;</p>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Why are you reporting this? <span style={{ color: '#f87171' }}>*</span>
            </label>
            <div className="flex flex-col gap-1.5">
              {REPORT_REASONS.map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReason(r)}
                  disabled={submitting}
                  className="flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm text-left transition-all disabled:opacity-50"
                  // style={{
                  //   background: reason === r ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.03)',
                  //   border: `1px solid ${reason === r ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.07)'}`,
                  //   color: reason === r ? '#fca5a5' : '#94a3b8',
                  // }}
                >
                  <span
                    className="flex-shrink-0 w-4 h-4 rounded-full border flex items-center justify-center"
                    style={{
                      borderColor: reason === r ? '#f87171' : 'rgba(255,255,255,0.2)',
                      background: reason === r ? '#f87171' : 'transparent',
                    }}
                  >
                    {reason === r && (
                      <span
                        className="w-2 h-2 rounded-full block"
                        style={{ background: '#0f1117' }}
                      />
                    )}
                  </span>
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium" style={{ color: '#94a3b8' }}>
              Additional details{' '}
              <span className="text-xs font-normal" style={{ color: '#475569' }}>
                (optional)
              </span>
            </label>
            <textarea
              placeholder="Provide any additional context..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              disabled={submitting}
              rows={3}
              maxLength={500}
              className="w-full rounded-lg px-3 py-2.5 text-sm outline-none resize-none transition-all disabled:opacity-50"
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.09)',
                color: '#f1f5f9',
              }}
              onFocus={e => (e.currentTarget.style.borderColor = 'rgba(239,68,68,0.4)')}
              onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.09)')}
            />
            <p className="text-xs text-right" style={{ color: '#475569' }}>
              {description.length}/500
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <DialogClose asChild>
              <button
                disabled={submitting}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-40"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  color: '#94a3b8',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                Cancel
              </button>
            </DialogClose>

            <button
              onClick={handleSubmit}
              disabled={isDisabled}
              className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: '#ef4444', color: '#fff' }}
              onMouseEnter={e => {
                if (!isDisabled)
                  (e.currentTarget as HTMLButtonElement).style.background = '#dc2626';
              }}
              onMouseLeave={e =>
                ((e.currentTarget as HTMLButtonElement).style.background = '#ef4444')
              }
            >
              <Flag className="h-3.5 w-3.5" />
              {submitting ? 'Submitting...' : 'Submit report'}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
