import { useState, useRef, useCallback, useMemo } from 'react';
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './Dialog';
import { Button } from './Button';
import { Slider } from './Slider';
import { ZoomIn, ZoomOut } from 'lucide-react';

interface ImageCropDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageSrc: string;
  onCropComplete: (croppedImageUrl: string) => void;
}

function centerAspectCrop(mediaWidth: number, mediaHeight: number) {
  return centerCrop(
    makeAspectCrop({ unit: '%', width: 80 }, 1, mediaWidth, mediaHeight),
    mediaWidth,
    mediaHeight
  );
}

export const ImageCropDialog = ({
  open,
  onOpenChange,
  imageSrc,
  onCropComplete,
}: ImageCropDialogProps) => {
  const [crop, setCrop] = useState<Crop>();
  const [zoom, setZoom] = useState(1);
  const imgRef = useRef<HTMLImageElement>(null);

  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget;
    setCrop(centerAspectCrop(naturalWidth, naturalHeight));
  }, []);

  const handleSave = useCallback(() => {
    const image = imgRef.current;
    if (!image || !crop) return;

    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    const pixelCrop = {
      x: (crop.unit === '%' ? (crop.x / 100) * image.width : crop.x) * scaleX,
      y: (crop.unit === '%' ? (crop.y / 100) * image.height : crop.y) * scaleY,
      width: (crop.unit === '%' ? (crop.width / 100) * image.width : crop.width) * scaleX,
      height: (crop.unit === '%' ? (crop.height / 100) * image.height : crop.height) * scaleY,
    };

    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );

    const croppedUrl = canvas.toDataURL('image/jpeg', 0.9);
    onCropComplete(croppedUrl);
    onOpenChange(false);
    setZoom(1);
  }, [crop, onCropComplete, onOpenChange]);

  return (
    <Dialog
      open={open}
      onOpenChange={v => {
        onOpenChange(v);
        if (!v) setZoom(1);
      }}
    >
      <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col ">
        <DialogHeader>
          <DialogTitle>Crop Profile Picture</DialogTitle>
        </DialogHeader>
        <div className="flex justify-center items-center flex-1 min-h-0 overflow-hidden max-h-[65vh]">
          <ReactCrop
            crop={crop}
            onChange={c => setCrop(c)}
            aspect={1}
            circularCrop
            style={{
              display: 'inline-block',
              maxWidth: '100%',
              maxHeight: '100%',
            }}
          >
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop"
              onLoad={onImageLoad}
              className="object-contain max-w-full max-h-full"
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: 'center center',
              }}
            />
          </ReactCrop>
        </div>
        <div className="flex items-center gap-3 px-4">
          <ZoomOut size={16} className="text-muted-foreground shrink-0" />
          <Slider
            value={[zoom]}
            onValueChange={([v]) => setZoom(v)}
            min={1}
            max={3}
            step={0.05}
            className="flex-1"
          />
          <ZoomIn size={16} className="text-muted-foreground shrink-0" />
        </div>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
              setZoom(1);
            }}
          >
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
