'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { MediaPickerModal } from '@/components/ui/MediaPickerModal';
import { MediaFile } from '@/types/media.types';

export default function MediaPickerDemoPage() {
  const [open, setOpen] = useState(true); // open on load as requested
  const [selected, setSelected] = useState<MediaFile[]>([]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Media Picker Demo</h1>

      <div className="mb-4">
        <Button onClick={() => setOpen(true)}>Open Media Picker</Button>
      </div>

      <div className="mb-6">
        <strong>Selected files:</strong>
        {selected.length === 0 ? (
          <div className="text-sm text-muted-foreground">No files selected</div>
        ) : (
          <ul className="mt-2 space-y-2">
            {selected.map(f => (
              <li key={f.id} className="flex items-center gap-3">
                <img src={f.url} alt={f.originalName} className="h-12 w-12 object-cover rounded" />
                <div>
                  <div className="text-sm font-medium">{f.originalName}</div>
                  <div className="text-xs text-muted-foreground">{f.url}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <MediaPickerModal
        open={open}
        onOpenChange={setOpen}
        onSelect={files => setSelected(files)}
        maxSelection={5}
        allowedTypes={['image', 'video', 'audio', 'document']}
        folder="general"
        mode="manage"
      />
    </div>
  );
}
