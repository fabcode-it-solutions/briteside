import React, { useState, useRef, useEffect } from 'react';

import { Palette, Type, Square, Circle, Download, Undo, Redo } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Separator } from '@/components/ui/Separator';

interface ImageDesignToolProps {
  onImageCreated: (imageDataUrl: string) => void;
  onClose: () => void;
}

export const ImageDesignTool: React.FC<ImageDesignToolProps> = ({ onImageCreated, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedTool, setSelectedTool] = useState<'text' | 'rectangle' | 'circle'>('text');
  const [selectedColor, setSelectedColor] = useState('#3B82F6');
  const [textInput, setTextInput] = useState('Your Event Title');
  const [fontSize, setFontSize] = useState(48);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = 800;
    canvas.height = 400;

    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add default text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(textInput, canvas.width / 2, canvas.height / 2);
  }, [textInput, fontSize]);

  const addText = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = selectedColor;
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(textInput, canvas.width / 2, canvas.height / 2);
  };

  const addShape = (shape: 'rectangle' | 'circle') => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = selectedColor;

    if (shape === 'rectangle') {
      ctx.fillRect(canvas.width / 2 - 100, canvas.height / 2 - 50, 200, 100);
    } else if (shape === 'circle') {
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, 60, 0, 2 * Math.PI);
      ctx.fill();
    }
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = selectedColor;

    if (selectedTool === 'text') {
      ctx.font = `bold ${fontSize}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(textInput, x, y);
    } else if (selectedTool === 'rectangle') {
      ctx.fillRect(x - 50, y - 25, 100, 50);
    } else if (selectedTool === 'circle') {
      ctx.beginPath();
      ctx.arc(x, y, 30, 0, 2 * Math.PI);
      ctx.fill();
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Recreate gradient background
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#667eea');
    gradient.addColorStop(1, '#764ba2');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const saveImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    onImageCreated(dataUrl);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Design Your Event Image</h3>
        <Button variant="outline" onClick={onClose}>
          Close Designer
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {/* Tools Panel */}
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Tools</h4>
                <div className="space-y-2">
                  <Button
                    variant={selectedTool === 'text' ? 'default' : 'outline'}
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => setSelectedTool('text')}
                  >
                    <Type className="h-4 w-4 mr-2" />
                    Text
                  </Button>
                  <Button
                    variant={selectedTool === 'rectangle' ? 'default' : 'outline'}
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => setSelectedTool('rectangle')}
                  >
                    <Square className="h-4 w-4 mr-2" />
                    Rectangle
                  </Button>
                  <Button
                    variant={selectedTool === 'circle' ? 'default' : 'outline'}
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => setSelectedTool('circle')}
                  >
                    <Circle className="h-4 w-4 mr-2" />
                    Circle
                  </Button>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-medium mb-2">Properties</h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium">Color</label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="color"
                        value={selectedColor}
                        onChange={e => setSelectedColor(e.target.value)}
                        className="w-8 h-8 rounded border cursor-pointer"
                      />
                      <Input
                        value={selectedColor}
                        onChange={e => setSelectedColor(e.target.value)}
                        className="flex-1 text-xs"
                      />
                    </div>
                  </div>

                  {selectedTool === 'text' && (
                    <>
                      <div>
                        <label className="text-sm font-medium">Text</label>
                        <Input
                          value={textInput}
                          onChange={e => setTextInput(e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Font Size</label>
                        <Input
                          type="number"
                          value={fontSize}
                          onChange={e => setFontSize(Number(e.target.value))}
                          className="mt-1"
                          min="12"
                          max="100"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Button onClick={clearCanvas} variant="outline" size="sm" className="w-full">
                  Clear Canvas
                </Button>
                <Button onClick={saveImage} className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Use This Image
                </Button>
              </div>
            </div>

            {/* Canvas */}
            <div className="lg:col-span-3">
              <div className="border rounded-lg overflow-hidden bg-muted">
                <canvas
                  ref={canvasRef}
                  onClick={handleCanvasClick}
                  className="w-full h-auto cursor-crosshair"
                  style={{ maxHeight: '400px' }}
                />
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Click on the canvas to add {selectedTool === 'text' ? 'text' : 'shapes'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
