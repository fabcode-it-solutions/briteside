'use client';

import { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { Button } from '../ui/Button';
import type { Area } from 'react-easy-crop';

interface ImageCropperProps {
  imageUrl: string;
  onCropComplete: (croppedBlob: Blob) => void;
  onCancel: () => void;
  onSkipCrop?: (originalBlob: Blob) => void;
}

const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image));
    image.addEventListener('error', error => reject(error));
    image.src = url;
  });

const getCroppedImg = async (imageSrc: string, pixelCrop: Area): Promise<Blob> => {
  const image = await createImage(imageSrc);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  canvas.width = 1200;
  canvas.height = 800;

  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    1200,
    800
  );

  return new Promise(resolve => {
    canvas.toBlob(
      blob => {
        if (blob) resolve(blob);
      },
      'image/jpeg',
      0.85
    );
  });
};

export function ImageCropper({
  imageUrl,
  onCropComplete,
  onCancel,
  onSkipCrop,
}: ImageCropperProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const onCropChange = (location: { x: number; y: number }) => {
    setCrop(location);
  };

  const onCropAreaChange = useCallback((_: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleCrop = useCallback(async () => {
    if (!croppedAreaPixels) return;
    const croppedBlob = await getCroppedImg(imageUrl, croppedAreaPixels);
    onCropComplete(croppedBlob);
  }, [imageUrl, croppedAreaPixels, onCropComplete]);

  const handleCancel = useCallback(async () => {
    if (onSkipCrop) {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      onSkipCrop(blob);
    } else {
      onCancel();
    }
  }, [imageUrl, onSkipCrop, onCancel]);

  return (
    <div className="fixed inset-0 z-[10000] flex flex-col bg-black pointer-events-auto mb-6">
      <div className="flex items-center justify-between relative p-4">
        <Button variant="destructive" size="sm" onClick={handleCancel}>
          Skip Cropping
        </Button>
        <span className=" text-primary dark:text-white font-semibold">Crop Image</span>
        <Button variant="default" size="sm" onClick={handleCrop}>
          Done
        </Button>
      </div>

      <div className="flex-1 relative">
        <Cropper
          image={imageUrl}
          crop={crop}
          zoom={zoom}
          aspect={3 / 2}
          onCropChange={onCropChange}
          onZoomChange={setZoom}
          onCropComplete={onCropAreaChange}
        />
      </div>

      {/* <div className="p-4 bg-black/80">
        <label className=" text-primary dark:text-white text-sm block mb-2">Zoom</label>
        <input
          type="range"
          min="1"
          max="3"
          step="0.1"
          value={zoom}
          onChange={(e) => setZoom(parseFloat(e.target.value))}
          className="w-full"
        />
      </div> */}
    </div>
  );
}
