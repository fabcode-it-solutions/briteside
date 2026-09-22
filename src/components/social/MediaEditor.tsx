/* eslint-disable @next/next/no-img-element */

import { useState, useRef, useEffect } from 'react';

import {
  Pencil,
  Image,
  Video,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Crop,
  Eraser,
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/Dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Label } from '../ui/Label';
import { Slider } from '../ui/Slider';
import { Button } from '../ui/Button';

interface MediaEditorProps {
  open: boolean;
  onClose: () => void;
  mediaType: 'image' | 'video';
  mediaSrc: string;
  onSave: (editedMedia: string) => void;
}

interface FilterOption {
  name: string;
  class: string;
}

const filterOptions: FilterOption[] = [
  { name: 'Normal', class: '' },
  { name: 'Grayscale', class: 'grayscale' },
  { name: 'Sepia', class: 'sepia' },
  { name: 'Warm', class: 'brightness-110 contrast-110 saturate-150' },
  { name: 'Cool', class: 'brightness-110 contrast-110 saturate-75 hue-rotate-30' },
  { name: 'Vintage', class: 'sepia brightness-90 contrast-110' },
];

export function MediaEditor({ open, onClose, mediaType, mediaSrc, onSave }: MediaEditorProps) {
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [selectedFilter, setSelectedFilter] = useState(0);
  const [editing, setEditing] = useState(false);
  const [flippedHorizontal, setFlippedHorizontal] = useState(false);
  const [flippedVertical, setFlippedVertical] = useState(false);
  const [rotation, setRotation] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Apply edits to the canvas
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const applyEdits = () => {
      if (!canvas || !ctx) return;

      const source = mediaType === 'image' ? imageRef.current : videoRef.current;
      if (!source) return;

      // Get media dimensions
      const naturalWidth =
        mediaType === 'image'
          ? (source as HTMLImageElement).naturalWidth
          : (source as HTMLVideoElement).videoWidth;

      const naturalHeight =
        mediaType === 'image'
          ? (source as HTMLImageElement).naturalHeight
          : (source as HTMLVideoElement).videoHeight;

      if (!naturalWidth || !naturalHeight) return;

      // Set canvas dimensions
      canvas.width = naturalWidth;
      canvas.height = naturalHeight;

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Save context state
      ctx.save();

      // Set the transform origin to the center of the canvas
      ctx.translate(canvas.width / 2, canvas.height / 2);

      // Apply rotation
      ctx.rotate((rotation * Math.PI) / 180);

      // Apply flip
      ctx.scale(flippedHorizontal ? -1 : 1, flippedVertical ? -1 : 1);

      // Draw the image back to its original position
      ctx.drawImage(source, -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);

      // Restore context state
      ctx.restore();

      // Apply filters using CSS filter values
      const filterString = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
      ctx.filter = filterString;

      // Draw the image with filters
      ctx.drawImage(canvas, 0, 0);

      // Reset filter
      ctx.filter = 'none';
    };

    if (mediaType === 'image' && imageRef.current) {
      if (imageRef.current.complete) {
        applyEdits();
      } else {
        imageRef.current.onload = applyEdits;
      }
    } else if (mediaType === 'video' && videoRef.current) {
      if (videoRef.current.readyState >= 2) {
        applyEdits();
      } else {
        videoRef.current.onloadeddata = applyEdits;
      }
    }
  }, [
    brightness,
    contrast,
    saturation,
    selectedFilter,
    flippedHorizontal,
    flippedVertical,
    rotation,
    mediaType,
    mediaSrc,
  ]);

  const handleSave = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL(
      mediaType === 'image' ? 'image/jpeg' : 'image/png',
      0.9
    );
    onSave(dataUrl);
    onClose();
  };

  const handleReset = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setSelectedFilter(0);
    setFlippedHorizontal(false);
    setFlippedVertical(false);
    setRotation(0);
  };

  const handleRotateLeft = () => {
    setRotation(prev => (prev - 90) % 360);
  };

  const handleRotateRight = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  return (
    <Dialog open={open} onOpenChange={open => !open && onClose()}>
      <DialogContent className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit {mediaType === 'image' ? 'Photo' : 'Video'}</DialogTitle>
        </DialogHeader>

        <div className="grid md:grid-cols-[3fr_1fr] gap-4">
          <div className="relative flex justify-center">
            <div
              className={`relative overflow-hidden rounded-md mb-4 ${editing ? 'border-2 border-primary' : ''}`}
            >
              <div className="hidden">
                {mediaType === 'image' ? (
                  <img ref={imageRef} src={mediaSrc} alt="Original" className="hidden" />
                ) : (
                  <video
                    ref={videoRef}
                    src={mediaSrc}
                    className="hidden"
                    muted
                    playsInline
                    autoPlay
                    loop
                  />
                )}
              </div>
              <canvas
                ref={canvasRef}
                className={`max-w-full h-auto rounded-md ${filterOptions[selectedFilter].class}`}
              />
            </div>
          </div>

          <div className="space-y-4">
            <Tabs defaultValue="adjust">
              <TabsList className="grid grid-cols-3 mb-4">
                <TabsTrigger value="adjust" className="flex items-center gap-1">
                  <Pencil size={16} />
                  <span className="hidden sm:inline">Adjust</span>
                </TabsTrigger>
                <TabsTrigger value="filters" className="flex items-center gap-1">
                  <Image size={16} />
                  <span className="hidden sm:inline">Filters</span>
                </TabsTrigger>
                <TabsTrigger value="transform" className="flex items-center gap-1">
                  <Crop size={16} />
                  <span className="hidden sm:inline">Transform</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="adjust" className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="brightness">Brightness</Label>
                  </div>
                  <Slider
                    id="brightness"
                    min={0}
                    max={200}
                    step={1}
                    value={[brightness]}
                    onValueChange={value => setBrightness(value[0])}
                    showValue={true}
                    valueDisplay={`${brightness}%`}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="contrast">Contrast</Label>
                  </div>
                  <Slider
                    id="contrast"
                    min={0}
                    max={200}
                    step={1}
                    value={[contrast]}
                    onValueChange={value => setContrast(value[0])}
                    showValue={true}
                    valueDisplay={`${contrast}%`}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="saturation">Saturation</Label>
                  </div>
                  <Slider
                    id="saturation"
                    min={0}
                    max={200}
                    step={1}
                    value={[saturation]}
                    onValueChange={value => setSaturation(value[0])}
                    showValue={true}
                    valueDisplay={`${saturation}%`}
                  />
                </div>
              </TabsContent>

              <TabsContent value="filters">
                <div className="grid grid-cols-3 gap-2">
                  {filterOptions.map((filter, index) => (
                    <div
                      key={filter.name}
                      className={`relative cursor-pointer p-1 rounded-md ${selectedFilter === index ? 'ring-2 ring-primary' : ''}`}
                      onClick={() => setSelectedFilter(index)}
                    >
                      <div
                        className={`aspect-square bg-gray-200 rounded-sm overflow-hidden ${filter.class}`}
                      >
                        <img
                          src={mediaSrc}
                          alt={filter.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="mt-1 text-xs text-center font-medium">{filter.name}</div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="transform">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      onClick={handleRotateLeft}
                      className="flex items-center justify-center gap-2"
                    >
                      <RotateCcw size={16} />
                      <span>Rotate Left</span>
                    </Button>
                    <Button
                      variant="outline"
                      onClick={handleRotateRight}
                      className="flex items-center justify-center gap-2"
                    >
                      <RotateCw size={16} />
                      <span>Rotate Right</span>
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setFlippedHorizontal(!flippedHorizontal)}
                      className={`flex items-center justify-center gap-2 ${flippedHorizontal ? 'bg-accent' : ''}`}
                    >
                      <FlipHorizontal size={16} />
                      <span>Flip H</span>
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setFlippedVertical(!flippedVertical)}
                      className={`flex items-center justify-center gap-2 ${flippedVertical ? 'bg-accent' : ''}`}
                    >
                      <FlipVertical size={16} />
                      <span>Flip V</span>
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <div className="pt-4 border-t space-y-2">
              <Button variant="outline" onClick={handleReset} className="w-full">
                <Eraser className="mr-2 h-4 w-4" />
                Reset All
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={onClose} className="flex-1">
                  Cancel
                </Button>
                <Button variant="default" onClick={handleSave} className="flex-1">
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
