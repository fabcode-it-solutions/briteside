'use client';

import { useMemo, useCallback, useState } from 'react';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminDataTable, type Column } from '@/components/admin/AdminDataTable';
import { AdminInfiniteScroll } from '@/components/admin/AdminInfiniteScroll';
import { ConfirmActionDialog, useConfirmDialog } from '@/components/admin/ConfirmActionDialog';
import SearchInput from '@/components/ui/SearchInput';
import { useAdminPosts } from '@/hooks/admin/useAdminPosts';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/contexts/ToastContext';
import type { AdminPost } from '@/types/admin';
import { Eye, Trash2, Image as ImageIcon } from 'lucide-react';

export default function AdminPostsPage() {
  const { posts, hasMore, loading, deletePost, loadMore } = useAdminPosts();
  const toast = useToast();
  const deleteDialog = useConfirmDialog();
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);

  const handleDeleteClick = useCallback(
    (postId: string) => {
      setSelectedPostId(postId);
      deleteDialog.trigger();
    },
    [deleteDialog]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!selectedPostId) return false;
    const result = await deletePost(selectedPostId, 'Removed by admin');
    if (result) {
      toast.success('Post Deleted', 'The post has been removed successfully.');
    } else {
      toast.error('Delete Failed', 'Could not delete the post.');
    }
    return result;
  }, [selectedPostId, deletePost, toast]);

  const filteredPosts = useMemo(() => {
    if (!debouncedSearch.trim()) return posts;
    const q = debouncedSearch.toLowerCase();
    return posts.filter(
      p => p.authorName.toLowerCase().includes(q) || p.authorUsername.toLowerCase().includes(q)
    );
  }, [posts, debouncedSearch]);

  const columns: Column<AdminPost>[] = useMemo(
    () => [
      {
        key: 'author',
        header: 'Author',
        render: post => (
          <div>
            <p className="text-sm font-medium">{post.authorName}</p>
            <p className="text-xs text-muted-foreground">@{post.authorUsername}</p>
          </div>
        ),
      },
      {
        key: 'caption',
        header: 'Caption',
        render: post => <p className="max-w-xs truncate text-sm">{post.caption || 'No caption'}</p>,
      },
      {
        key: 'media',
        header: 'Media',
        render: post => (
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <ImageIcon className="h-3.5 w-3.5" />
            {post.mediaUrls.length}
          </div>
        ),
      },
      {
        key: 'stats',
        header: 'Engagement',
        render: post => (
          <span className="text-sm">
            {post.likesCount} likes · {post.commentsCount} comments
          </span>
        ),
      },
      {
        key: 'visibility',
        header: 'Visibility',
        render: post => <span className="text-sm capitalize">{post.visibility}</span>,
      },
      {
        key: 'created',
        header: 'Created',
        render: post => (
          <span className="text-sm text-muted-foreground">
            {new Date(post.createdAt).toLocaleDateString()}
          </span>
        ),
      },
      {
        key: 'actions',
        header: '',
        className: 'w-20',
        render: post => (
          <div className="flex items-center gap-3">
            <Link
              href={`/admin/posts/${post.id}`}
              className="rounded-md px-2 py-1 text-sm hover:text-background bg-accent text-accent-foreground hover:bg-primary flex items-center gap-1"
              title="View post"
            >
              <Eye className="h-4 w-4" /> View
            </Link>
            <button
              onClick={() => handleDeleteClick(post.id)}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              title="Delete post"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ),
      },
    ],
    [handleDeleteClick]
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Posts" description="Manage platform posts" />

      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search by author name or username..."
        className="sm:w-80"
      />

      <AdminInfiniteScroll hasMore={hasMore} loadMore={loadMore} loading={loading}>
        <AdminDataTable
          columns={columns}
          data={filteredPosts}
          keyExtractor={post => post.id}
          loading={loading}
          emptyMessage="No posts found."
        />
      </AdminInfiniteScroll>

      <ConfirmActionDialog
        open={deleteDialog.open}
        onOpenChange={deleteDialog.onOpenChange}
        title="Delete Post"
        description="This action cannot be undone. Are you sure you want to delete this post?"
        actionLabel="Delete"
        variant="destructive"
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
