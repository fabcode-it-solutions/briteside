// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// FILE: app/social/posts/[postId]/page.tsx  (PostDetailPage)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useCallback, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, FileQuestion, Home } from 'lucide-react';
import { useSocialApi } from '@/hooks/useSocialApi';
import { useToast } from '@/contexts/ToastContext';
import { useFollowToggle } from '@/hooks/useFollowToggle';
import PostCard from '@/components/social/PostCard';
import LoadingSpinner from '@/components/social/LoadingSpinner';
import ShareModal from '@/components/social/ShareModal';
import InlineComments from '@/components/social/InlineComments';
import type { Post } from '@/types/social';

const PostDetailPage = React.memo(() => {
  const params = useParams();
  const router = useRouter();
  const { getPost, likePost, unlikePost, savePost, repostPost, unsavePost } = useSocialApi();
  const { error: showError } = useToast();

  const postId = params.postId as string;
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [localCommentsDisabled, setLocalCommentsDisabled] = useState(false);

  // ── Follow state via shared hook ──────────────────────────────────────────
  const { toggleFollow, loadingIds, seedStates } = useFollowToggle();

  const loadPost = useCallback(async () => {
    try {
      const postData = await getPost(postId);
      setPost(postData);
      setLocalCommentsDisabled(postData.commentsDisabled ?? false);
      // Seed follow state from fresh post data
      seedStates([
        {
          id: postData.user.id,
          isFollowing: postData.isFollowing ?? false,
          isRequested:
            (postData as any).isRequested ?? (postData.user as any)?.isRequested ?? false,
        },
      ]);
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

  const handleFollowToggle = useCallback(
    async (targetUserId: string) => {
      if (!post) return;
      const data = await toggleFollow(targetUserId);
      if (data) {
        setPost(prev =>
          prev
            ? { ...prev, isFollowing: data.following, ...({ isRequested: data.requested } as any) }
            : prev
        );
      }
    },
    [post, toggleFollow]
  );

  React.useEffect(() => {
    loadPost();
  }, [postId]);

  React.useEffect(() => {
    if (post) setLocalCommentsDisabled(post.commentsDisabled ?? false);
  }, [post?.id, post?.commentsDisabled]);

  const handleUserClick = useCallback(
    (userId: string) => router.push(`/profile/${userId}`),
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
      <div className="min-h-screen bg-background">
        <div className="max-w-2xl mx-auto">
          <div className="bg-card border-b border-border sticky top-0 z-10">
            <div className="flex items-center p-4">
              <button
                onClick={() => router.push('/feed')}
                className="p-2 hover:bg-muted/50 rounded-full transition-colors mr-4"
                aria-label="Go back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-semibold text-foreground">Post</h1>
            </div>
          </div>
          <div className="flex items-center justify-center min-h-[calc(100vh-80px)] px-4">
            <div className="text-center max-w-md">
              <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted/30 flex items-center justify-center">
                <FileQuestion className="w-12 h-12 text-muted-foreground/50" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-3">
                Oops! We couldn&apos;t find that Post
              </h2>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                {error ||
                  "This post may have been deleted, or you don't have permission to view it."}
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => router.back()}
                  className="px-6 py-2.5 bg-muted hover:bg-muted/80 text-foreground rounded-lg transition-colors font-medium"
                >
                  Go Back
                </button>
                <button
                  onClick={() => router.push('/feed')}
                  className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium flex items-center gap-2"
                >
                  <Home className="w-4 h-4" />
                  Go to Feed
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto">
        <div className="bg-card border-b border-border sticky top-0 z-10 mb-3">
          <div className="flex items-center p-4">
            <button
              onClick={() => router.push('/feed')}
              className="p-2 hover:bg-muted/50 rounded-full transition-colors mr-4"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-semibold text-foreground">Post</h1>
          </div>
        </div>

        <div className="max-w-[470px] rounded-xl shadow-sm w-full mx-auto">
          <PostCard
            post={post}
            onLike={async postId => {
              if (!post) return;
              const wasLiked = post.isLiked;
              try {
                setPost({
                  ...post,
                  isLiked: !wasLiked,
                  likesCount: wasLiked ? post.likesCount - 1 : post.likesCount + 1,
                });
                if (wasLiked) await unlikePost(postId);
                else await likePost(postId);
              } catch (err) {
                setPost({ ...post, isLiked: wasLiked, likesCount: post.likesCount });
                showError('Error', 'Failed to update like. Please try again.');
              }
            }}
            onSave={async postId => {
              if (!post) return;
              const wasSaved = post.isSaved;
              try {
                setPost({ ...post, isSaved: !wasSaved });
                if (wasSaved) await unsavePost(postId);
                else await savePost(postId);
              } catch (err) {
                setPost({ ...post, isSaved: wasSaved });
                showError('Error', 'Failed to update save status. Please try again.');
              }
            }}
            onComment={() => {
              if (localCommentsDisabled) {
                showError('Comments are disabled', 'Comments are disabled by the post owner.');
              }
            }}
            onShare={() => setShareModalOpen(true)}
            onRepost={handleRepost}
            onUserClick={handleUserClick}
            onFollowToggle={handleFollowToggle}
          />

          <InlineComments
            postId={postId}
            fullPageMode
            onUserClick={handleUserClick}
            onClose={() => router.back()}
            disabled={localCommentsDisabled}
          />
        </div>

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
