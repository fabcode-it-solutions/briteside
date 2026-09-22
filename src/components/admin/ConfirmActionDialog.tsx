'use client';

import { useState, useCallback } from 'react';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from '@/components/ui/AlertDialog';

interface ConfirmActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  actionLabel?: string;
  variant?: 'default' | 'destructive';
  onConfirm: () => Promise<boolean> | boolean;
  requireReason?: boolean;
  reasonLabel?: string;
}

export function ConfirmActionDialog({
  open,
  onOpenChange,
  title,
  description,
  actionLabel = 'Confirm',
  variant = 'default',
  onConfirm,
  requireReason,
  reasonLabel = 'Reason',
}: ConfirmActionDialogProps) {
  const [loading, setLoading] = useState(false);
  const [reason, setReason] = useState('');

  const handleConfirm = useCallback(async () => {
    setLoading(true);
    try {
      const result = await onConfirm();
      if (result) {
        onOpenChange(false);
        setReason('');
      }
    } finally {
      setLoading(false);
    }
  }, [onConfirm, onOpenChange]);

  const isDisabled = loading || (requireReason === true && reason.trim() === '');

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {requireReason ? (
          <div className="space-y-2">
            <label htmlFor="confirm-reason" className="text-sm font-medium">
              {reasonLabel}
            </label>
            <textarea
              id="confirm-reason"
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder={`Enter ${reasonLabel.toLowerCase()}...`}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              rows={3}
            />
          </div>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={e => {
              e.preventDefault();
              handleConfirm();
            }}
            disabled={isDisabled}
            className={
              variant === 'destructive'
                ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
                : ''
            }
          >
            {loading ? 'Processing...' : actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function useConfirmDialog() {
  const [open, setOpen] = useState(false);
  return { open, onOpenChange: setOpen, trigger: () => setOpen(true) };
}
