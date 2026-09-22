'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Camera, ArrowLeft } from 'lucide-react';

import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { CreatePostDrawer } from '../ui/CreatePostDrawerNew';
import { useToast } from '@/contexts/ToastContext';

const CreatePostPage = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const router = useRouter();
  const { success: toastSuccess, error: toastError } = useToast();
  const handleSuccess = (postId: string) => {
    toastSuccess('Post Created!', 'Your post has been successfully created and shared.');

    // Navigate to the created post detail page
    router.push(`/feed/post/${postId}`);
  };

  return (
    <div className="min-h-screen bg-background mb-14 md:mb-0">
      <div className="max-w-2xl mx-auto md:p-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="sm" onClick={() => router.push('/feed')} className="p-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold">Create Post</h1>
        </div>

        {/* Main Create Post Card */}
        <Card className="hover-lift">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Camera className="h-8 w-8 text-primary" />
            </div>
            <CardTitle>Share Your Moment</CardTitle>
            <p className="text-muted-foreground">
              Share text, photos, or videos with your followers (max 380 characters)
            </p>
          </CardHeader>

          <CardContent>
            <Button onClick={() => setIsDrawerOpen(true)} className="w-full" size="lg">
              <Camera className="mr-2 h-5 w-5" />
              Create Post
            </Button>
          </CardContent>
        </Card>

        {/* Tips Card */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Tips for Great Posts</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Use good lighting for better photo quality</li>
              <li>• Write engaging captions to connect with your audience</li>
              <li>• Keep videos under 60 seconds for better engagement</li>
              <li>• Add relevant hashtags to reach more people</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Create Post Drawer */}
      <CreatePostDrawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        onSuccess={handleSuccess}
      />
    </div>
  );
};

export default CreatePostPage;
