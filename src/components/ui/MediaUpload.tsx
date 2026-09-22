/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useState } from 'react';
import { Upload, X, Image as ImageIcon, Video } from 'lucide-react';

export interface MediaItem {
  id: string;
  file?: File;
  preview: string;
  caption: string;
  type: 'image' | 'video';
}

interface MediaUploadProps {
  media: MediaItem[];
  onMediaChange: (media: MediaItem[]) => void;
  maxItems?: number;
  disabled?: boolean;
  className?: string;
}

const MediaUpload: React.FC<MediaUploadProps> = ({
  media,
  onMediaChange,
  maxItems = 10,
  disabled = false,
  className = '',
}) => {
  const [dragOver, setDragOver] = useState(false);

  const handleFileSelect = (files: FileList | null) => {
    if (!files || disabled) return;

    const newMedia: MediaItem[] = [];
    const remainingSlots = maxItems - media.length;
    const filesToProcess = Math.min(files.length, remainingSlots);

    for (let i = 0; i < filesToProcess; i++) {
      const file = files[i];
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        const reader = new FileReader();
        reader.onload = e => {
          const mediaItem: MediaItem = {
            id: Math.random().toString(36).substr(2, 9),
            file,
            preview: e.target?.result as string,
            caption: '',
            type: file.type.startsWith('image/') ? 'image' : 'video',
          };
          newMedia.push(mediaItem);

          if (newMedia.length === filesToProcess) {
            onMediaChange([...media, ...newMedia]);
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const removeMedia = (id: string) => {
    onMediaChange(media.filter(item => item.id !== id));
  };

  const updateCaption = (id: string, caption: string) => {
    onMediaChange(media.map(item => (item.id === id ? { ...item, caption } : item)));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (!disabled) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const canAddMore = media.length < maxItems && !disabled;
  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <span>
          <h4 className="text-[24px] font-medium text-primary">Add Additional Media</h4>
          <p className="mt-1.5 text-muted-foreground">
            Upload images and videos to showcase your event and engage attendees
          </p>
        </span>
        {media.length > 0 && (
          <button
            type="button"
            onClick={() => onMediaChange([])}
            className="text-sm text-red-600 hover:text-red-700"
            disabled={disabled}
          >
            Clear All
          </button>
        )}
      </div>
      {canAddMore && (
        <div className="relative ">
          <input
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={e => handleFileSelect(e.target.files)}
            className=" inset-0 absolute w-full h-full opacity-0 cursor-pointer"
            disabled={disabled}
          />
          <div
            className={` border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
              dragOver
                ? 'border-blue-400 bg-background'
                : 'border-input hover:border-input/20 bg-background'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground">
                Drop images and videos here or click to upload
              </p>
              <p className="text-xs text-muted-foreground mt-4">
                {' '}
                Supports JPG, PNG, MP4, MOV files
              </p>
            </div>
          </div>
        </div>
      )}
      {media.length > 0 && (
        <div>
          <h4 className="">Uploaded Media</h4>
          <div className="grid grid-cols-2 md:grid-cols-2 gap-4 mt-4">
            {media.map(item => (
              <div key={item.id} className="space-y-3 border rounded-lg p-4">
                <div className="relative aspect-video rounded-lg overflow-hidden bg-muted ">
                  {item.type === 'image' ? (
                    <img
                      src={item.preview}
                      alt="Media preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200">
                      <Video className="w-8 h-8 text-gray-400" />
                      <video
                        src={item.preview}
                        className="absolute inset-0 w-full h-full object-cover"
                        muted
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => removeMedia(item.id)}
                    className="absolute top-2 right-2 py-3 px-3.5 bg-red-500 hover:bg-red-500/20  text-primary dark:text-white rounded-lg  transition-opacity"
                    disabled={disabled}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <textarea
                  rows={4}
                  placeholder="Add a caption for this media"
                  value={item.caption}
                  onChange={e => updateCaption(item.id, e.target.value)}
                  className="mt-2 w-full px-2 py-1 border border-input rounded text-xs focus:ring-1 focus:ring-accent focus:border-accent placeholder:text-muted-foreground"
                  disabled={disabled}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
export default MediaUpload;
