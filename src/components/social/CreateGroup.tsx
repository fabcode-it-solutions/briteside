/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  Plus,
  MapPin,
  Globe,
  Lock,
  Upload,
  X,
  UserPlus,
  FileText,
  Play,
  ImageIcon as ImageIconLucide,
  DollarSign,
  Music,
  Code,
  Utensils,
  Palette,
  Dumbbell,
  Plane,
  Shirt,
  Gamepad2,
  Heart,
  Briefcase,
} from 'lucide-react';
import { toast } from '@/hooks/useToast';
import { InviteFollowers } from './InviteFollowers';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/TextArea';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';

const categories = [
  { name: 'Music', icon: Music },
  { name: 'Technology', icon: Code },
  { name: 'Food & Dining', icon: Utensils },
  { name: 'Art & Culture', icon: Palette },
  { name: 'Sports', icon: Dumbbell },
  { name: 'Travel', icon: Plane },
  { name: 'Fashion', icon: Shirt },
  { name: 'Gaming', icon: Gamepad2 },
  { name: 'Fitness', icon: Heart },
  { name: 'Business', icon: Briefcase },
];

const CreateGroup = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    location: '',
    groupType: 'public',
    tags: [] as string[],
    newTag: '',
    costType: 'free' as 'free' | 'subscription',
    subscriptionFee: '',
  });
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [invitedUserIds, setInvitedUserIds] = useState<string[]>([]);
  const [groupMedia, setGroupMedia] = useState<
    Array<{
      id: string;
      type: 'image' | 'video';
      url: string;
      name: string;
      caption: string;
    }>
  >([]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddTag = () => {
    if (formData.newTag.trim() && !formData.tags.includes(formData.newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, prev.newTag.trim()],
        newTag: '',
      }));
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove),
    }));
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = e => {
        setCoverImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeCoverImage = () => {
    setCoverImage(null);
  };

  const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const remainingSlots = 5 - groupMedia.length;
    if (remainingSlots <= 0) {
      toast({
        title: 'Upload Limit Reached',
        description: 'You can only upload up to 5 media files. Remove some to upload more.',
        variant: 'destructive',
      });
      event.target.value = '';
      return;
    }

    const filesToProcess = Array.from(files).slice(0, remainingSlots);
    const skippedCount = files.length - filesToProcess.length;

    filesToProcess.forEach(file => {
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        const reader = new FileReader();
        reader.onload = e => {
          const url = e.target?.result as string;
          const newMedia = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            type: file.type.startsWith('video/') ? ('video' as const) : ('image' as const),
            url,
            name: file.name,
            caption: '',
          };
          setGroupMedia(prev => [...prev, newMedia]);
        };
        reader.readAsDataURL(file);
      } else {
        toast({
          title: 'Invalid File Type',
          description: 'Please upload only images or videos.',
          variant: 'destructive',
        });
      }
    });

    if (skippedCount > 0) {
      toast({
        title: 'Some Files Skipped',
        description: `${skippedCount} file(s) skipped due to the 5 media limit.`,
      });
    }

    event.target.value = '';
  };

  const removeMedia = (mediaId: string) => {
    setGroupMedia(prev => prev.filter(media => media.id !== mediaId));
  };

  const updateMediaCaption = (mediaId: string, caption: string) => {
    setGroupMedia(prev =>
      prev.map(media => (media.id === mediaId ? { ...media, caption } : media))
    );
  };

  const handleCsvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      toast({
        title: 'Invalid File Type',
        description: 'Please upload a CSV file.',
        variant: 'destructive',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = e => {
      const text = e.target?.result as string;
      parseCsvAndAddInvites(text);
    };
    reader.readAsText(file);

    event.target.value = '';
  };

  const parseCsvAndAddInvites = (csvText: string) => {
    const lines = csvText.split('\n').filter(line => line.trim());
    const newInvites: string[] = [];
    const errors: string[] = [];

    lines.forEach((line, index) => {
      const email = line.replace(/[",]/g, '').trim();
      if (!email) return;

      if (isValidEmail(email)) {
        if (!invitedUserIds.includes(email) && !newInvites.includes(email)) {
          newInvites.push(email);
        }
      } else {
        errors.push(`Line ${index + 1}: "${email}" is not a valid email address`);
      }
    });

    if (newInvites.length > 0) {
      setInvitedUserIds(prev => [...prev, ...newInvites]);
      toast({
        title: 'CSV Processed',
        description: `Added ${newInvites.length} invite(s) from CSV file.`,
      });
    }

    if (errors.length > 0) {
      const maxErrors = 3;
      const errorMessage = errors.slice(0, maxErrors).join('\n');
      const additionalErrors =
        errors.length > maxErrors ? `\n... and ${errors.length - maxErrors} more errors` : '';

      toast({
        title: 'Some entries were skipped',
        description: errorMessage + additionalErrors,
        variant: 'destructive',
      });
    }
  };

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.description || !formData.category || !formData.location) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Group Created!',
      description: `${formData.name} has been successfully created.`,
    });

    router.push('/groups');
  };

  const selectedCategory = categories.find(cat => cat.name === formData.category);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Users className="h-6 w-6 text-primary" />
        <h1 className="text-3xl font-bold">Create a New Group</h1>
      </div>
      <p className="text-muted-foreground">
        Start a community around your interests and connect with like-minded people
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Group Name *</label>
                <Input
                  placeholder="Enter your group name..."
                  value={formData.name}
                  onChange={e => handleInputChange('name', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Category *</label>
                <Select
                  value={formData.category}
                  onValueChange={value => handleInputChange('category', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(category => (
                      <SelectItem key={category.name} value={category.name}>
                        <div className="flex items-center gap-2">
                          <category.icon className="h-4 w-4" />
                          {category.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Description *</label>
              <Textarea
                placeholder="Describe what your group is about, what activities you'll organize, and what kind of members you're looking for..."
                value={formData.description}
                onChange={e => handleInputChange('description', e.target.value)}
                className="min-h-[100px]"
                required
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cover Media Gallery</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Group Cover Media Gallery</label>
              <p className="text-xs text-muted-foreground">
                Upload up to 5 images or videos for your group cover
              </p>

              <div className="space-y-4">
                {groupMedia.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {groupMedia.map(media => (
                      <Card key={media.id} className="relative overflow-hidden">
                        <CardContent className="p-3">
                          <div className="relative aspect-video rounded-lg overflow-hidden bg-muted mb-3">
                            {media.type === 'image' ? (
                              <img
                                src={media.url}
                                alt={media.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <video
                                src={media.url}
                                className="w-full h-full object-cover"
                                controls
                              >
                                <source src={media.url} />
                              </video>
                            )}
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="absolute top-2 right-2"
                              onClick={() => removeMedia(media.id)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                            <Badge className="absolute top-2 left-2" variant="secondary">
                              {media.type === 'video' ? (
                                <Play className="h-3 w-3 mr-1" />
                              ) : (
                                <ImageIconLucide className="h-3 w-3 mr-1" />
                              )}
                              {media.type}
                            </Badge>
                          </div>
                          <div className="space-y-2">
                            <p className="text-xs font-medium truncate">{media.name}</p>
                            <Input
                              placeholder="Add a caption (optional)..."
                              value={media.caption}
                              onChange={e => updateMediaCaption(media.id, e.target.value)}
                              className="text-sm"
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                {groupMedia.length < 5 ? (
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors">
                    <div className="space-y-4">
                      <div className="flex justify-center gap-2">
                        <ImageIconLucide className="h-8 w-8 text-muted-foreground" />
                        <Play className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <div className="flex justify-center">
                        <label htmlFor="group-media-upload" className="cursor-pointer">
                          <Button type="button" variant="outline" asChild>
                            <span>
                              <Upload className="h-4 w-4 mr-2" />
                              Upload Media ({groupMedia.length}/5)
                            </span>
                          </Button>
                        </label>
                      </div>
                      <input
                        id="group-media-upload"
                        type="file"
                        accept="image/*,video/*"
                        multiple
                        onChange={handleMediaUpload}
                        className="hidden"
                      />
                      <p className="text-sm text-muted-foreground">
                        Drag and drop or click to upload images and videos
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-muted rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">
                      Maximum of 5 media files reached. Remove a file to upload another.
                    </p>
                  </div>
                )}

                {groupMedia.length >= 5 && (
                  <div className="p-3 bg-muted rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">
                      Maximum of 5 media files reached. Remove a file to upload another.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cover Image</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Group Cover Image</label>
              <p className="text-xs text-muted-foreground">
                Upload a cover image for your group. This will be displayed on your group page.
              </p>

              {!coverImage ? (
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8">
                  <div className="text-center">
                    <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 10MB</p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <div className="aspect-video w-full rounded-lg overflow-hidden">
                    <img
                      src={coverImage}
                      alt="Cover preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={removeCoverImage}
                    className="absolute top-2 right-2"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Location & Privacy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Location *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="City, State or ZIP code..."
                    value={formData.location}
                    onChange={e => handleInputChange('location', e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Group Type</label>
                <Select
                  value={formData.groupType}
                  onValueChange={value => handleInputChange('groupType', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">
                      <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        Public - Anyone can join
                      </div>
                    </SelectItem>
                    <SelectItem value="request">
                      <div className="flex items-center gap-2">
                        <UserPlus className="h-4 w-4" />
                        Request to Join - Approval required
                      </div>
                    </SelectItem>
                    <SelectItem value="private">
                      <div className="flex items-center gap-2">
                        <Lock className="h-4 w-4" />
                        Private - Invite only
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cost</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <label className="text-sm font-medium">Membership Cost</label>
              <div className="space-y-3">
                <div
                  className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-all ${
                    formData.costType === 'free'
                      ? 'border-primary bg-primary/5'
                      : 'border-muted-foreground/20 hover:border-primary/50'
                  }`}
                  onClick={() => handleInputChange('costType', 'free')}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        formData.costType === 'free'
                          ? 'border-primary'
                          : 'border-muted-foreground/50'
                      }`}
                    >
                      {formData.costType === 'free' && (
                        <div className="w-2 h-2 rounded-full bg-primary" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">Free</p>
                      <p className="text-sm text-muted-foreground">No membership fee required</p>
                    </div>
                  </div>
                </div>

                <div
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    formData.costType === 'subscription'
                      ? 'border-primary bg-primary/5'
                      : 'border-muted-foreground/20 hover:border-primary/50'
                  }`}
                  onClick={() => handleInputChange('costType', 'subscription')}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                          formData.costType === 'subscription'
                            ? 'border-primary'
                            : 'border-muted-foreground/50'
                        }`}
                      >
                        {formData.costType === 'subscription' && (
                          <div className="w-2 h-2 rounded-full bg-primary" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">Monthly Subscription Fee</p>
                        <p className="text-sm text-muted-foreground">
                          Members pay a monthly fee to join
                        </p>
                      </div>
                    </div>
                  </div>

                  {formData.costType === 'subscription' && (
                    <div className="mt-4 pt-4 border-t">
                      <label className="text-sm font-medium">Monthly Fee Amount</label>
                      <div className="relative mt-2">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="number"
                          placeholder="0.00"
                          value={formData.subscriptionFee}
                          onChange={e => handleInputChange('subscriptionFee', e.target.value)}
                          className="pl-10"
                          step="0.01"
                          min="0"
                          onClick={e => e.stopPropagation()}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        Set the monthly subscription fee for your group members
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tags</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Add tags to help people find your group..."
                value={formData.newTag}
                onChange={e => handleInputChange('newTag', e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
              />
              <Button type="button" onClick={handleAddTag} variant="outline">
                Add Tag
              </Button>
            </div>

            {formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground"
                    onClick={() => handleRemoveTag(tag)}
                  >
                    {tag} ×
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Invite People</CardTitle>
            <CardDescription>
              Invite people to your group by email address or upload a CSV file for bulk invites
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Manual Invite</label>
                <InviteFollowers onInvitesChange={setInvitedUserIds} />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Bulk Upload</label>
                <p className="text-xs text-muted-foreground">
                  Upload a CSV file with email addresses (one per line)
                </p>
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4">
                  <div className="flex items-center justify-center gap-2">
                    <FileText className="h-8 w-8 text-muted-foreground" />
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-1">
                        Drop CSV file here or click to upload
                      </p>
                      <p className="text-xs text-muted-foreground">Format: one email per line</p>
                    </div>
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={handleCsvUpload}
                      className="w-full h-full opacity-0 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {invitedUserIds.length > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Invited People ({invitedUserIds.length})
                  </label>
                  <div className="bg-muted p-3 rounded-lg max-h-32 overflow-y-auto">
                    <div className="flex flex-wrap gap-1">
                      {invitedUserIds.map((email, index) => (
                        <span key={index} className="text-xs bg-background px-2 py-1 rounded">
                          {email}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-primary/20">
          <CardContent className="p-6">
            {coverImage && (
              <div className="aspect-video w-full rounded-lg overflow-hidden mb-4">
                <img
                  src={coverImage}
                  alt="Group cover preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="flex items-start gap-4">
              {selectedCategory && (
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center">
                    <selectedCategory.icon className="h-8 w-8 text-primary" />
                  </div>
                </div>
              )}
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-2">{formData.name || 'Your Group Name'}</h3>
                <p className="text-muted-foreground mb-3">
                  {formData.description || 'Your group description will appear here...'}
                </p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  {formData.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      <span>{formData.location}</span>
                    </div>
                  )}
                  {formData.category && <Badge variant="outline">{formData.category}</Badge>}
                  <Badge variant="secondary">
                    {formData.groupType === 'public' ? (
                      <>
                        <Globe className="h-3 w-3 mr-1" /> Public
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3 mr-1" /> Private
                      </>
                    )}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button type="submit" className="flex-1">
            <Plus className="h-4 w-4 mr-2" />
            Create Group
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push('/groups')}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};
export default CreateGroup;
