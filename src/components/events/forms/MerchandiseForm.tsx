'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  X,
  Plus,
  CheckCircle,
  AlertCircle,
  Trash2,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useImageUpload } from '@/hooks/useImageUpload';
import Image from 'next/image';
import { Textarea } from '@/components/ui/TextArea';

const MerchandiseSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  price: z.number().min(0, 'Price must be 0 or greater'),
  quantityAvailable: z.number().min(1, 'Quantity must be at least 1'),
  imageUrl: z.string().optional(),
});

export type Merchandise = z.infer<typeof MerchandiseSchema> & { id?: string };

interface MerchandiseFormProps {
  merchandise: Merchandise[];
  onMerchandiseChange: (merchandise: Merchandise[]) => void;
}

const MerchandiseForm = React.memo(({ merchandise, onMerchandiseChange }: MerchandiseFormProps) => {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const { uploadFile, uploading } = useImageUpload();

  const addMerchandiseItem = () => {
    const newItem: Merchandise = {
      id: Date.now().toString(),
      name: '',
      description: '',
      price: 0,
      quantityAvailable: 1,
      imageUrl: '',
    };
    onMerchandiseChange([...merchandise, newItem]);
  };

  const removeMerchandiseItem = (id: string) => {
    onMerchandiseChange(merchandise.filter(item => item.id !== id));
    setSuccess('Merchandise item removed successfully!');
    setTimeout(() => setSuccess(null), 3000);
  };

  const updateMerchandiseItem = (id: string, field: keyof Merchandise, value: string | number) => {
    const updated = merchandise.map(item => (item.id === id ? { ...item, [field]: value } : item));
    onMerchandiseChange(updated);
  };

  const handleMerchandiseImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    itemId: string
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file');
      return;
    }
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('Image size must be less than 5MB');
      return;
    }

    try {
      setError(null);
      setUploadingId(itemId);
      const imageUrl = await uploadFile(file, 'event');
      updateMerchandiseItem(itemId, 'imageUrl', imageUrl);
      setSuccess('Image uploaded successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      console.error('Error uploading image:', err);
      setError('Failed to upload image. Please try again.');
    } finally {
      setUploadingId(null);
    }

    // Reset input
    event.target.value = '';
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center">
          <AlertCircle className="w-4 h-4 text-red-600 mr-2" />
          <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center">
          <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
          <p className="text-green-700 dark:text-green-400 text-sm">{success}</p>
        </div>
      )}

      {merchandise.map(item => (
        <Card key={item.id} className="p-4">
          <div className="flex items-start justify-between mb-4">
            <h4 className="font-medium text-sm">Merchandise Item</h4>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeMerchandiseItem(item.id!)}
              className="text-destructive hover:text-destructive h-8 w-8 p-0"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Item Name</label>
                <Input
                  placeholder="T-shirt, Mug, Poster..."
                  value={item.name}
                  onChange={e => updateMerchandiseItem(item.id!, 'name', e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  placeholder="Describe the merchandise item..."
                  value={item.description || ''}
                  onChange={e => updateMerchandiseItem(item.id!, 'description', e.target.value)}
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium">Price ($)</label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    value={item.price}
                    onChange={e =>
                      updateMerchandiseItem(item.id!, 'price', parseFloat(e.target.value) || 0)
                    }
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Quantity</label>
                  <Input
                    type="number"
                    placeholder="100"
                    min="1"
                    value={item.quantityAvailable}
                    onChange={e =>
                      updateMerchandiseItem(
                        item.id!,
                        'quantityAvailable',
                        parseInt(e.target.value) || 1
                      )
                    }
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Item Image</label>
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 relative">
                {uploadingId === item.id ? (
                  <div className="flex flex-col items-center justify-center gap-2 h-32">
                    <Loader2 className="h-8 w-8 text-muted-foreground animate-spin" />
                    <p className="text-sm text-muted-foreground">Uploading...</p>
                  </div>
                ) : item.imageUrl ? (
                  <div className="relative">
                    <Image
                      src={item.imageUrl}
                      alt="Merchandise item"
                      width={300}
                      height={128}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => updateMerchandiseItem(item.id!, 'imageUrl', '')}
                      className="absolute top-2 right-2 h-6 w-6 p-0 bg-white/80 hover:bg-white"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <label
                    htmlFor={`merchandise-upload-${item.id}`}
                    className="flex flex-col items-center justify-center gap-2 h-32 cursor-pointer"
                  >
                    <ImageIcon className="h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground text-center">
                      Click to upload item image
                    </p>
                  </label>
                )}
                <input
                  id={`merchandise-upload-${item.id}`}
                  type="file"
                  accept="image/*"
                  onChange={e => handleMerchandiseImageUpload(e, item.id!)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={uploadingId === item.id}
                />
              </div>
            </div>
          </div>
        </Card>
      ))}

      {merchandise.length === 0 && (
        <div className="text-center py-8 border-2 border-dashed border-muted-foreground/25 rounded-lg px-2 sm:px-0">
          <p className="text-muted-foreground mb-2">No merchandise items added yet</p>
          <p className="text-sm text-muted-foreground mb-4">
            Add items that attendees can purchase at your event
          </p>
        </div>
      )}

      <Button type="button" onClick={addMerchandiseItem} variant="outline" className="w-full">
        <Plus className="h-4 w-4 mr-2" />
        Add Buy-Up Offer
      </Button>
    </div>
  );
});

MerchandiseForm.displayName = 'MerchandiseForm';

export default MerchandiseForm;
