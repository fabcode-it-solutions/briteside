'use client';

import React, { useState, useCallback, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useToast } from '@/contexts/ToastContext';
import PostCard from '@/components/social/PostCard';
import LoadingSpinner from '@/components/social/LoadingSpinner';
import ShareModal from '@/components/social/ShareModal';
import InlineComments from '@/components/social/InlineComments';
import type { Post } from '@/types/social';

const PostDetailPage = React.memo(() => {
  const params = useParams();
  const router = useRouter();
  const { getPost, likePost, unlikePost, savePost, unsavePost, repostPost } = useSocialApi();
  const { error: showError } = useToast();

  const postId = params.postId as string;
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  const loadPost = useCallback(async () => {
    try {
      const postData = await getPost(postId);
      setPost(postData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load post');
    } finally {
      setLoading(false);
    }
  }, [getPost, postId]);

  const handleRepost = useCallback(
    async (postId: string) => {
      try {
        await repostPost(postId);
      } catch (err) {
        console.error('Failed to repost:', err);
      }
    },
    [repostPost]
  );

  React.useEffect(() => {
    loadPost();
  }, [postId]);

  const handleUserClick = useCallback(
    (userId: string) => {
      router.push(`/profile/${userId}`);
    },
    [router]
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Post not found'}</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="bg-card border-b border-border sticky top-0 z-10">
          <div className="flex items-center p-4">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-muted/50 rounded-full transition-colors mr-4"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-semibold text-foreground">Post</h1>
          </div>
        </div>

        {/* Post */}
        <PostCard
          post={post}
          onLike={async postId => {
            if (!post) return;
            const wasLiked = post.isLiked;
            try {
              // Optimistic update
              setPost({
                ...post,
                isLiked: !wasLiked,
                likesCount: wasLiked ? post.likesCount - 1 : post.likesCount + 1,
              });
              // API call
              if (wasLiked) {
                await unlikePost(postId);
              } else {
                await likePost(postId);
              }
            } catch (err) {
              // Rollback on error
              setPost({
                ...post,
                isLiked: wasLiked,
                likesCount: post.likesCount,
              });
              showError('Error', 'Failed to update like. Please try again.');
              console.error('Failed to toggle like:', err);
            }
          }}
          onSave={async postId => {
            if (!post) return;
            const wasSaved = post.isSaved;
            try {
              // Optimistic update
              setPost({
                ...post,
                isSaved: !wasSaved,
              });
              // API call
              if (wasSaved) {
                await unsavePost(postId);
              } else {
                await savePost(postId);
              }
            } catch (err) {
              // Rollback on error
              setPost({
                ...post,
                isSaved: wasSaved,
              });
              showError('Error', 'Failed to update save status. Please try again.');
              console.error('Failed to toggle save:', err);
            }
          }}
          onComment={() => {}}
          onShare={() => setShareModalOpen(true)}
          onRepost={handleRepost}
          onUserClick={handleUserClick}
        />

        {/* Inline comments (shared component) */}
        <InlineComments
          postId={postId}
          fullPageMode
          onUserClick={handleUserClick}
          onClose={() => router.back()}
        />

        {/* Share Modal */}
        {post && (
          <ShareModal
            isOpen={shareModalOpen}
            onClose={() => setShareModalOpen(false)}
            postId={post.id}
            postCaption={post.caption}
          />
        )}
      </div>
    </div>
  );
});

PostDetailPage.displayName = 'PostDetailPage';

export default function PostDetailPageWrapper() {
  return (
    <Suspense fallback={<LoadingSpinner size="lg" className="py-12" />}>
      <PostDetailPage />
    </Suspense>
  );
}
