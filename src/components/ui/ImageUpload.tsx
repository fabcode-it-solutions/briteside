'use client';

import React, { useState, useCallback, useRef } from 'react';
import { Image as ImageIcon, UploadIcon } from 'lucide-react';
import Image from 'next/image';

interface ImageUploadProps {
  onFileSelect: (file: File | null) => void;
  onRemove?: () => void;
  currentImage?: string;
  previewFile?: File | null;
  className?: string;
  disabled?: boolean;
  uploadText?: string;
  descriptionText?: string;
  currentImageCss?: string;
  removeButtonCss?: string;
  changeButtonCss?: string;
}

const ImageUpload = React.memo(
  ({
    onFileSelect,
    onRemove,
    currentImage,
    previewFile: _previewFile,
    className = '',
    disabled = false,
    uploadText = 'Click to upload or drag and drop',
    descriptionText = 'PNG, JPG, WebP up to 5MB',
    currentImageCss = '',
    changeButtonCss = '',
    removeButtonCss = '',
  }: ImageUploadProps) => {
    const [error, setError] = useState<string | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = useCallback(
      (file: File) => {
        try {
          setError(null);

          // Validate file
          const maxSize = 10 * 1024 * 1024; // 10MB for videos
          const allowedTypes = [
            'image/jpeg',
            'image/jpg',
            'image/png',
            'image/webp',
            'video/mp4',
            'video/webm',
            'video/ogg',
          ];

          if (!allowedTypes.includes(file.type)) {
            throw new Error(
              'Invalid file type. Only images (JPEG, PNG, WebP) and videos (MP4, WebM, OGG) are allowed.'
            );
          }

          if (file.size > maxSize) {
            throw new Error('File too large. Maximum size is 5MB.');
          }

          // Create preview URL
          const url = URL.createObjectURL(file);
          setPreviewUrl(url);

          // Pass file to parent
          onFileSelect(file);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'File validation failed');
        }
      },
      [onFileSelect]
    );

    const handleFileChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
          handleFileSelect(file);
        }
      },
      [handleFileSelect]
    );

    const handleDrop = useCallback(
      (e: React.DragEvent) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (file && (file.type.startsWith('image/') || file.type.startsWith('video/'))) {
          handleFileSelect(file);
        }
      },
      [handleFileSelect]
    );

    const handleDragOver = useCallback((e: React.DragEvent) => {
      e.preventDefault();
    }, []);

    const handleRemove = useCallback(() => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      onFileSelect(null);
      onRemove?.();
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }, [onRemove, onFileSelect, previewUrl]);

    // Cleanup preview URL on unmount
    React.useEffect(() => {
      return () => {
        if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
        }
      };
    }, [previewUrl]);

    const openFileDialog = useCallback(() => {
      fileInputRef.current?.click();
    }, []);

    return (
      <div className={`relative ${className}`}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          onChange={handleFileChange}
          className="hidden"
          disabled={disabled}
        />

        {currentImage || previewUrl ? (
          <div className={`relative group ${currentImageCss}`}>
            <div className="aspect-video w-full rounded-lg overflow-hidden h-[250px] bg-background border-2 border-input py-10">
              {(previewUrl || currentImage!) &&
                ((previewUrl || currentImage!).includes('data:video/') ||
                (previewUrl || currentImage!).includes('.mp4') ||
                (previewUrl || currentImage!).includes('.webm') ||
                (previewUrl || currentImage!).includes('.ogg') ? (
                  <video
                    src={previewUrl || currentImage!}
                    className="w-full h-full object-cover"
                    controls
                    muted
                  />
                ) : (
                  <Image
                    src={previewUrl || currentImage!}
                    alt="Selected media"
                    fill
                    className="object-contain"
                  />
                ))}
            </div>

            {!disabled && (
              <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                <div className="flex space-x-2">
                  <button
                    type="button"
                    onClick={openFileDialog}
                    disabled={disabled}
                    className={`px-3 py-2 bg-background text-gray-900 rounded-lg text-sm font-medium hover:bg-gray-100 disabled:opacity-50 ${changeButtonCss}`}
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    onClick={handleRemove}
                    disabled={disabled}
                    className={`px-3 py-2 bg-red-600  text-primary dark:text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50 ${removeButtonCss}`}
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={!disabled ? openFileDialog : undefined}
            className={`
            h-full w-full rounded-lg border-2 border-dashed border-input py-10
            flex flex-col items-center justify-center cursor-pointer
            hover:border-[#0f172a] hover:bg-[#0f172a] transition-colors
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            bg-background
          `}
          >
            <div className="flex flex-col items-center">
              {/* <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mb-3"> */}
              <UploadIcon className="text-[#9ca3af] h-8 w-8" />
              {/* </div> */}
              <p className="text-sm font-medium text-gray-900 mb-1">{uploadText}</p>
              <p className="text-xs text-gray-500">
                {descriptionText || 'Images & Videos up to 10MB'}
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}
      </div>
    );
  }
);

ImageUpload.displayName = 'ImageUpload';

export default ImageUpload;
