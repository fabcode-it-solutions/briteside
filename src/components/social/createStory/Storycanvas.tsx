/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useRef, useCallback, useState, useEffect, useMemo } from 'react';
import StickerWidget from './StickerWidget';
import { StickerOverlay, TextOverlay } from '@/types/story';

// ─── Types ────────────────────────────────────────────────────────────────────

interface StoryCanvasProps {
  mediaSrc: string;
  mediaType: 'image' | 'video';
  filterStyle: string;
  textOverlays: TextOverlay[];
  stickerOverlays: StickerOverlay[];
  onTextOverlaysChange: (overlays: TextOverlay[]) => void;
  onStickerOverlaysChange: (overlays: StickerOverlay[]) => void;
  drawCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  activeTool: string;
  drawColor: string;
  drawSize: number;
  readonly?: boolean;
}

// Snap threshold in percentage units
const SNAP_THRESHOLD = 2.5;

// Delete zone: bottom 14% of canvas
const DELETE_ZONE_TOP = 86;

// Resize cursor map
const RESIZE_CURSORS: Record<string, string> = {
  'top-left': 'nwse-resize',
  'top-right': 'nesw-resize',
  'bottom-left': 'nesw-resize',
  'bottom-right': 'nwse-resize',
  left: 'ew-resize',
  right: 'ew-resize',
  top: 'ns-resize',
  bottom: 'ns-resize',
};

// ─── Snap helper ──────────────────────────────────────────────────────────────

function snapCoord(val: number, guides: number[]): { snapped: number; activeGuide: number | null } {
  for (const g of guides) {
    if (Math.abs(val - g) <= SNAP_THRESHOLD) return { snapped: g, activeGuide: g };
  }
  return { snapped: val, activeGuide: null };
}

// ─── Pointer helpers (unified mouse + touch) ──────────────────────────────────

function getPointerPos(e: MouseEvent | TouchEvent, rect: DOMRect) {
  if ('touches' in e) {
    const t = e.touches[0] ?? e.changedTouches[0];
    return {
      clientX: t.clientX,
      clientY: t.clientY,
      x: ((t.clientX - rect.left) / rect.width) * 100,
      y: ((t.clientY - rect.top) / rect.height) * 100,
    };
  }
  return {
    clientX: e.clientX,
    clientY: e.clientY,
    x: ((e.clientX - rect.left) / rect.width) * 100,
    y: ((e.clientY - rect.top) / rect.height) * 100,
  };
}

function getTwoTouchDistance(e: TouchEvent) {
  if (e.touches.length < 2) return null;
  const dx = e.touches[0].clientX - e.touches[1].clientX;
  const dy = e.touches[0].clientY - e.touches[1].clientY;
  return Math.sqrt(dx * dx + dy * dy);
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function StoryCanvas({
  mediaSrc,
  mediaType,
  filterStyle,
  textOverlays,
  stickerOverlays,
  onTextOverlaysChange,
  onStickerOverlaysChange,
  drawCanvasRef,
  activeTool,
  drawColor,
  drawSize,
  readonly = false,
}: StoryCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [canvasWidth, setCanvasWidth] = useState(0);

  // Measure container for scalePx calculation
  useEffect(() => {
    const update = () => {
      if (canvasRef.current) setCanvasWidth(canvasRef.current.offsetWidth);
    };
    update();
    const ro = new ResizeObserver(update);
    if (canvasRef.current) ro.observe(canvasRef.current);
    return () => ro.disconnect();
  }, []);

  // ── Drag state ────────────────────────────────────────────────────────────
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragOffset = useRef({ dx: 0, dy: 0 }); // offset from item center to pointer

  // ── Text resize state ─────────────────────────────────────────────────────
  const [resizingId, setResizingId] = useState<string | null>(null);
  const [resizeEdge, setResizeEdge] = useState<string | null>(null);
  const resizeStart = useRef({ x: 0, y: 0, width: 0, height: 0, overlayX: 0, overlayY: 0 });

  // ── Sticker pinch-resize state ────────────────────────────────────────────
  const [resizingStickerId, setResizingStickerId] = useState<string | null>(null);
  const stickerResizeStart = useRef({ size: 0, centerX: 0, centerY: 0, initialDist: 1 });

  // ── Delete zone ───────────────────────────────────────────────────────────
  const [deleteZoneActive, setDeleteZoneActive] = useState(false); // glows when item over zone
  const [showDeleteZone, setShowDeleteZone] = useState(false); // visible while dragging

  // ── Snap guides ───────────────────────────────────────────────────────────
  const [snapX, setSnapX] = useState<number | null>(null);
  const [snapY, setSnapY] = useState<number | null>(null);

  // ── Drawing state ─────────────────────────────────────────────────────────
  const [isDrawing, setIsDrawing] = useState(false);

  // ── Selected overlay (mobile tap-select) ─────────────────────────────────
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Snap guide values (center + rule-of-thirds)
  const xGuides = useMemo(() => [50, 33.3, 66.6], []);
  const yGuides = useMemo(() => [50, 33.3, 66.6], []);

  const toScalePx = (size: number) => (canvasWidth / 5) * (size / 50);

  // ─── Global pointer move/up (attached to window for smooth drag outside canvas)

  const handlePointerMove = useCallback(
    (e: MouseEvent | TouchEvent) => {
      const el = canvasRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ptr = getPointerPos(e, rect);

      // Pinch-to-resize sticker
      if (resizingStickerId && 'touches' in e) {
        const dist = getTwoTouchDistance(e as TouchEvent);
        if (dist !== null) {
          const scale = dist / stickerResizeStart.current.initialDist;
          const newSz = Math.max(15, Math.min(200, stickerResizeStart.current.size * scale));
          onStickerOverlaysChange(
            stickerOverlays.map(s => (s.id === resizingStickerId ? { ...s, size: newSz } : s))
          );
        }
        return;
      }

      // Mouse-based sticker resize (corner handle)
      if (resizingStickerId) {
        const { centerX, centerY, size, initialDist } = stickerResizeStart.current;
        const dx = (e as MouseEvent).clientX - centerX;
        const dy = (e as MouseEvent).clientY - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const scale = dist / initialDist;
        const newSz = Math.max(15, Math.min(200, size * scale));
        onStickerOverlaysChange(
          stickerOverlays.map(s => (s.id === resizingStickerId ? { ...s, size: newSz } : s))
        );
        return;
      }

      // Text resize
      if (resizingId) {
        const dx = ((ptr.clientX - resizeStart.current.x) / rect.width) * 100;
        const dy = ((ptr.clientY - resizeStart.current.y) / rect.height) * 100;
        onTextOverlaysChange(
          textOverlays.map(t => {
            if (t.id !== resizingId) return t;
            let w = resizeStart.current.width,
              h = resizeStart.current.height;
            let x = resizeStart.current.overlayX,
              y = resizeStart.current.overlayY;
            if (resizeEdge?.includes('right')) w = Math.max(15, resizeStart.current.width + dx);
            if (resizeEdge?.includes('left')) {
              w = Math.max(15, resizeStart.current.width - dx);
              x = resizeStart.current.overlayX + dx / 2;
            }
            if (resizeEdge?.includes('bottom')) h = Math.max(8, resizeStart.current.height + dy);
            if (resizeEdge?.includes('top')) {
              h = Math.max(8, resizeStart.current.height - dy);
              y = resizeStart.current.overlayY + dy / 2;
            }
            return { ...t, width: w, height: h, x, y };
          })
        );
        return;
      }

      if (!draggingId) return;

      // Compute new position with offset
      let rawX = ptr.x + dragOffset.current.dx;
      let rawY = ptr.y + dragOffset.current.dy;

      // Clamp to safe boundary [2, 98]
      rawX = Math.max(2, Math.min(98, rawX));
      rawY = Math.max(2, Math.min(98, rawY));

      // Snap
      const { snapped: sx, activeGuide: agX } = snapCoord(rawX, xGuides);
      const { snapped: sy, activeGuide: agY } = snapCoord(rawY, yGuides);
      setSnapX(agX);
      setSnapY(agY);

      const x = sx,
        y = sy;

      // Delete zone detection
      const inZone = y > DELETE_ZONE_TOP;
      setDeleteZoneActive(inZone);

      onTextOverlaysChange(textOverlays.map(t => (t.id === draggingId ? { ...t, x, y } : t)));
      onStickerOverlaysChange(stickerOverlays.map(s => (s.id === draggingId ? { ...s, x, y } : s)));
    },
    [
      draggingId,
      resizingId,
      resizingStickerId,
      resizeEdge,
      textOverlays,
      stickerOverlays,
      onTextOverlaysChange,
      onStickerOverlaysChange,
      xGuides,
      yGuides,
    ]
  );

  const handlePointerUp = useCallback(
    (e: MouseEvent | TouchEvent) => {
      // Delete if in zone
      if (draggingId && deleteZoneActive) {
        onTextOverlaysChange(textOverlays.filter(t => t.id !== draggingId));
        onStickerOverlaysChange(stickerOverlays.filter(s => s.id !== draggingId));
      }

      setDraggingId(null);
      setResizingId(null);
      setResizeEdge(null);
      setResizingStickerId(null);
      setDeleteZoneActive(false);
      setShowDeleteZone(false);
      setSnapX(null);
      setSnapY(null);
    },
    [
      draggingId,
      deleteZoneActive,
      textOverlays,
      stickerOverlays,
      onTextOverlaysChange,
      onStickerOverlaysChange,
    ]
  );

  // Attach to window so drag works outside canvas bounds
  useEffect(() => {
    if (readonly) return;
    window.addEventListener('mousemove', handlePointerMove);
    window.addEventListener('mouseup', handlePointerUp);
    window.addEventListener('touchmove', handlePointerMove, { passive: false });
    window.addEventListener('touchend', handlePointerUp);
    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
    };
  }, [readonly, handlePointerMove, handlePointerUp]);

  // ─── Drag start helpers ───────────────────────────────────────────────────

  const startDrag = (
    id: string,
    itemX: number,
    itemY: number,
    e: React.MouseEvent | React.TouchEvent
  ) => {
    if (readonly) return;
    e.preventDefault();
    e.stopPropagation();

    const el = canvasRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();

    let ptrX: number, ptrY: number;
    if ('touches' in e) {
      const t = e.touches[0];
      ptrX = ((t.clientX - rect.left) / rect.width) * 100;
      ptrY = ((t.clientY - rect.top) / rect.height) * 100;
    } else {
      ptrX = ((e.clientX - rect.left) / rect.width) * 100;
      ptrY = ((e.clientY - rect.top) / rect.height) * 100;
    }

    dragOffset.current = { dx: itemX - ptrX, dy: itemY - ptrY };
    setDraggingId(id);
    setShowDeleteZone(true);
    setSelectedId(id);
  };

  // ─── Sticker resize start (mouse corner handle) ───────────────────────────

  const handleStickerResizeMouseDown = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const sticker = stickerOverlays.find(s => s.id === id);
    if (!sticker || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const cx = rect.left + (sticker.x / 100) * rect.width;
    const cy = rect.top + (sticker.y / 100) * rect.height;
    const dx = e.clientX - cx,
      dy = e.clientY - cy;
    setResizingStickerId(id);
    stickerResizeStart.current = {
      size: sticker.size,
      centerX: cx,
      centerY: cy,
      initialDist: Math.max(1, Math.sqrt(dx * dx + dy * dy)),
    };
  };

  // ─── Sticker pinch-resize start ───────────────────────────────────────────

  const handleStickerTouchStart = (id: string, e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      // Pinch
      e.preventDefault();
      e.stopPropagation();
      const sticker = stickerOverlays.find(s => s.id === id);
      if (!sticker) return;
      const dist = getTwoTouchDistance(e.nativeEvent as TouchEvent) ?? 1;
      setResizingStickerId(id);
      stickerResizeStart.current = {
        size: sticker.size,
        centerX: 0,
        centerY: 0,
        initialDist: dist,
      };
    } else {
      startDrag(
        id,
        stickerOverlays.find(s => s.id === id)?.x ?? 50,
        stickerOverlays.find(s => s.id === id)?.y ?? 50,
        e
      );
    }
  };

  // ─── Text resize start ────────────────────────────────────────────────────

  const handleResizeMouseDown = (id: string, edge: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const overlay = textOverlays.find(t => t.id === id);
    if (!overlay) return;
    setResizingId(id);
    setResizeEdge(edge);
    resizeStart.current = {
      x: e.clientX,
      y: e.clientY,
      width: overlay.width,
      height: overlay.height,
      overlayX: overlay.x,
      overlayY: overlay.y,
    };
  };

  // ─── Drawing handlers (pass-through unchanged) ────────────────────────────

  const startDrawing = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = drawCanvasRef.current;
      if (!canvas || activeTool !== 'draw') return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      setIsDrawing(true);
      const rect = canvas.getBoundingClientRect();
      ctx.beginPath();
      ctx.moveTo(
        (e.clientX - rect.left) * (canvas.width / rect.width),
        (e.clientY - rect.top) * (canvas.height / rect.height)
      );
      ctx.strokeStyle = drawColor;
      ctx.lineWidth = drawSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    },
    [activeTool, drawColor, drawSize, drawCanvasRef]
  );

  const drawOnCanvas = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isDrawing) return;
      const canvas = drawCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const rect = canvas.getBoundingClientRect();
      ctx.lineTo(
        (e.clientX - rect.left) * (canvas.width / rect.width),
        (e.clientY - rect.top) * (canvas.height / rect.height)
      );
      ctx.stroke();
    },
    [isDrawing, drawCanvasRef]
  );

  const stopDrawing = useCallback(() => setIsDrawing(false), []);

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div
      ref={canvasRef}
      className="relative bg-black rounded-2xl overflow-hidden shadow-2xl select-none"
      style={{ aspectRatio: '9/16', maxHeight: '72vh', width: 'auto' }}
      // Prevent default on touch so the browser doesn't scroll while dragging
      onTouchStart={e => {
        if (draggingId || resizingStickerId) e.preventDefault();
      }}
    >
      {/* ── Media ── */}
      {mediaType === 'video' ? (
        <video
          src={mediaSrc}
          className="w-full h-full object-cover"
          style={{ filter: filterStyle }}
          autoPlay
          muted
          loop
          playsInline
        />
      ) : (
        <img
          src={mediaSrc}
          alt="Story"
          className="w-full h-full object-cover"
          style={{ filter: filterStyle }}
        />
      )}

      {/* ── Drawing canvas ── */}
      <canvas
        ref={drawCanvasRef}
        width={1080}
        height={1920}
        className={`absolute inset-0 w-full h-full ${
          !readonly && activeTool === 'draw' ? 'cursor-crosshair z-20' : 'pointer-events-none z-10'
        }`}
        onMouseDown={!readonly ? startDrawing : undefined}
        onMouseMove={!readonly ? drawOnCanvas : undefined}
        onMouseUp={!readonly ? stopDrawing : undefined}
        onMouseLeave={!readonly ? stopDrawing : undefined}
      />

      {/* ── Snap guides ── */}
      {!readonly && snapX !== null && (
        <div
          className="absolute top-0 bottom-0 pointer-events-none z-50"
          style={{
            left: `${snapX}%`,
            width: '1px',
            background: 'rgba(255, 220, 0, 0.85)',
            boxShadow: '0 0 6px rgba(255, 220, 0, 0.6)',
          }}
        />
      )}
      {!readonly && snapY !== null && (
        <div
          className="absolute left-0 right-0 pointer-events-none z-50"
          style={{
            top: `${snapY}%`,
            height: '1px',
            background: 'rgba(255, 220, 0, 0.85)',
            boxShadow: '0 0 6px rgba(255, 220, 0, 0.6)',
          }}
        />
      )}

      {/* ── Text overlays ── */}
      {textOverlays.map(overlay => (
        <div
          key={overlay.id}
          className={`absolute z-30 group ${!readonly ? 'cursor-move' : ''}`}
          style={{
            left: `${overlay.x}%`,
            top: `${overlay.y}%`,
            width: `${overlay.width}%`,
            height: `${overlay.height}%`,
            transform: 'translate(-50%, -50%)',
            outline:
              !readonly && selectedId === overlay.id ? '2px dashed rgba(255,255,255,0.7)' : 'none',
            borderRadius: '4px',
          }}
          onMouseDown={e => startDrag(overlay.id, overlay.x, overlay.y, e)}
          onTouchStart={e => startDrag(overlay.id, overlay.x, overlay.y, e)}
        >
          <div
            className="w-full h-full flex items-center justify-center overflow-hidden"
            style={{
              fontSize: `${overlay.fontSize}px`,
              color: overlay.color,
              fontFamily: overlay.fontFamily,
              fontWeight: overlay.fontWeight,
              fontStyle: overlay.fontStyle,
              textAlign: overlay.textAlign as React.CSSProperties['textAlign'],
              backgroundColor: overlay.bgColor || 'transparent',
              padding: overlay.bgColor ? '4px 12px' : '4px',
              borderRadius: overlay.bgColor ? '6px' : '0',
              textShadow: !overlay.bgColor ? '0 1px 4px rgba(0,0,0,0.7)' : 'none',
              wordBreak: 'break-word',
            }}
          >
            {overlay.text}
          </div>

          {!readonly && (
            <>
              {/* Delete button */}
              <button
                className="absolute -top-3 -right-3 w-5 h-5 bg-red-500  text-primary dark:text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-40 text-[10px] shadow-md"
                onClick={e => {
                  e.stopPropagation();
                  onTextOverlaysChange(textOverlays.filter(t => t.id !== overlay.id));
                }}
              >
                ✕
              </button>

              {/* Resize handles (8-edge) */}
              {Object.keys(RESIZE_CURSORS).map(edge => {
                const s: React.CSSProperties = {};
                if (edge.includes('top')) s.top = '-4px';
                if (edge.includes('bottom')) s.bottom = '-4px';
                if (edge.includes('left')) s.left = '-4px';
                if (edge.includes('right')) s.right = '-4px';
                if (edge === 'left' || edge === 'right') {
                  s.top = '50%';
                  s.transform = 'translateY(-50%)';
                }
                if (edge === 'top' || edge === 'bottom') {
                  s.left = '50%';
                  s.transform = 'translateX(-50%)';
                }
                return (
                  <div
                    key={edge}
                    className={`absolute ${edge.includes('-') ? 'w-3 h-3' : 'w-2.5 h-2.5'} bg-white border border-gray-300 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-40 shadow-sm`}
                    style={{ ...s, cursor: RESIZE_CURSORS[edge] }}
                    onMouseDown={e => handleResizeMouseDown(overlay.id, edge, e)}
                  />
                );
              })}
            </>
          )}
        </div>
      ))}

      {/* ── Sticker overlays ── */}
      {stickerOverlays.map(sticker => {
        const scalePx = toScalePx(sticker.size);
        const isSelected = selectedId === sticker.id;

        return (
          <div
            key={sticker.id}
            className={`absolute z-30 ${!readonly ? 'cursor-move' : ''}`}
            style={{
              left: `${sticker.x}%`,
              top: `${sticker.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            onMouseDown={e => startDrag(sticker.id, sticker.x, sticker.y, e)}
            onTouchStart={e => handleStickerTouchStart(sticker.id, e)}
          >
            {/* Selection ring */}
            {!readonly && isSelected && (
              <div
                className="absolute inset-0 rounded-xl pointer-events-none"
                style={{
                  outline: '2px dashed rgba(255,255,255,0.8)',
                  outlineOffset: '6px',
                  borderRadius: '8px',
                }}
              />
            )}

            <StickerWidget
              sticker={sticker}
              scalePx={canvasWidth > 0 ? scalePx : sticker.size}
              isViewer={false}
              isOwner={false}
              storyId={undefined}
              polls={null}
              pollData={null}
            />

            {!readonly && (
              <>
                {/* Delete on hover */}
                <button
                  className="absolute -top-3 -right-3 w-5 h-5 bg-red-500  text-primary dark:text-white rounded-full flex items-center justify-center z-40 text-[10px] shadow-md opacity-0 hover:opacity-100 transition-opacity"
                  style={{ pointerEvents: 'auto' }}
                  onClick={e => {
                    e.stopPropagation();
                    onStickerOverlaysChange(stickerOverlays.filter(s => s.id !== sticker.id));
                  }}
                >
                  ✕
                </button>

                {/* Scale handle (bottom-right corner) */}
                <div
                  className="absolute -bottom-2 -right-2 w-4 h-4 bg-white border-2 border-primary rounded-full cursor-nwse-resize z-40 shadow"
                  onMouseDown={e => handleStickerResizeMouseDown(sticker.id, e)}
                  onTouchStart={e => {
                    // Pinch handled by parent; single-touch falls through to drag
                    e.stopPropagation();
                  }}
                />
              </>
            )}
          </div>
        );
      })}

      {/* ── Delete zone (shown while dragging) ── */}
      {!readonly && showDeleteZone && (
        <div
          className="absolute bottom-0 left-0 right-0 flex flex-col items-center justify-center z-50 pointer-events-none transition-all duration-200"
          style={{
            height: `${100 - DELETE_ZONE_TOP}%`,
            background: deleteZoneActive
              ? 'linear-gradient(to top, rgba(239,68,68,0.85), rgba(239,68,68,0.45))'
              : 'linear-gradient(to top, rgba(0,0,0,0.55), transparent)',
            backdropFilter: 'blur(4px)',
          }}
        >
          <div
            className="flex flex-col items-center gap-1 transition-transform duration-200"
            style={{ transform: deleteZoneActive ? 'scale(1.25)' : 'scale(1)' }}
          >
            {/* Trash icon */}
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke={deleteZoneActive ? '#fff' : 'rgba(255,255,255,0.7)'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
            <span
              className="text-[10px] font-semibold tracking-wide"
              style={{ color: deleteZoneActive ? '#fff' : 'rgba(255,255,255,0.7)' }}
            >
              {deleteZoneActive ? 'Release to delete' : 'Drag here to delete'}
            </span>
          </div>
        </div>
      )}

      {/* ── Tap outside to deselect ── */}
      {!readonly && selectedId && (
        <div
          className="absolute inset-0 z-20"
          style={{ pointerEvents: draggingId ? 'none' : 'auto', background: 'transparent' }}
          onClick={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
