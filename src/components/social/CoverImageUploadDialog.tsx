'use client';

import React, { useState, useRef, useCallback } from 'react';
import { ImagePlus, Upload, Info, Loader2, X, Maximize2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { MediaEditor } from '../ui/MediaEditor';

interface CoverUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentCover?: string | null;
  onCoverSave: (file: File) => Promise<void>;
  uploading?: boolean;
}

const COVER_ASPECT = 3 / 1; // 3:1 banner ratio — matches h-64/h-80 full-width container
const RECOMMENDED_WIDTH = 1500;
const RECOMMENDED_HEIGHT = 500;

export function CoverUploadDialog({
  open,
  onOpenChange,
  currentCover,
  onCoverSave,
  uploading = false,
}: CoverUploadDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedSrc, setSelectedSrc] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [localUploading, setLocalUploading] = useState(false);

  const isLoading = uploading || localUploading;

  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      setSelectedSrc(reader.result as string);
      setEditorOpen(true);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFileSelect(file);
      e.target.value = '';
    },
    [handleFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect]
  );

  const handleEditorSave = useCallback(
    async (dataUrl: string) => {
      setLocalUploading(true);
      try {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const file = new File([blob], `cover-${Date.now()}.jpg`, { type: 'image/jpeg' });
        await onCoverSave(file);
        onOpenChange(false);
        setSelectedSrc(null);
      } finally {
        setLocalUploading(false);
      }
    },
    [onCoverSave, onOpenChange]
  );

  const handleEditorClose = useCallback(() => {
    setEditorOpen(false);
    setSelectedSrc(null);
  }, []);

  return (
    <>
      {/* ── Picker dialog ── */}
      <Dialog open={open && !editorOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg p-0  overflow-y-visible">
          <DialogHeader className="px-6 pt-5 pb-0">
            <DialogTitle className="text-base font-semibold">Update Cover Photo</DialogTitle>
          </DialogHeader>

          <div className="px-6 pb-6 space-y-4 mt-4">
            {/* Dimension guidance banner */}
            <div className="flex items-start gap-3 rounded-xl bg-muted/60 border border-border px-4 py-3 text-sm">
              <Info className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              <div className="space-y-1">
                <p className="font-medium text-foreground">Recommended dimensions</p>
                <p className="text-muted-foreground leading-relaxed">
                  <span className="font-semibold text-foreground">
                    {RECOMMENDED_WIDTH} × {RECOMMENDED_HEIGHT} px
                  </span>{' '}
                  (3:1 ratio). Your cover spans the full width of the profile — a wider, landscape
                  image will look best.
                </p>
                <div className="flex items-center gap-3 pt-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Maximize2 className="h-3 w-3" /> Min: 900 × 300 px
                  </span>
                  <span>·</span>
                  <span>JPG, PNG, or WebP</span>
                </div>
              </div>
            </div>

            {/* Aspect-ratio preview strip */}
            <div
              className="relative w-full overflow-hidden rounded-xl border border-dashed border-muted-foreground/30 bg-muted/30"
              style={{ aspectRatio: '3 / 1' }}
            >
              {currentCover ? (
                <img
                  src={currentCover}
                  alt="Current cover"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-muted-foreground/50">
                  <ImagePlus className="h-6 w-6" />
                  <span className="text-xs">No cover yet</span>
                </div>
              )}
              {/* 3:1 label overlay */}
              <div className="absolute bottom-2 right-2 bg-black/50  text-primary dark:text-white text-[10px] font-medium px-1.5 py-0.5 rounded backdrop-blur-sm">
                3:1 preview
              </div>
            </div>

            {/* Drop zone */}
            <div
              className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed transition-colors cursor-pointer py-8
                ${
                  isDragging
                    ? 'border-primary bg-primary/5'
                    : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/40'
                }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={e => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                <Upload className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="text-center space-y-1">
                <p className="text-sm font-medium">
                  {isDragging ? 'Drop your image here' : 'Click to upload or drag & drop'}
                </p>
                <p className="text-xs text-muted-foreground">
                  You&rsquo;ll be able to crop and edit before saving
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleInputChange}
              />
            </div>

            {isLoading && (
              <div className="flex items-center justify-center gap-2 py-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Uploading cover…</span>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Full-screen editor (reuses MediaEditor) ── */}
      {selectedSrc && (
        <MediaEditor
          open={editorOpen}
          onClose={handleEditorClose}
          mediaType="image"
          mediaSrc={selectedSrc}
          onSave={handleEditorSave}
          initialAspectRatio={COVER_ASPECT}
          ratioLocked={true}
        />
      )}
    </>
  );
}
