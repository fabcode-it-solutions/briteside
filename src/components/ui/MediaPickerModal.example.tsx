/**
 * MediaPickerModal - Usage Examples
 *
 * This file demonstrates various ways to integrate the MediaPickerModal
 * component throughout the application.
 */

'use client';

import React, { useState } from 'react';
import { MediaPickerModal } from './MediaPickerModal';
import { MediaFile } from '@/types/media.types';
import { Button } from './Button';
import { ImageIcon } from 'lucide-react';

/**
 * Example 1: Single Image Selection (for profile pictures, cover images, etc.)
 */
export function SingleImageExample() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleSelect = (files: MediaFile[]) => {
    if (files.length > 0) {
      setSelectedImage(files[0].url);
    }
  };

  return (
    <div>
      <Button onClick={() => setIsOpen(true)}>
        <ImageIcon className="h-4 w-4 mr-2" />
        Choose Image from Library
      </Button>

      {selectedImage && (
        <div className="mt-4">
          <img src={selectedImage} alt="Selected" className="w-32 h-32 object-cover rounded" />
        </div>
      )}

      <MediaPickerModal
        open={isOpen}
        onOpenChange={setIsOpen}
        onSelect={handleSelect}
        maxSelection={1}
        allowedTypes={['image']}
        folder="general"
      />
    </div>
  );
}

/**
 * Example 2: Multiple Image/Video Selection (for event galleries, posts)
 */
export function MultipleMediaExample() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaFile[]>([]);

  const handleSelect = (files: MediaFile[]) => {
    setSelectedMedia(files);
  };

  return (
    <div>
      <Button onClick={() => setIsOpen(true)}>
        Select Media from Library ({selectedMedia.length} selected)
      </Button>

      {selectedMedia.length > 0 && (
        <div className="mt-4 grid grid-cols-4 gap-2">
          {selectedMedia.map(media => (
            <div key={media.id} className="aspect-square">
              {media.mediaType === 'image' ? (
                <img
                  src={media.url}
                  alt={media.originalName}
                  className="w-full h-full object-cover rounded"
                />
              ) : (
                <video src={media.url} className="w-full h-full object-cover rounded" />
              )}
            </div>
          ))}
        </div>
      )}

      <MediaPickerModal
        open={isOpen}
        onOpenChange={setIsOpen}
        onSelect={handleSelect}
        maxSelection={10}
        allowedTypes={['image', 'video']}
        folder="general"
      />
    </div>
  );
}

/**
 * Example 3: Integrate alongside existing upload input
 * (Backward compatible approach for CreateGroupForm, CreateEventForm, etc.)
 */
export function HybridUploadExample() {
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');

  // Handle file input (existing functionality)
  const handleFileInput = (file: File | null) => {
    setSelectedFile(file);
    if (file) {
      setImageUrl(URL.createObjectURL(file));
    }
  };

  // Handle media picker selection
  const handleMediaSelect = (files: MediaFile[]) => {
    if (files.length > 0) {
      setImageUrl(files[0].url);
      setSelectedFile(null); // Clear file input since we're using existing media
    }
  };

  return (
    <div className="space-y-4">
      {/* Existing Image Upload Component */}
      <div>
        <label className="block text-sm font-medium mb-2">Upload New Image</label>
        <input
          type="file"
          accept="image/*"
          onChange={e => handleFileInput(e.target.files?.[0] || null)}
          className="block w-full"
        />
      </div>

      {/* OR divider */}
      <div className="flex items-center gap-4">
        <div className="flex-1 border-t" />
        <span className="text-sm text-muted-foreground">OR</span>
        <div className="flex-1 border-t" />
      </div>

      {/* New Media Picker Button */}
      <div>
        <label className="block text-sm font-medium mb-2">Choose from Library</label>
        <Button variant="outline" onClick={() => setIsMediaPickerOpen(true)}>
          <ImageIcon className="h-4 w-4 mr-2" />
          Select from Media Library
        </Button>
      </div>

      {/* Preview */}
      {imageUrl && (
        <div className="mt-4">
          <img src={imageUrl} alt="Preview" className="w-full max-w-md rounded" />
        </div>
      )}

      <MediaPickerModal
        open={isMediaPickerOpen}
        onOpenChange={setIsMediaPickerOpen}
        onSelect={handleMediaSelect}
        maxSelection={1}
        allowedTypes={['image']}
        folder="general"
      />
    </div>
  );
}

/**
 * Example 4: Media Management Mode (for media library page)
 */
export function MediaManagementExample() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <Button onClick={() => setIsOpen(true)}>Manage Media Library</Button>

      <MediaPickerModal
        open={isOpen}
        onOpenChange={setIsOpen}
        onSelect={files => {
          console.log('Selected files:', files);
        }}
        maxSelection={undefined} // Allow unlimited selection
        allowedTypes={['image', 'video', 'audio', 'document']}
        mode="manage" // Enable delete buttons
      />
    </div>
  );
}

/**
 * Example 5: Integration in CreateGroupForm
 * Replace the existing ImageUpload with hybrid approach
 */
export function CreateGroupFormIntegration() {
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [coverImage, setCoverImage] = useState<string>('');
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);

  const handleMediaSelect = (files: MediaFile[]) => {
    if (files.length > 0) {
      setCoverImage(files[0].url);
      setCoverImageFile(null); // Using existing media, no file to upload
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Group Cover Image</label>

        {/* Show current image if exists */}
        {coverImage && (
          <div className="mb-4 relative">
            <img src={coverImage} alt="Cover" className="w-full h-48 object-cover rounded" />
            <Button
              variant="destructive"
              size="sm"
              className="absolute top-2 right-2"
              onClick={() => {
                setCoverImage('');
                setCoverImageFile(null);
              }}
            >
              Remove
            </Button>
          </div>
        )}

        {/* Upload options */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              // Trigger existing file input
              document.getElementById('cover-image-input')?.click();
            }}
          >
            Upload New
          </Button>
          <Button variant="outline" onClick={() => setIsMediaPickerOpen(true)}>
            <ImageIcon className="h-4 w-4 mr-2" />
            Choose from Library
          </Button>
        </div>

        <input
          id="cover-image-input"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={e => {
            const file = e.target.files?.[0];
            if (file) {
              setCoverImageFile(file);
              setCoverImage(URL.createObjectURL(file));
            }
          }}
        />
      </div>

      <MediaPickerModal
        open={isMediaPickerOpen}
        onOpenChange={setIsMediaPickerOpen}
        onSelect={handleMediaSelect}
        maxSelection={1}
        allowedTypes={['image']}
        folder="groups"
      />
    </div>
  );
}
