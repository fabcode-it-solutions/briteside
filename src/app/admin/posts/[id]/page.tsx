'use client';

import { use, useCallback } from 'react';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { ConfirmActionDialog, useConfirmDialog } from '@/components/admin/ConfirmActionDialog';
import { useAdminPostDetail } from '@/hooks/admin/useAdminPosts';
import { useAdminPosts } from '@/hooks/admin/useAdminPosts';
import {
  ArrowLeft,
  Trash2,
  Image as ImageIcon,
  Heart,
  MessageSquare,
  Eye,
  Share2,
  MapPin,
  Tag,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/contexts/ToastContext';

export default function AdminPostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { post, loading, error } = useAdminPostDetail(id);
  const { deletePost } = useAdminPosts();
  const deleteDialog = useConfirmDialog();
  const toast = useToast();

  const handleDelete = useCallback(async () => {
    const result = await deletePost(id, 'Removed by admin');
    if (result) {
      toast.success('Post Deleted', 'The post has been removed successfully.');
      router.refresh();
      router.push('/admin/posts');
    } else {
      toast.error('Delete Failed', 'Could not delete the post.');
    }
    return result;
  }, [deletePost, id, router, toast]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-4 w-24 rounded bg-muted" />
        <div className="flex items-center justify-between">
          <div className="h-7 w-32 rounded bg-muted" />
          <div className="h-9 w-28 rounded-md bg-muted" />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {/* Media skeleton */}
          <div className="rounded-lg border bg-card p-6 space-y-4">
            <div className="h-5 w-24 rounded bg-muted" />
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-md bg-muted" />
              ))}
            </div>
          </div>
          {/* Post info + engagement skeleton */}
          <div className="space-y-4">
            <div className="rounded-lg border bg-card p-6 space-y-4">
              <div className="h-5 w-20 rounded bg-muted" />
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex justify-between">
                  <div className="h-4 w-20 rounded bg-muted" />
                  <div className="h-4 w-32 rounded bg-muted" />
                </div>
              ))}
            </div>
            <div className="rounded-lg border bg-card p-6 space-y-3">
              <div className="h-5 w-24 rounded bg-muted" />
              <div className="flex gap-6">
                <div className="h-4 w-16 rounded bg-muted" />
                <div className="h-4 w-20 rounded bg-muted" />
              </div>
            </div>
          </div>
        </div>
        {/* Caption skeleton */}
        <div className="rounded-lg border bg-card p-6 space-y-2">
          <div className="h-5 w-20 rounded bg-muted" />
          <div className="space-y-1.5">
            <div className="h-4 w-full rounded bg-muted" />
            <div className="h-4 w-4/5 rounded bg-muted" />
            <div className="h-4 w-3/5 rounded bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/posts"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Posts
        </Link>
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
          <p className="text-sm text-destructive">{error ?? 'Post not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/posts"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Posts
      </Link>

      <AdminPageHeader title="Post Detail">
        <button
          onClick={deleteDialog.trigger}
          className="inline-flex items-center gap-2 rounded-md bg-destructive px-3 py-2 text-sm font-medium text-destructive-foreground hover:bg-destructive/90"
        >
          <Trash2 className="h-4 w-4" /> Delete Post
        </button>
      </AdminPageHeader>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Media Gallery */}
        <div className="rounded-lg border bg-card p-6 space-y-4">
          <h3 className="text-lg font-semibold">
            Media
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({post?.mediaUrls?.length || 0} {post?.mediaUrls?.length === 1 ? 'file' : 'files'})
            </span>
          </h3>
          {post?.mediaUrls?.length === 0 ? (
            <div className="flex h-40 items-center justify-center rounded-md border bg-muted/30">
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <ImageIcon className="h-8 w-8" />
                <p className="text-sm">No media</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {post?.mediaUrls?.map((url, i) => {
                const isVideo = url.includes('video') || /\.(mp4|webm|ogg|mov)$/i.test(url);

                return (
                  <a
                    key={i}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative aspect-square overflow-hidden rounded-md border bg-muted"
                  >
                    {isVideo ? (
                      <video
                        src={url}
                        className="h-full w-full object-cover"
                        muted
                        loop
                        playsInline
                        autoPlay
                        // onMouseEnter={e => e.currentTarget.play()}
                        // onMouseLeave={e => e.currentTarget.play()}
                      />
                    ) : (
                      <img
                        src={url}
                        alt={`Media ${i + 1}`}
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                        loading="lazy"
                        onError={e => {
                          const target = e.currentTarget as HTMLImageElement;
                          target.style.display = 'none';
                          const parent = target.parentElement;
                          if (parent) {
                            parent.innerHTML =
                              '<div class="flex h-full items-center justify-center text-muted-foreground text-xs">Unable to load</div>';
                          }
                        }}
                      />
                    )}
                  </a>
                );
              })}
            </div>
          )}
        </div>

        {/* Post Metadata */}
        <div className="space-y-4">
          <div className="rounded-lg border bg-card p-6 space-y-4">
            <h3 className="text-lg font-semibold">Post Info</h3>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Author</dt>
                <dd>
                  {post.userId ? (
                    <Link
                      href={`/admin/users/${post.userId}`}
                      className="font-medium hover:underline text-primary"
                    >
                      {post.authorName}
                    </Link>
                  ) : (
                    <span className="font-medium">{post.authorName}</span>
                  )}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Username</dt>
                <dd>@{post.authorUsername}</dd>
              </div>
              {post.location ? (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Location</dt>
                  <dd className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {post.location}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Visibility</dt>
                <dd className="capitalize">{post.visibility}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Created</dt>
                <dd>{new Date(post.createdAt).toLocaleString()}</dd>
              </div>
              {post.updatedAt && post.updatedAt !== post.createdAt ? (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Updated</dt>
                  <dd>{new Date(post.updatedAt).toLocaleString()}</dd>
                </div>
              ) : null}
            </dl>
          </div>

          {/* Engagement */}
          <div className="rounded-lg border bg-card p-6 space-y-3">
            <h3 className="text-lg font-semibold">Engagement</h3>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 text-sm">
                <Heart className="h-4 w-4 text-rose-500" />
                <span>{post.likesCount} likes</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <MessageSquare className="h-4 w-4 text-blue-500" />
                <span>{post.commentsCount} comments</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Eye className="h-4 w-4 text-muted-foreground" />
                <span>{post.viewsCount} views</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Share2 className="h-4 w-4 text-muted-foreground" />
                <span>{post.sharesCount} shares</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tags */}
      {post.tags?.length > 0 ? (
        <div className="rounded-lg border bg-card p-6 space-y-2">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Tag className="h-4 w-4" />
            Tags
          </h3>
          <div className="flex flex-wrap gap-2">
            {post.tags.map(tag => (
              <span
                key={tag}
                className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {/* Caption */}
      {post.caption ? (
        <div className="rounded-lg border bg-card p-6 space-y-2">
          <h3 className="text-lg font-semibold">Caption</h3>
          <p className="text-sm whitespace-pre-wrap">{post.caption}</p>
        </div>
      ) : null}

      <ConfirmActionDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title="Delete Post"
        description="This action cannot be undone. Are you sure you want to delete this post?"
        actionLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
      />
    </div>
  );
}
