/* eslint-disable @next/next/no-img-element */
import { useState, useRef, useEffect, useCallback } from 'react';
import { Dialog, DialogContent } from './Dialog';
import { Button } from './Button';
import { Slider } from './Slider';
import { Label } from './Label';
import {
  ArrowLeft,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Crop,
  Square,
  RectangleHorizontal,
  Sun,
  Contrast,
  Droplets,
  Thermometer,
  Sparkles,
  ZoomIn,
  ZoomOut,
  Lock,
} from 'lucide-react';
import ReactCrop, { type Crop as CropType, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

interface MediaEditorProps {
  open: boolean;
  onClose: () => void;
  mediaType: 'image' | 'video';
  mediaSrc: string;
  onSave: (editedMedia: string, aspectRatio?: number) => void;
  initialAspectRatio?: number;
  ratioLocked?: boolean;
}

interface FilterOption {
  name: string;
  filter: string;
  class: string;
}

const filterOptions: FilterOption[] = [
  { name: 'Normal', filter: '', class: '' },
  {
    name: 'Clarendon',
    filter: 'brightness(1.1) contrast(1.2) saturate(1.35)',
    class: 'brightness-110 contrast-125 saturate-150',
  },
  { name: 'Gingham', filter: 'brightness(1.05) hue-rotate(-10deg)', class: 'brightness-105' },
  {
    name: 'Moon',
    filter: 'grayscale(1) contrast(1.1) brightness(1.1)',
    class: 'grayscale contrast-110 brightness-110',
  },
  {
    name: 'Lark',
    filter: 'contrast(0.9) brightness(1.15) saturate(1.2)',
    class: 'contrast-75 brightness-110 saturate-150',
  },
  {
    name: 'Reyes',
    filter: 'sepia(0.22) brightness(1.1) contrast(0.85) saturate(0.75)',
    class: 'sepia brightness-110',
  },
  {
    name: 'Juno',
    filter: 'contrast(1.15) saturate(1.8) brightness(1.05)',
    class: 'contrast-125 saturate-200 brightness-105',
  },
  {
    name: 'Aden',
    filter: 'hue-rotate(-20deg) contrast(0.9) saturate(0.85) brightness(1.2)',
    class: 'brightness-110 saturate-75',
  },
  {
    name: 'Ludwig',
    filter: 'saturate(1.5) brightness(1.05) contrast(1.05)',
    class: 'saturate-150 brightness-105',
  },
];

type AspectOption = { label: string; value: number | undefined; icon: React.ReactNode };

const aspectOptions: AspectOption[] = [
  { label: 'Original', value: undefined, icon: <Crop size={18} /> },
  { label: '1:1', value: 1, icon: <Square size={18} /> },
  { label: '4:5', value: 4 / 5, icon: <RectangleHorizontal size={18} className="rotate-90" /> },
  { label: '9:16', value: 9 / 16, icon: <RectangleHorizontal size={18} className="rotate-90" /> },
  { label: '16:9', value: 16 / 9, icon: <RectangleHorizontal size={18} /> },
];

function getRatioLabel(ratio: number): string {
  if (Math.abs(ratio - 16 / 9) < 0.01) return '16:9';
  if (Math.abs(ratio - 9 / 16) < 0.01) return '9:16';
  if (Math.abs(ratio - 4 / 5) < 0.01) return '4:5';
  if (Math.abs(ratio - 4 / 3) < 0.01) return '4:3';
  if (Math.abs(ratio - 1) < 0.01) return '1:1';
  return `${ratio.toFixed(2)}:1`;
}

type EditorStep = 'crop' | 'filter' | 'adjust';

export function MediaEditor({
  open,
  onClose,
  mediaType,
  mediaSrc,
  onSave,
  initialAspectRatio,
  ratioLocked = false,
}: MediaEditorProps) {
  const [step, setStep] = useState<EditorStep>('crop');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [warmth, setWarmth] = useState(0);
  const [sharpness, setSharpness] = useState(0);
  const [selectedFilter, setSelectedFilter] = useState(0);
  const [flippedHorizontal, setFlippedHorizontal] = useState(false);
  const [flippedVertical, setFlippedVertical] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [crop, setCrop] = useState<CropType>();
  const [completedCrop, setCompletedCrop] = useState<CropType>();
  const [cropAspect, setCropAspect] = useState<number | undefined>(initialAspectRatio ?? 1);
  const [workingSrc, setWorkingSrc] = useState(mediaSrc);
  const [croppedSrc, setCroppedSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isDraggingCrop, setIsDraggingCrop] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const cropImageRef = useRef<HTMLImageElement>(null);
  const cropContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setWorkingSrc(mediaSrc);
    setCroppedSrc(null);
    setStep('crop');
    setCropAspect(initialAspectRatio ?? 1);
    handleReset();
  }, [mediaSrc, initialAspectRatio]);

  const previewSrc = croppedSrc || workingSrc;

  useEffect(() => {
    if (step === 'crop' || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = imageRef.current;
    if (!img) return;

    const applyEdits = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      if (!w || !h) return;

      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flippedHorizontal ? -1 : 1, flippedVertical ? -1 : 1);
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.restore();

      const warmthHue =
        warmth > 0
          ? `hue-rotate(-${warmth}deg)`
          : warmth < 0
            ? `hue-rotate(${Math.abs(warmth)}deg)`
            : '';

      const filterStr = [
        `brightness(${brightness}%)`,
        `contrast(${contrast}%)`,
        `saturate(${saturation}%)`,
        filterOptions[selectedFilter].filter,
        warmthHue,
      ]
        .filter(Boolean)
        .join(' ');

      ctx.filter = filterStr;
      ctx.drawImage(canvas, 0, 0);
      ctx.filter = 'none';
    };

    if (img.complete) applyEdits();
    else img.onload = applyEdits;
  }, [
    brightness,
    contrast,
    saturation,
    warmth,
    sharpness,
    selectedFilter,
    flippedHorizontal,
    flippedVertical,
    rotation,
    previewSrc,
    step,
  ]);

  // ✅ FIX: default crop covers the full image (100% width)
  const onCropImageLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      const { width, height } = e.currentTarget;
      const aspect = cropAspect ?? 1;
      const newCrop = centerCrop(
        makeAspectCrop({ unit: '%', width: 100 }, aspect, width, height),
        width,
        height
      );
      setCrop(newCrop);
    },
    [cropAspect, zoom]
  );

  const applyCrop = useCallback(() => {
    if (!completedCrop || !cropImageRef.current) {
      setCroppedSrc(null);
      return;
    }

    const image = cropImageRef.current;
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    const cropCanvas = document.createElement('canvas');
    cropCanvas.width = completedCrop.width * scaleX;
    cropCanvas.height = completedCrop.height * scaleY;

    const ctx = cropCanvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      cropCanvas.width,
      cropCanvas.height
    );

    setCroppedSrc(cropCanvas.toDataURL('image/jpeg', 0.95));
  }, [completedCrop]);

  const handleSelectAspect = (aspect: number | undefined) => {
    if (ratioLocked) return;
    setCropAspect(aspect);
    if (cropImageRef.current) {
      const { width, height } = cropImageRef.current;
      if (aspect) {
        const newCrop = centerCrop(
          makeAspectCrop({ unit: '%', width: 100 }, aspect, width, height),
          width,
          height
        );
        setCrop(newCrop);
      }
    }
  };

  const handleNext = () => {
    if (step === 'crop') {
      applyCrop();
      setStep('filter');
    } else if (step === 'filter') {
      setStep('adjust');
    }
  };

  const handleBack = () => {
    if (step === 'filter') setStep('crop');
    else if (step === 'adjust') setStep('filter');
  };

  const handleSave = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.95);
    onSave(dataUrl, cropAspect);
    // onClose();
  };

  const handleReset = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setWarmth(0);
    setSharpness(0);
    setSelectedFilter(0);
    setFlippedHorizontal(false);
    setFlippedVertical(false);
    setRotation(0);
  };

  const handleCropChange = useCallback((nextCrop: CropType) => {
    setCrop(nextCrop);
  }, []);

  const handleCropPointerMoveCapture = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDraggingCrop || zoom <= 1) return;

      const container = cropContainerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const edgeSize = 80;
      const maxStep = 60;

      const leftDistance = e.clientX - rect.left;
      const rightDistance = rect.right - e.clientX;
      const topDistance = e.clientY - rect.top;
      const bottomDistance = rect.bottom - e.clientY;

      let deltaX = 0;
      let deltaY = 0;

      if (leftDistance < edgeSize) deltaX = -((edgeSize - leftDistance) / edgeSize) * maxStep;
      else if (rightDistance < edgeSize) deltaX = ((edgeSize - rightDistance) / edgeSize) * maxStep;

      if (topDistance < edgeSize) deltaY = -((edgeSize - topDistance) / edgeSize) * maxStep;
      else if (bottomDistance < edgeSize)
        deltaY = ((edgeSize - bottomDistance) / edgeSize) * maxStep;

      if (deltaX === 0 && deltaY === 0) return;

      const maxLeft = container.scrollWidth - container.clientWidth;
      const maxTop = container.scrollHeight - container.clientHeight;

      container.scrollLeft = Math.max(0, Math.min(maxLeft, container.scrollLeft + deltaX));
      container.scrollTop = Math.max(0, Math.min(maxTop, container.scrollTop + deltaY));
    },
    [isDraggingCrop, zoom]
  );

  const stepTitle = step === 'crop' ? 'Crop' : step === 'filter' ? 'Filter' : 'Edit';
  const savedRef = useRef(false);
  return (
    <Dialog
      open={open}
      onOpenChange={o => {
        if (!o && !savedRef.current) onClose();
        if (!o) savedRef.current = false;
      }}
    >
      <DialogContent className="max-w-2xl w-full p-0 gap-0 overflow-visible">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          {step === 'crop' ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-sm font-medium p-0 h-auto hover:bg-transparent"
            >
              Cancel
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
              className="p-0 h-auto hover:bg-transparent"
            >
              <ArrowLeft size={20} />
            </Button>
          )}
          <span className="font-semibold text-base">{stepTitle}</span>
          {step === 'adjust' ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSave}
              className="text-sm font-semibold  text-primary dark:text-white p-0 h-auto hover:bg-transparent"
            >
              Done
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleNext}
              className="text-sm font-semibold  text-primary dark:text-white p-0 h-auto hover:bg-transparent"
            >
              Next
            </Button>
          )}
        </div>

        {/* Content */}
        <div className="overflow-y-auto">
          {/* ── Step 1: Crop ── */}
          {/* ── Step 1: Crop ── */}
          {step === 'crop' && (
            <div>
              <div
                ref={cropContainerRef}
                className="bg-black flex items-center justify-center overflow-hidden relative"
                style={{ height: '60vh' }}
              >
                <div
                  style={{
                    // Use transform to zoom the actual content
                    transform: `scale(${zoom})`,
                    transition: 'transform 0.1s ease-out',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ReactCrop
                    crop={crop}
                    onChange={handleCropChange}
                    onComplete={c => setCompletedCrop(c)}
                    aspect={cropAspect}
                    ruleOfThirds
                  >
                    <img
                      ref={cropImageRef}
                      src={workingSrc}
                      alt="Crop"
                      style={{
                        display: 'block',
                        maxHeight: '60vh', // Keep the image size constrained to the step height
                        maxWidth: '100%',
                        objectFit: 'contain',
                        transform: `rotate(${rotation}deg) scaleX(${flippedHorizontal ? -1 : 1}) scaleY(${flippedVertical ? -1 : 1})`,
                        transformOrigin: 'center center',
                      }}
                      onLoad={onCropImageLoad}
                      draggable={false}
                    />
                  </ReactCrop>
                </div>
              </div>

              {/* Controls */}
              <div className="px-4 py-3 border-t bg-background space-y-2">
                <div className="flex items-center justify-between">
                  {ratioLocked ? (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/40 rounded-full px-3 py-1.5">
                      <Lock size={12} />
                      <span>
                        Ratio locked to{' '}
                        <span className="font-semibold text-foreground">
                          {initialAspectRatio ? getRatioLabel(initialAspectRatio) : '1:1'}
                        </span>
                      </span>
                    </div>
                  ) : (
                    <div className="flex gap-1 flex-wrap">
                      {aspectOptions.map(opt => (
                        <Button
                          key={opt.label}
                          variant={cropAspect === opt.value ? 'default' : 'ghost'}
                          size="sm"
                          className="text-xs h-8 px-3 gap-1.5"
                          onClick={() => handleSelectAspect(opt.value)}
                        >
                          {opt.icon}
                          {opt.label}
                        </Button>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => setRotation(r => (r - 90) % 360)}
                    >
                      <RotateCcw size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => setFlippedHorizontal(f => !f)}
                    >
                      <FlipHorizontal size={16} />
                    </Button>
                  </div>
                </div>

                {/* Zoom slider */}
                <div className="flex items-center gap-2">
                  <ZoomOut size={14} className="text-muted-foreground shrink-0" />
                  <Slider
                    min={1} // Range updated to 1-3 for CSS scale
                    max={3}
                    step={0.1}
                    value={[zoom]}
                    onValueChange={v => setZoom(v[0])}
                    className="flex-1"
                  />
                  <ZoomIn size={14} className="text-muted-foreground shrink-0" />
                </div>
              </div>
            </div>
          )}

          {/* ── Step 2: Filter ── */}
          {step === 'filter' && (
            <div>
              <div
                className="bg-black flex items-center justify-center"
                style={{ maxHeight: '50vh' }}
              >
                <img ref={imageRef} src={previewSrc} alt="Preview" className="hidden" />
                <canvas ref={canvasRef} className="max-w-full max-h-[50vh] object-contain" />
              </div>
              <div className="px-3 py-4 border-t bg-background">
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  {filterOptions.map((filter, index) => (
                    <button
                      key={filter.name}
                      className={`flex flex-col items-center gap-1.5 min-w-[64px] transition-opacity ${
                        selectedFilter === index ? 'opacity-100' : 'opacity-60 hover:opacity-80'
                      }`}
                      onClick={() => setSelectedFilter(index)}
                    >
                      <div
                        className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                          selectedFilter === index ? 'border-primary' : 'border-transparent'
                        }`}
                      >
                        <img
                          src={previewSrc}
                          alt={filter.name}
                          className={`w-full h-full object-cover ${filter.class}`}
                        />
                      </div>
                      <span
                        className={`text-[10px] font-medium ${selectedFilter === index ? 'text-primary' : 'text-muted-foreground'}`}
                      >
                        {filter.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Step 3: Adjust ── */}
          {step === 'adjust' && (
            <div>
              <div
                className="bg-black flex items-center justify-center"
                style={{ maxHeight: '45vh' }}
              >
                <img ref={imageRef} src={previewSrc} alt="Preview" className="hidden" />
                <canvas ref={canvasRef} className="max-w-full max-h-[45vh] object-contain" />
              </div>
              <div className="px-4 py-4 border-t bg-background space-y-4">
                {[
                  {
                    icon: <Sun size={14} />,
                    label: 'Brightness',
                    value: brightness,
                    onChange: setBrightness,
                    min: 0,
                    max: 200,
                    display: brightness - 100,
                  },
                  {
                    icon: <Contrast size={14} />,
                    label: 'Contrast',
                    value: contrast,
                    onChange: setContrast,
                    min: 0,
                    max: 200,
                    display: contrast - 100,
                  },
                  {
                    icon: <Droplets size={14} />,
                    label: 'Saturation',
                    value: saturation,
                    onChange: setSaturation,
                    min: 0,
                    max: 200,
                    display: saturation - 100,
                  },
                  {
                    icon: <Thermometer size={14} />,
                    label: 'Warmth',
                    value: warmth,
                    onChange: setWarmth,
                    min: -30,
                    max: 30,
                    display: warmth,
                  },
                  {
                    icon: <Sparkles size={14} />,
                    label: 'Sharpen',
                    value: sharpness,
                    onChange: setSharpness,
                    min: 0,
                    max: 100,
                    display: sharpness,
                  },
                ].map(({ icon, label, value, onChange, min, max, display }) => (
                  <div key={label} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">{icon}</span>
                      <Label className="text-xs font-medium flex-1">{label}</Label>
                      <span className="text-xs text-muted-foreground w-8 text-right">
                        {display}
                      </span>
                    </div>
                    <Slider
                      min={min}
                      max={max}
                      step={1}
                      value={[value]}
                      onValueChange={v => onChange(v[0])}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
