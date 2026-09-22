'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminDataTable, type Column } from '@/components/admin/AdminDataTable';
import { AdminInfiniteScroll } from '@/components/admin/AdminInfiniteScroll';
import SearchInput from '@/components/ui/SearchInput';
import { Badge } from '@/components/ui/Badge';
import { useAdminUsers } from '@/hooks/admin/useAdminUsers';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminUser, AdminUserParams } from '@/types/admin';
import { Eye, MoreHorizontal, Ban, Trash2 } from 'lucide-react';

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const { users, hasMore, loading, fetchUsers, loadMore } = useAdminUsers();
  const debouncedSearch = useDebounce(search, 500);

  useEffect(() => {
    const params: AdminUserParams = { search: debouncedSearch, page: 1 };
    if (statusFilter) params.status = statusFilter as AdminUserParams['status'];
    fetchUsers(params);
  }, [debouncedSearch, statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleStatusFilter = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
  }, []);

  const columns: Column<AdminUser>[] = useMemo(
    () => [
      {
        key: 'user',
        header: 'User',
        render: user => (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
              {user.firstName?.[0]}
              {user.lastName?.[0]}
            </div>
            <div>
              <p className="font-medium">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-muted-foreground">@{user.username}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'email',
        header: 'Email',
        render: user => <span className="text-sm">{user.email}</span>,
      },
      {
        key: 'status',
        header: 'Status',
        render: user => {
          if (user.deletedAt) return <Badge variant="destructive">Deleted</Badge>;
          if (user.isSuspended)
            return (
              <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">
                Suspended
              </Badge>
            );
          return (
            <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Active</Badge>
          );
        },
      },
      {
        key: 'verified',
        header: 'Verified',
        render: user => <span className="text-sm">{user.isEmailVerified ? '✓' : '✗'}</span>,
      },
      {
        key: 'joined',
        header: 'Joined',
        render: user => (
          <span className="text-sm text-muted-foreground">
            {new Date(user.createdAt).toLocaleDateString()}
          </span>
        ),
      },
      {
        key: 'actions',
        header: '',
        className: 'w-12',
        render: user => (
          <Link
            href={`/admin/users/${user.id}`}
            className="rounded-md px-2 py-1 text-sm hover:text-background bg-accent text-accent-foreground hover:bg-primary flex items-center gap-1"
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </Link>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Users" description="Manage platform users" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search users..."
          className="sm:w-80"
        />
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={handleStatusFilter}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="deleted">Deleted</option>
        </select>
      </div>

      <AdminInfiniteScroll hasMore={hasMore} loadMore={loadMore} loading={loading}>
        <AdminDataTable
          columns={columns}
          data={users}
          keyExtractor={user => user.id}
          loading={loading}
          emptyMessage="No users found."
        />
      </AdminInfiniteScroll>
    </div>
  );
}
