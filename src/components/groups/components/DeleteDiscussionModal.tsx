'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

export function DeleteDiscussionModal({ isOpen, onClose, onConfirm }: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-accent flex items-center justify-center z-50 rounded-lg">
      <Card className="w-96 shadow-lg">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-2">Delete Discussion</h3>
          <p className="text-sm text-muted-foreground mb-6">
            Are you sure you want to delete this discussion? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={onConfirm} className="bg-red-600 hover:bg-red-700 text-primary">
              Delete
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
