import {
  EditTool,
  FILTER_OPTIONS,
  FONT_OPTIONS,
  getDefaultStickerData,
  REACTION_EMOJI_CATEGORIES,
  STICKER_LIST,
  StickerOverlay,
  TextOverlay,
} from '@/types/story';
import React, { useState, useCallback } from 'react';
import {
  Bold,
  Italic,
  Plus,
  Trash2,
  X,
  RotateCcw,
  Type,
  Sticker,
  SmilePlus,
  PenTool,
  Palette,
  Sun,
  Sparkles,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Contrast,
  Droplets,
  Thermometer,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Slider } from '@/components/ui/Slider';
import { LocationPickerModal } from '../chat/LocationPickerModal';

interface StoryToolbarProps {
  activeTool: EditTool;
  onToolChange: (tool: EditTool) => void;
  mediaSrc: string;

  textOverlays: TextOverlay[];
  onTextOverlaysChange: (overlays: TextOverlay[]) => void;

  stickerOverlays: StickerOverlay[];
  onStickerOverlaysChange: (overlays: StickerOverlay[]) => void;

  selectedFilter: number;
  onFilterChange: (index: number) => void;

  brightness: number;
  contrastVal: number;
  saturation: number;
  warmth: number;
  onBrightnessChange: (v: number) => void;
  onContrastChange: (v: number) => void;
  onSaturationChange: (v: number) => void;
  onWarmthChange: (v: number) => void;

  drawColor: string;
  drawSize: number;
  onDrawColorChange: (color: string) => void;
  onDrawSizeChange: (size: number) => void;
  onClearDrawing: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────

const TOOLS: { tool: EditTool; Icon: React.ElementType; label: string }[] = [
  { tool: 'text', Icon: Type, label: 'Text' },
  { tool: 'stickers', Icon: Sticker, label: 'Stickers' },
  { tool: 'reactions', Icon: SmilePlus, label: 'Reactions' },
  { tool: 'draw', Icon: PenTool, label: 'Draw' },
  { tool: 'filters', Icon: Palette, label: 'Filters' },
  { tool: 'adjust', Icon: Sun, label: 'Adjust' },
];

const DRAW_COLORS = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#ffffff',
  '#000000',
];

const SLIDER_EMOJIS = ['❤️', '😍', '🔥', '😂', '😢', '😡', '👏', '🤯', '💯', '🎉', '⭐', '🙏'];
const QUIZ_FALLBACK = ['A', 'B', 'C', 'D'];

// ── Weather helpers (unchanged) ───────────────────────────────────────────────

function wmoToDescription(code: number): string {
  if (code === 0) return 'clear sky';
  if (code <= 3) return 'partly cloudy';
  if (code <= 49) return 'foggy';
  if (code <= 69) return 'drizzle / rain';
  if (code <= 79) return 'snow';
  if (code <= 99) return 'thunderstorm';
  return 'overcast';
}

function wmoToEmoji(code: number): string {
  if (code === 0) return '☀️';
  if (code <= 3) return '⛅';
  if (code <= 49) return '🌫️';
  if (code <= 69) return '🌧️';
  if (code <= 79) return '❄️';
  if (code <= 99) return '⛈️';
  return '☁️';
}

async function fetchWeatherData(
  lat: number,
  lon: number,
  city: string
): Promise<Record<string, string>> {
  const res = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current_weather=true&hourly=relativehumidity_2m,apparent_temperature,windspeed_10m&timezone=auto`
  );
  const data = await res.json();
  const cw = data.current_weather;
  const hourly = data.hourly;
  const nowHour = new Date().toISOString().slice(0, 13);
  const idx = Math.max(
    0,
    (hourly.time as string[]).findIndex((t: string) => t.startsWith(nowHour))
  );

  return {
    temp: `${Math.round(cw.temperature)}`,
    feels: `${Math.round(hourly.apparent_temperature?.[idx] ?? cw.temperature)}`,
    humidity: `${hourly.relativehumidity_2m?.[idx] ?? '--'}`,
    wind: `${Math.round(cw.windspeed)}`,
    description: wmoToDescription(cw.weathercode),
    emoji: wmoToEmoji(cw.weathercode),
    city,
    unit: '°C',
  };
}

// ─────────────────────────────────────────────────────────────────────────────

export default function StoryToolbar({
  activeTool,
  onToolChange,
  mediaSrc,
  textOverlays,
  onTextOverlaysChange,
  stickerOverlays,
  onStickerOverlaysChange,
  selectedFilter,
  onFilterChange,
  brightness,
  contrastVal,
  saturation,
  warmth,
  onBrightnessChange,
  onContrastChange,
  onSaturationChange,
  onWarmthChange,
  drawColor,
  drawSize,
  onDrawColorChange,
  onDrawSizeChange,
  onClearDrawing,
}: StoryToolbarProps) {
  const [newText, setNewText] = useState('');
  const [reactionCategory, setReactionCategory] = useState('Smileys');
  const [geoLoading, setGeoLoading] = useState<string | null>(null);

  // ── Location picker modal state ───────────────────────────────────────────
  const [locationModalOpen, setLocationModalOpen] = useState(false);

  const toggleTool = (tool: EditTool) => onToolChange(activeTool === tool ? 'none' : tool);
  const isVideo = /\.(mp4|webm|ogg|mov)$/i.test(mediaSrc);
  console.log(mediaSrc, 'mediaSrc');
  // ── Text helpers ────────────────────────────────────────────────────────────
  const addTextOverlay = () => {
    if (!newText.trim()) return;
    const overlay: TextOverlay = {
      id: Date.now().toString(),
      text: newText,
      x: 50,
      y: 50,
      width: 60,
      height: 15,
      fontSize: 24,
      color: '#ffffff',
      fontFamily: 'sans-serif',
      fontWeight: 'bold',
      fontStyle: 'normal',
      textAlign: 'center',
      bgColor: null,
    };
    onTextOverlaysChange([...textOverlays, overlay]);
    setNewText('');
  };

  const removeTextOverlay = (id: string) =>
    onTextOverlaysChange(textOverlays.filter(t => t.id !== id));

  const patchText = (id: string, patch: Partial<TextOverlay>) =>
    onTextOverlaysChange(textOverlays.map(t => (t.id === id ? { ...t, ...patch } : t)));

  // ── Sticker helpers ─────────────────────────────────────────────────────────
  const addSticker = useCallback(
    async (emoji: string, name: string) => {
      // ── Location: open map picker instead of auto-fetching ──
      if (name === 'Location') {
        setLocationModalOpen(true);
        return;
      }

      // ── Weather: still uses geolocation auto-fetch ──
      if (name === 'Weather') {
        setGeoLoading('Weather');
        try {
          const pos = await new Promise<GeolocationPosition>((res, rej) =>
            navigator.geolocation.getCurrentPosition(res, rej, {
              enableHighAccuracy: true,
              timeout: 8000,
            })
          );
          const { latitude: lat, longitude: lon } = pos.coords;

          // Reverse geocode for city name
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
          );
          const geoData = await geoRes.json();
          const city =
            geoData.address?.city ||
            geoData.address?.town ||
            geoData.address?.village ||
            geoData.address?.county ||
            'Unknown';

          const weatherData = await fetchWeatherData(lat, lon, city);
          onStickerOverlaysChange([
            ...stickerOverlays,
            { id: Date.now().toString(), emoji, name, x: 50, y: 50, size: 40, data: weatherData },
          ]);
        } catch (err) {
          console.error('Failed to fetch Weather data:', err);
          const data = getDefaultStickerData(name);
          onStickerOverlaysChange([
            ...stickerOverlays,
            {
              id: Date.now().toString(),
              emoji,
              name,
              x: 50,
              y: 50,
              size: 40,
              data: Object.keys(data).length > 0 ? data : undefined,
            },
          ]);
        } finally {
          setGeoLoading(null);
        }
        return;
      }

      // All other stickers
      const data = getDefaultStickerData(name);
      onStickerOverlaysChange([
        ...stickerOverlays,
        {
          id: Date.now().toString(),
          emoji,
          name,
          x: 50,
          y: 50,
          size: 40,
          data: Object.keys(data).length > 0 ? data : undefined,
        },
      ]);
    },
    [stickerOverlays, onStickerOverlaysChange]
  );

  const handleLocationConfirm = useCallback(
    (location: { lat: number; lng: number; address?: string }) => {
      const locationSticker = STICKER_LIST.find(s => s.name === 'Location');
      const emoji = locationSticker?.emoji ?? '📍';
      onStickerOverlaysChange([
        ...stickerOverlays,
        {
          id: Date.now().toString(),
          emoji,
          name: 'Location',
          x: 50,
          y: 50,
          size: 40,
          data: {
            place: location.address ?? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`,
            lat: String(location.lat),
            lon: String(location.lng),
          },
        },
      ]);
    },
    [stickerOverlays, onStickerOverlaysChange]
  );

  const removeSticker = (id: string) =>
    onStickerOverlaysChange(stickerOverlays.filter(s => s.id !== id));

  const patchSticker = (id: string, key: string, value: string) =>
    onStickerOverlaysChange(
      stickerOverlays.map(s => (s.id === id ? { ...s, data: { ...s.data, [key]: value } } : s))
    );

  const patchStickerFull = (id: string, newData: Record<string, string>) =>
    onStickerOverlaysChange(stickerOverlays.map(s => (s.id === id ? { ...s, data: newData } : s)));

  const resizeSticker = (id: string, size: number) =>
    onStickerOverlaysChange(stickerOverlays.map(s => (s.id === id ? { ...s, size } : s)));

  // ── Poll helpers ─────────────────────────────────────────────────────────────
  const pollAddOption = (s: StickerOverlay) => {
    const count = parseInt(s.data?.optionCount || '2', 10);
    if (count >= 6) return;
    const newCount = count + 1;
    patchStickerFull(s.id, {
      ...s.data,
      optionCount: String(newCount),
      [`option${newCount}`]: `Option ${newCount}`,
    } as Record<string, string>);
  };

  const pollRemoveOption = (s: StickerOverlay, idx: number) => {
    const count = parseInt(s.data?.optionCount || '2', 10);
    if (count <= 2) return;
    const newData: Record<string, string> = { ...s.data };
    for (let j = idx + 1; j < count; j++) newData[`option${j}`] = newData[`option${j + 1}`] || '';
    delete newData[`option${count}`];
    newData.optionCount = String(count - 1);
    patchStickerFull(s.id, newData);
  };

  // ── Quiz helpers ─────────────────────────────────────────────────────────────
  const quizCount = (s: StickerOverlay) => {
    const raw = parseInt(s.data?.optionCount || '', 10);
    const inferred = [s.data?.option1, s.data?.option2, s.data?.option3, s.data?.option4].filter(
      v => (v ?? '').trim() !== ''
    ).length;
    return Math.max(2, Math.min(4, Number.isFinite(raw) && raw > 0 ? raw : inferred || 2));
  };

  const quizAddOption = (s: StickerOverlay) => {
    const count = quizCount(s);
    if (count >= 4) return;
    const nextCount = count + 1;
    const newData: Record<string, string> = { ...s.data, optionCount: String(nextCount) };
    if (!(newData[`option${nextCount}`] ?? '').trim())
      newData[`option${nextCount}`] = QUIZ_FALLBACK[nextCount - 1];
    const remaining = Array.from(
      { length: nextCount },
      (_, k) => newData[`option${k + 1}`] || QUIZ_FALLBACK[k]
    );
    if (!newData.correct || !remaining.includes(newData.correct)) newData.correct = remaining[0];
    patchStickerFull(s.id, newData);
  };

  const quizRemoveOption = (s: StickerOverlay, idx: number) => {
    const count = quizCount(s);
    if (count <= 2) return;
    const removeIndex = idx + 1;
    const newData: Record<string, string> = { ...s.data };
    const removedValue = newData[`option${removeIndex}`] || QUIZ_FALLBACK[removeIndex - 1];
    for (let j = removeIndex; j < count; j++)
      newData[`option${j}`] = newData[`option${j + 1}`] || '';
    delete newData[`option${count}`];
    newData.optionCount = String(count - 1);
    const remaining = Array.from(
      { length: count - 1 },
      (_, k) => newData[`option${k + 1}`] || QUIZ_FALLBACK[k]
    );
    if (
      !newData.correct ||
      newData.correct === removedValue ||
      !remaining.includes(newData.correct)
    )
      newData.correct = remaining[0];
    patchStickerFull(s.id, newData);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <>
      <LocationPickerModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        onSelect={handleLocationConfirm}
      />

      <div className="w-full md:w-80 border-t md:border-t-0 md:border-l bg-background flex flex-col">
        {/* ── Tool tabs ── */}
        <div className="flex md:flex-col border-b md:border-b-0 overflow-x-auto md:overflow-visible flex-shrink-0">
          {TOOLS.filter(t => !(isVideo && t.tool === 'filters')).map(({ tool, Icon, label }) => (
            <button
              key={tool}
              onClick={() => toggleTool(tool)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors whitespace-nowrap flex-shrink-0 ${
                activeTool === tool
                  ? ' text-primary dark:text-white bg-primary/10'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* ── Panel content ── */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeTool === 'none' && (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground py-8">
              <Sparkles className="h-10 w-10 mb-3 opacity-40" />
              <p className="text-sm font-medium">Select a tool to edit your story</p>
              <p className="text-xs mt-1">Add text, stickers, drawings, or apply filters</p>
            </div>
          )}

          {/* ════════════════ TEXT ════════════════ */}
          {activeTool === 'text' && (
            <div className="space-y-4">
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Add Text</Label>
                <div className="flex gap-2">
                  <Input
                    value={newText}
                    onChange={e => setNewText(e.target.value)}
                    placeholder="Type something..."
                    className="flex-1"
                    onKeyDown={e => e.key === 'Enter' && addTextOverlay()}
                  />
                  <Button size="sm" onClick={addTextOverlay} disabled={!newText.trim()}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {textOverlays.length > 0 && (
                <div>
                  <Label className="text-xs font-medium mb-1.5 block">Active Texts</Label>
                  <div className="space-y-1.5">
                    {textOverlays.map(t => (
                      <div
                        key={t.id}
                        className="bg-muted/50 rounded-lg px-3 py-2 space-y-1.5 border border-border"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Input
                            value={t.text}
                            onChange={e => patchText(t.id, { text: e.target.value })}
                            className="h-8 text-xs flex-1 border border-border bg-background"
                            placeholder="Edit text..."
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-destructive"
                            onClick={() => removeTextOverlay(t.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                        <select
                          value={t.fontFamily}
                          onChange={e => patchText(t.id, { fontFamily: e.target.value })}
                          className="w-full h-8 text-xs rounded-md border border-border bg-background px-2 focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                          {FONT_OPTIONS.map(f => (
                            <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Button
                            variant={t.fontWeight === 'bold' ? 'default' : 'outline'}
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={() =>
                              patchText(t.id, {
                                fontWeight: t.fontWeight === 'bold' ? 'normal' : 'bold',
                              })
                            }
                          >
                            <Bold className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant={t.fontStyle === 'italic' ? 'default' : 'outline'}
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={() =>
                              patchText(t.id, {
                                fontStyle: t.fontStyle === 'italic' ? 'normal' : 'italic',
                              })
                            }
                          >
                            <Italic className="h-3.5 w-3.5" />
                          </Button>
                          <input
                            type="color"
                            value={t.color}
                            onChange={e => patchText(t.id, { color: e.target.value })}
                            className="h-7 w-7 rounded border border-border cursor-pointer p-0.5"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                            BG
                          </span>
                          <input
                            type="color"
                            value={t.bgColor || '#000000'}
                            onChange={e => patchText(t.id, { bgColor: e.target.value })}
                            className="h-7 w-7 rounded border border-border cursor-pointer p-0.5"
                          />
                          <Button
                            variant={t.bgColor ? 'default' : 'outline'}
                            size="sm"
                            className="h-7 px-2 text-[10px]"
                            onClick={() =>
                              patchText(t.id, { bgColor: t.bgColor ? null : 'hsla(0,0%,0%,0.5)' })
                            }
                          >
                            {t.bgColor ? 'On' : 'Off'}
                          </Button>
                        </div>
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                            {t.fontSize}px
                          </span>
                          <div className="flex-1 min-w-0 px-1">
                            <Slider
                              value={[t.fontSize]}
                              onValueChange={([v]) => patchText(t.id, { fontSize: v })}
                              min={12}
                              max={72}
                              step={1}
                              className="w-full"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ════════════════ STICKERS ════════════════ */}
          {activeTool === 'stickers' && (
            <div className="space-y-4">
              {geoLoading && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground p-3 bg-muted/40 rounded-lg border">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Fetching {geoLoading} data…
                </div>
              )}

              <div className="grid grid-cols-3 gap-1.5">
                {STICKER_LIST.map(sticker => (
                  <button
                    key={sticker.name}
                    onClick={() => !geoLoading && addSticker(sticker.emoji, sticker.name)}
                    disabled={!!geoLoading}
                    className="flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl hover:bg-muted/60 active:scale-95 transition-all border border-transparent hover:border-border disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <span className="text-2xl">{sticker.emoji}</span>
                    <span className="text-[10px] text-muted-foreground leading-tight">
                      {sticker.name}
                    </span>
                  </button>
                ))}
              </div>

              {stickerOverlays.length > 0 && (
                <div>
                  <Label className="text-xs font-medium mb-1.5 block">Active Stickers</Label>
                  <div className="space-y-2">
                    {stickerOverlays.map(s => (
                      <div
                        key={s.id}
                        className="bg-muted/50 rounded-lg px-3 py-2.5 space-y-2 border border-border"
                      >
                        {/* Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span>{s.emoji}</span>
                            <span className="text-xs font-semibold">{s.name}</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 text-destructive"
                            onClick={() => removeSticker(s.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>

                        {/* Size */}
                        <div className="flex items-center gap-2">
                          <Label className="text-[10px] text-muted-foreground whitespace-nowrap">
                            Size
                          </Label>
                          <Slider
                            value={[s.size]}
                            onValueChange={([v]) => resizeSticker(s.id, v)}
                            min={20}
                            max={100}
                            step={1}
                            className="flex-1"
                          />
                          <span className="text-[10px] text-muted-foreground w-6 text-right">
                            {Math.round(s.size)}
                          </span>
                        </div>

                        {/* ── Poll ── */}
                        {s.name === 'Poll' &&
                          s.data &&
                          (() => {
                            const count = parseInt(s.data.optionCount || '2', 10);
                            return (
                              <div className="space-y-1.5">
                                <Input
                                  value={s.data.question || ''}
                                  onChange={e => patchSticker(s.id, 'question', e.target.value)}
                                  placeholder="Ask a question..."
                                  className="h-8 text-xs"
                                />
                                {Array.from({ length: count }, (_, i) => (
                                  <div key={i} className="flex gap-1">
                                    <Input
                                      value={s.data![`option${i + 1}`] || ''}
                                      onChange={e =>
                                        patchSticker(s.id, `option${i + 1}`, e.target.value)
                                      }
                                      placeholder={`Option ${i + 1}`}
                                      className="h-7 text-xs flex-1"
                                    />
                                    {count > 2 && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 w-7 p-0 text-destructive"
                                        onClick={() => pollRemoveOption(s, i + 1)}
                                      >
                                        <X className="h-3 w-3" />
                                      </Button>
                                    )}
                                  </div>
                                ))}
                                {count < 6 && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-full h-7 text-xs"
                                    onClick={() => pollAddOption(s)}
                                  >
                                    <Plus className="h-3 w-3 mr-1" /> Add Option
                                  </Button>
                                )}
                              </div>
                            );
                          })()}

                        {/* ── Question ── */}
                        {s.name === 'Question' && s.data && (
                          <div className="space-y-1.5">
                            <Input
                              value={s.data.prompt || ''}
                              onChange={e => patchSticker(s.id, 'prompt', e.target.value)}
                              placeholder="Ask me anything..."
                              className="h-8 text-xs"
                            />
                            <p className="text-[10px] text-muted-foreground">
                              Viewers will type a reply when they see this sticker.
                            </p>
                          </div>
                        )}

                        {/* ── Quiz ── */}
                        {s.name === 'Quiz' &&
                          s.data &&
                          (() => {
                            const count = quizCount(s);
                            const optionValues = Array.from(
                              { length: count },
                              (_, i) => s.data![`option${i + 1}`] || QUIZ_FALLBACK[i]
                            );
                            const currentCorrect =
                              s.data.correct && optionValues.includes(s.data.correct)
                                ? s.data.correct
                                : optionValues[0];
                            return (
                              <div className="space-y-1.5">
                                <Input
                                  value={s.data.question || ''}
                                  onChange={e => patchSticker(s.id, 'question', e.target.value)}
                                  placeholder="Quiz question"
                                  className="h-8 text-xs"
                                />
                                {Array.from({ length: count }, (_, i) => {
                                  const canRemove = i + 1 >= 3 && count > 2;
                                  return (
                                    <div key={i} className="flex gap-1">
                                      <Input
                                        value={s.data![`option${i + 1}`] || ''}
                                        onChange={e =>
                                          patchSticker(s.id, `option${i + 1}`, e.target.value)
                                        }
                                        placeholder={`Option ${QUIZ_FALLBACK[i]}`}
                                        className="h-7 text-xs flex-1"
                                      />
                                      {canRemove && (
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-7 w-7 p-0 text-destructive"
                                          onClick={() => quizRemoveOption(s, i)}
                                        >
                                          <X className="h-3 w-3" />
                                        </Button>
                                      )}
                                    </div>
                                  );
                                })}
                                {count < 4 && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="w-full h-7 text-xs"
                                    onClick={() => quizAddOption(s)}
                                  >
                                    <Plus className="h-3 w-3 mr-1" /> Add Option
                                  </Button>
                                )}
                                <div className="flex items-center gap-1.5">
                                  <Label className="text-[10px] text-muted-foreground whitespace-nowrap">
                                    Correct answer:
                                  </Label>
                                  <select
                                    value={currentCorrect}
                                    onChange={e => patchSticker(s.id, 'correct', e.target.value)}
                                    className="h-7 text-xs rounded-md border border-border bg-background px-2 flex-1"
                                  >
                                    {optionValues.map((opt, i) => (
                                      <option key={i} value={opt}>
                                        {opt || QUIZ_FALLBACK[i]}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            );
                          })()}

                        {/* ── Countdown ── */}
                        {s.name === 'Countdown' && s.data && (
                          <div className="space-y-1.5">
                            <Input
                              value={s.data.title || ''}
                              onChange={e => patchSticker(s.id, 'title', e.target.value)}
                              placeholder="Event name"
                              className="h-8 text-xs"
                            />
                            <div className="flex gap-1.5">
                              <input
                                type="date"
                                value={s.data.date || ''}
                                onChange={e => patchSticker(s.id, 'date', e.target.value)}
                                className="flex-1 h-8 text-xs rounded-md border border-border bg-background px-2"
                              />
                              <input
                                type="time"
                                value={s.data.time || '12:00'}
                                onChange={e => patchSticker(s.id, 'time', e.target.value)}
                                className="w-24 h-8 text-xs rounded-md border border-border bg-background px-2"
                              />
                            </div>
                          </div>
                        )}

                        {/* ── Slider ── */}
                        {s.name === 'Slider' && s.data && (
                          <div className="space-y-1.5">
                            <Input
                              value={s.data.question || ''}
                              onChange={e => patchSticker(s.id, 'question', e.target.value)}
                              placeholder="How much do you...?"
                              className="h-8 text-xs"
                            />
                            <div>
                              <Label className="text-[10px] text-muted-foreground mb-1 block">
                                Emoji:
                              </Label>
                              <div className="flex flex-wrap gap-1">
                                {SLIDER_EMOJIS.map(em => (
                                  <button
                                    key={em}
                                    type="button"
                                    onClick={() => patchSticker(s.id, 'emoji', em)}
                                    className={`w-8 h-8 rounded-md text-base flex items-center justify-center transition-all ${s.data!.emoji === em ? 'bg-primary/20 ring-1 ring-primary scale-110' : 'bg-muted/50 hover:bg-muted'}`}
                                  >
                                    {em}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* ── Location: shows picked place + "Change" button ── */}
                        {s.name === 'Location' && s.data && (
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <Input
                                value={s.data.place || ''}
                                onChange={e => patchSticker(s.id, 'place', e.target.value)}
                                placeholder="Enter location"
                                className="h-8 text-xs flex-1"
                              />
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-2 text-xs whitespace-nowrap"
                                onClick={() => setLocationModalOpen(true)}
                              >
                                📍 Change
                              </Button>
                            </div>
                            {s.data.lat && (
                              <p className="text-[10px] text-muted-foreground">
                                {parseFloat(s.data.lat).toFixed(4)},{' '}
                                {parseFloat(s.data.lon || '0').toFixed(4)}
                              </p>
                            )}
                          </div>
                        )}

                        {/* ── Weather ── */}
                        {s.name === 'Weather' && s.data && (
                          <div className="space-y-1 text-xs text-muted-foreground">
                            {s.data.city && <p>📍 {s.data.city}</p>}
                            {s.data.temp && (
                              <p>
                                🌡 {s.data.temp}
                                {s.data.unit} — {s.data.description}
                              </p>
                            )}
                            {s.data.humidity && (
                              <p>
                                💧 Humidity: {s.data.humidity}% 💨 Wind: {s.data.wind} km/h
                              </p>
                            )}
                          </div>
                        )}

                        {/* ── Mention ── */}
                        {s.name === 'Mention' && s.data && (
                          <Input
                            value={s.data.username || ''}
                            onChange={e => patchSticker(s.id, 'username', e.target.value)}
                            placeholder="@username"
                            className="h-8 text-xs"
                          />
                        )}

                        {/* ── Hashtag ── */}
                        {s.name === 'Hashtag' && s.data && (
                          <Input
                            value={s.data.tag || ''}
                            onChange={e => patchSticker(s.id, 'tag', e.target.value)}
                            placeholder="#hashtag"
                            className="h-8 text-xs"
                          />
                        )}

                        {/* ── Link ── */}
                        {s.name === 'Link' && s.data && (
                          <div className="space-y-1">
                            <Input
                              value={s.data.label || ''}
                              onChange={e => patchSticker(s.id, 'label', e.target.value)}
                              placeholder="Display text"
                              className="h-8 text-xs"
                            />
                            <Input
                              value={s.data.url || ''}
                              onChange={e => patchSticker(s.id, 'url', e.target.value)}
                              placeholder="https://example.com"
                              className="h-8 text-xs"
                            />
                          </div>
                        )}

                        {/* ── Donate ── */}
                        {s.name === 'Donate' && s.data && (
                          <Input
                            value={s.data.cause || ''}
                            onChange={e => patchSticker(s.id, 'cause', e.target.value)}
                            placeholder="Support a cause"
                            className="h-8 text-xs"
                          />
                        )}

                        {/* ── Shopping ── */}
                        {s.name === 'Shopping' && s.data && (
                          <Input
                            value={s.data.product || ''}
                            onChange={e => patchSticker(s.id, 'product', e.target.value)}
                            placeholder="Product name"
                            className="h-8 text-xs"
                          />
                        )}

                        {/* ── Chat ── */}
                        {s.name === 'Chat' && s.data && (
                          <Input
                            value={s.data.prompt || ''}
                            onChange={e => patchSticker(s.id, 'prompt', e.target.value)}
                            placeholder="Chat prompt"
                            className="h-8 text-xs"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ════════════════ REACTIONS ════════════════ */}
          {activeTool === 'reactions' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1 mb-2">
                {REACTION_EMOJI_CATEGORIES.map(cat => (
                  <button
                    key={cat.label}
                    type="button"
                    onClick={() => setReactionCategory(cat.label)}
                    className={`text-[10px] px-2 py-1 rounded-full transition-all ${reactionCategory === cat.label ? 'bg-primary text-primary-foreground' : 'bg-muted/60 text-muted-foreground hover:bg-muted'}`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-6 gap-1 rounded-lg bg-muted/30 p-1.5">
                {REACTION_EMOJI_CATEGORIES.find(c => c.label === reactionCategory)?.emojis.map(
                  (emoji, i) => (
                    <button
                      key={`${emoji}-${i}`}
                      type="button"
                      onClick={() => addSticker(emoji, emoji)}
                      className="text-xl p-1.5 hover:bg-muted rounded-md transition-colors cursor-pointer text-center"
                    >
                      {emoji}
                    </button>
                  )
                )}
              </div>
            </div>
          )}

          {/* ════════════════ DRAW ════════════════ */}
          {activeTool === 'draw' && (
            <div className="space-y-4">
              <p className="text-xs text-muted-foreground">Draw directly on the preview</p>
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Brush Color</Label>
                <div className="flex gap-1.5 flex-wrap">
                  {DRAW_COLORS.map(c => (
                    <button
                      key={c}
                      onClick={() => onDrawColorChange(c)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${drawColor === c ? 'border-primary scale-110' : 'border-border'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Brush Size: {drawSize}px</Label>
                <Slider
                  value={[drawSize]}
                  onValueChange={([v]) => onDrawSizeChange(v)}
                  min={1}
                  max={20}
                  step={1}
                />
              </div>
              <Button variant="outline" size="sm" onClick={onClearDrawing} className="w-full">
                <RotateCcw className="h-4 w-4 mr-2" /> Clear Drawing
              </Button>
            </div>
          )}

          {/* ════════════════ FILTERS ════════════════ */}
          {activeTool === 'filters' && !isVideo && (
            <div className="space-y-3">
              <Label className="text-xs font-medium block">Choose a filter</Label>
              <div className="grid grid-cols-3 gap-2">
                {FILTER_OPTIONS.map((filter, index) => (
                  <button
                    key={filter.name}
                    onClick={() => onFilterChange(index)}
                    className={`flex flex-col items-center gap-1 p-1.5 rounded-lg transition-colors ${selectedFilter === index ? 'bg-primary/10 ring-2 ring-primary' : 'hover:bg-muted/50'}`}
                  >
                    <div className="w-full aspect-square rounded-md overflow-hidden">
                      {isVideo ? (
                        <video
                          src={mediaSrc}
                          className="w-full h-full object-cover"
                          muted
                          playsInline
                        />
                      ) : (
                        <img
                          src={mediaSrc}
                          alt={filter.name}
                          className="w-full h-full object-cover"
                          style={{ filter: filter.filter || 'none' }}
                        />
                      )}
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
          )}

          {/* ════════════════ ADJUST ════════════════ */}
          {activeTool === 'adjust' && (
            <div className="space-y-4">
              {(
                [
                  {
                    Icon: Sun,
                    label: 'Brightness',
                    value: brightness,
                    setter: onBrightnessChange,
                    min: 0,
                    max: 200,
                    display: brightness - 100,
                  },
                  {
                    Icon: Contrast,
                    label: 'Contrast',
                    value: contrastVal,
                    setter: onContrastChange,
                    min: 0,
                    max: 200,
                    display: contrastVal - 100,
                  },
                  {
                    Icon: Droplets,
                    label: 'Saturation',
                    value: saturation,
                    setter: onSaturationChange,
                    min: 0,
                    max: 200,
                    display: saturation - 100,
                  },
                  {
                    Icon: Thermometer,
                    label: 'Warmth',
                    value: warmth,
                    setter: onWarmthChange,
                    min: -30,
                    max: 30,
                    display: warmth,
                  },
                ] as const
              ).map(({ Icon, label, value, setter, min, max, display }) => (
                <div key={label} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Icon size={14} className="text-muted-foreground" />
                    <Label className="text-xs font-medium flex-1">{label}</Label>
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {display > 0 ? `+${display}` : display}
                    </span>
                  </div>
                  <Slider
                    value={[value]}
                    onValueChange={([v]) => setter(v)}
                    min={min}
                    max={max}
                    step={1}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
