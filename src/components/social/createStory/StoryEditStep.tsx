import { buildFilterStyle, EditTool, StickerOverlay, TextOverlay } from '@/types/story';
import React, { useRef, useCallback } from 'react';
import StoryCanvas from './Storycanvas';
import StoryToolbar from './Storytoolbar';

interface StoryEditStepProps {
  mediaSrc: string;
  mediaType: 'image' | 'video';

  // Overlays
  textOverlays: TextOverlay[];
  stickerOverlays: StickerOverlay[];
  onTextOverlaysChange: (overlays: TextOverlay[]) => void;
  onStickerOverlaysChange: (overlays: StickerOverlay[]) => void;

  // Tools
  activeTool: EditTool;
  onToolChange: (tool: EditTool) => void;

  // Filters & Adjustments
  selectedFilter: number;
  brightness: number;
  contrastVal: number;
  saturation: number;
  warmth: number;
  onFilterChange: (index: number) => void;
  onBrightnessChange: (v: number) => void;
  onContrastChange: (v: number) => void;
  onSaturationChange: (v: number) => void;
  onWarmthChange: (v: number) => void;
  drawColor: string;
  drawSize: number;
  onDrawColorChange: (color: string) => void;
  onDrawSizeChange: (size: number) => void;
  onBack: () => void;
  onNext: (drawingDataUrl: string | null) => void;
}

function compressDrawCanvas(canvas: HTMLCanvasElement): string | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = imageData;

  // Count drawn pixels (non-zero alpha)
  let drawnPixels = 0;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] !== 0) drawnPixels++;
  }

  // Nothing meaningful drawn — skip entirely
  const totalPixels = canvas.width * canvas.height;
  if (drawnPixels === 0 || drawnPixels / totalPixels < 0.0005) return null;

  // Quarter resolution: 270×480 — adequate for overlay rendering
  const targetW = 270;
  const targetH = Math.round((canvas.height / canvas.width) * targetW); // 480

  const offscreen = document.createElement('canvas');
  offscreen.width = targetW;
  offscreen.height = targetH;

  const offCtx = offscreen.getContext('2d');
  if (!offCtx) return null;

  offCtx.drawImage(canvas, 0, 0, targetW, targetH);

  // WebP @ 40% (best compression), JPEG @ 40% fallback for Safari
  let dataUrl = offscreen.toDataURL('image/webp', 0.4);
  if (!dataUrl.startsWith('data:image/webp')) {
    dataUrl = offscreen.toDataURL('image/jpeg', 0.4);
  }

  // Hard guard: > 200 KB base64 (~150 KB binary) → re-export at 20%
  // base64 length × 0.75 ≈ binary bytes
  const approxBytes = dataUrl.length * 0.75;
  if (approxBytes > 200 * 1024) {
    dataUrl = offscreen.toDataURL('image/webp', 0.2);
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = offscreen.toDataURL('image/jpeg', 0.2);
    }
  }

  return dataUrl;
}

export default function StoryEditStep({
  mediaSrc,
  mediaType,
  textOverlays,
  stickerOverlays,
  onTextOverlaysChange,
  onStickerOverlaysChange,
  activeTool,
  onToolChange,
  selectedFilter,
  brightness,
  contrastVal,
  saturation,
  warmth,
  onFilterChange,
  onBrightnessChange,
  onContrastChange,
  onSaturationChange,
  onWarmthChange,
  drawColor,
  drawSize,
  onDrawColorChange,
  onDrawSizeChange,
  onBack,
  onNext,
}: StoryEditStepProps) {
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);

  const filterStyle = buildFilterStyle(selectedFilter, brightness, contrastVal, saturation, warmth);

  const clearDrawing = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
  };

  /** Compress + capture the canvas, then advance to share step */
  const handleNext = useCallback(() => {
    const canvas = drawCanvasRef.current;
    const drawingDataUrl = canvas ? compressDrawCanvas(canvas) : null;
    onNext(drawingDataUrl);
  }, [onNext]);

  return (
    <div className="min-h-screen  flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <button
          onClick={onBack}
          className="p-2 hover:bg-muted rounded-lg transition-colors"
          aria-label="Back"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
        <span className="font-semibold">Share Story</span>
        <button
          onClick={handleNext}
          className="px-4 py-1.5 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors"
        >
          Next
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 flex flex-col md:flex-row  relative">
        {/* Canvas */}
        <div className="flex-1 flex items-center justify-center bg-muted/20 p-4 md:sticky md:top-[57px] md:h-[calc(100vh-57px)] ">
          <StoryCanvas
            mediaSrc={mediaSrc}
            mediaType={mediaType}
            filterStyle={filterStyle}
            textOverlays={textOverlays}
            stickerOverlays={stickerOverlays}
            onTextOverlaysChange={onTextOverlaysChange}
            onStickerOverlaysChange={onStickerOverlaysChange}
            drawCanvasRef={drawCanvasRef}
            activeTool={activeTool}
            drawColor={drawColor}
            drawSize={drawSize}
          />
        </div>

        {/* Toolbar */}
        <StoryToolbar
          activeTool={activeTool}
          onToolChange={onToolChange}
          mediaSrc={mediaSrc}
          textOverlays={textOverlays}
          onTextOverlaysChange={onTextOverlaysChange}
          stickerOverlays={stickerOverlays}
          onStickerOverlaysChange={onStickerOverlaysChange}
          selectedFilter={selectedFilter}
          onFilterChange={onFilterChange}
          brightness={brightness}
          contrastVal={contrastVal}
          saturation={saturation}
          warmth={warmth}
          onBrightnessChange={onBrightnessChange}
          onContrastChange={onContrastChange}
          onSaturationChange={onSaturationChange}
          onWarmthChange={onWarmthChange}
          drawColor={drawColor}
          drawSize={drawSize}
          onDrawColorChange={onDrawColorChange}
          onDrawSizeChange={onDrawSizeChange}
          onClearDrawing={clearDrawing}
        />
      </div>
    </div>
  );
}
