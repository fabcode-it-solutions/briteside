/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageSquare } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/contexts/ToastContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/TextArea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import RedirectOverlay from '@/components/RedirectOverlay/RedirectOverlay';

interface Category {
  id: string;
  name: string;
}

interface StartDiscussionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId?: string | null;
  onSuccess?: () => void;
  availableCategories?: Category[];
}

export default function StartDiscussionDialog({
  open,
  onOpenChange,
  groupId = null,
  onSuccess,
  availableCategories = [],
}: StartDiscussionDialogProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [posting, setPosting] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; content?: string }>({});
  const toast = useToast();
  const router = useRouter();
  const [redirectOverlay, setRedirectOverlay] = useState({ visible: false });

  const handleClose = () => {
    if (!posting) {
      setTitle('');
      setContent('');
      setSelectedCategories([]);
      setErrors({});
      onOpenChange(false);
    }
  };

  const postDiscussion = async () => {
    const newErrors: { title?: string; content?: string } = {};

    if (!title.trim()) newErrors.title = 'Title is required';
    if (!content.trim()) newErrors.content = 'Content is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fill in all required fields');
      return;
    }

    setErrors({});
    setPosting(true);

    try {
      const res = await apiClient.post('/groups/discussion', {
        title,
        content, // ← was "description"
        groupId,
        categoryIds: selectedCategories.length > 0 ? selectedCategories : undefined,
      });

      const discussionId = res?.data?.discussion?.id || res?.data?.id;
      toast.success(res?.data?.message || 'Discussion posted successfully!');

      setTitle('');
      setContent('');
      setSelectedCategories([]);
      onOpenChange(false);
      onSuccess?.();

      if (discussionId) {
        // router.push(`/discussion/${discussionId}`);
        setRedirectOverlay({ visible: true });
        setTimeout(() => {
          setRedirectOverlay({ visible: false });
          router.push(`/discussion/${discussionId}`);
        }, 1000);
      }
    } catch (err: any) {
      console.error('Error posting discussion', err);
      toast.error(err?.response?.data?.message || 'Failed to post discussion');
    } finally {
      setPosting(false);
    }
  };

  return (
    <>
      <RedirectOverlay visible={redirectOverlay.visible} />
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Start a Discussion
            </DialogTitle>
            <DialogDescription>
              Share your thoughts and start a conversation with the community.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Title */}
            <div className="space-y-2">
              <label htmlFor="discussion-title" className="text-sm font-medium">
                Title <span className="text-red-500">*</span>
              </label>
              <Input
                id="discussion-title"
                value={title}
                onChange={e => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors(prev => ({ ...prev, title: undefined }));
                }}
                placeholder="What's your discussion about?"
                className={errors.title ? 'border-red-500 focus-visible:ring-red-500' : ''}
                disabled={posting}
              />
              {errors.title && <p className="text-sm text-red-600">{errors.title}</p>}
            </div>

            {/* Category */}
            {availableCategories.length > 0 && (
              <div className="space-y-2">
                <label htmlFor="discussion-category" className="text-sm font-medium">
                  Category
                </label>
                <Select
                  value={selectedCategories[0] || ''}
                  onValueChange={value => value && setSelectedCategories([value])}
                  disabled={posting}
                >
                  <SelectTrigger id="discussion-category">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCategories.map(category => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Content */}
            <div className="space-y-2">
              <label htmlFor="discussion-content" className="text-sm font-medium">
                Content <span className="text-red-500">*</span>
              </label>
              <Textarea
                id="discussion-content"
                value={content}
                onChange={e => {
                  setContent(e.target.value);
                  if (errors.content) setErrors(prev => ({ ...prev, content: undefined }));
                }}
                placeholder="Share your thoughts in detail..."
                rows={6}
                className={errors.content ? 'border-red-500 focus-visible:ring-red-500' : ''}
                disabled={posting}
              />
              {errors.content && <p className="text-sm text-red-600">{errors.content}</p>}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={handleClose} disabled={posting}>
              Cancel
            </Button>
            <Button
              onClick={postDiscussion}
              disabled={posting || !title.trim()}
              className="bg-emerald-500 hover:bg-emerald-600"
            >
              {posting ? 'Posting...' : 'Post Discussion'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
