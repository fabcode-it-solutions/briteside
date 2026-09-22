'use client';

import React, { useRef, useState, useCallback } from 'react';

interface FileDropzoneProps {
  onFileChange: (file: File | null) => void;
  accept?: string;
  maxSizeMB?: number; // maximum file size in MB
  disabled?: boolean;
  className?: string;
}

export default function FileDropzone({
  onFileChange,
  accept = 'image/*,video/*',
  maxSizeMB = 50,
  disabled = false,
  className = '',
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSelectFile = useCallback(
    (file?: File | null) => {
      if (!file) {
        onFileChange(null);
        return;
      }

      const sizeMB = file.size / (1024 * 1024);
      if (sizeMB > maxSizeMB) {
        setError(`File is too large (${sizeMB.toFixed(1)}MB). Max ${maxSizeMB}MB`);
        onFileChange(null);
        return;
      }

      setError(null);
      onFileChange(file);
    },
    [maxSizeMB, onFileChange]
  );

  const handleFiles = (files: FileList | null) => {
    const f = files?.[0] ?? null;
    onSelectFile(f);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  return (
    <div className={`w-full ${className}`}>
      <div
        onClick={() => !disabled && inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        role="button"
        tabIndex={0}
        className={`w-full cursor-pointer rounded-md border-2 p-6 text-center transition-colors ${
          isDragging ? 'border-emerald-400 bg-emerald-50' : 'border-dashed border-border bg-card'
        } ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          className="hidden"
          disabled={disabled}
          aria-hidden="true"
          aria-label="file input"
        />

        <div className="flex flex-col items-center justify-center gap-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8 text-foreground/70"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 16l5-5 5 5M12 3v12" />
          </svg>
          <div className="text-sm text-foreground">Drag & drop a file here, or click to select</div>
          <div className="text-xs text-muted-foreground">
            Supports images and videos. Max {maxSizeMB}MB.
          </div>
        </div>
      </div>

      {error && <div className="mt-2 text-sm text-red-500">{error}</div>}
    </div>
  );
}
