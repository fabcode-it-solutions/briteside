'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminDataTable, type Column } from '@/components/admin/AdminDataTable';
import { AdminInfiniteScroll } from '@/components/admin/AdminInfiniteScroll';
import SearchInput from '@/components/ui/SearchInput';
import { Badge } from '@/components/ui/Badge';
import { useAdminGroups } from '@/hooks/admin/useAdminGroups';
import { useDebounce } from '@/hooks/useDebounce';
import type { AdminGroup } from '@/types/admin';
import { Eye } from 'lucide-react';
import { Suspense } from 'react';
export default function AdminGroupsPage() {
  const [search, setSearch] = useState('');
  const { groups, hasMore, loading, fetchGroups, loadMore } = useAdminGroups();
  const debouncedSearch = useDebounce(search, 500);

  useEffect(() => {
    fetchGroups({ search: debouncedSearch, page: 1 });
  }, [debouncedSearch]); // eslint-disable-line react-hooks/exhaustive-deps

  const columns: Column<AdminGroup>[] = useMemo(
    () => [
      {
        key: 'name',
        header: 'Group',
        render: group => (
          <div>
            <p className="font-medium">{group.name}</p>
            <p className="text-xs text-muted-foreground">by {group.creatorName}</p>
          </div>
        ),
      },
      {
        key: 'visibility',
        header: 'Visibility',
        render: group => (
          <Badge variant={group.isPublic ? 'default' : 'secondary'}>
            {group.isPublic ? 'Public' : 'Private'}
          </Badge>
        ),
      },
      {
        key: 'members',
        header: 'Members',
        render: group => <span className="text-sm">{group.memberCount}</span>,
      },
      {
        key: 'location',
        header: 'Location',
        render: group => (
          <span className="text-sm text-muted-foreground">
            {[group.city, group.country].filter(Boolean).join(', ') || 'N/A'}
          </span>
        ),
      },
      {
        key: 'type',
        header: 'Type',
        render: group => (
          <Badge variant={group.isPaid ? 'default' : 'outline'}>
            {group.isPaid ? 'Paid' : 'Free'}
          </Badge>
        ),
      },
      {
        key: 'created',
        header: 'Created',
        render: group => (
          <span className="text-sm text-muted-foreground">
            {new Date(group.createdAt).toLocaleDateString()}
          </span>
        ),
      },
      {
        key: 'actions',
        header: '',
        className: 'w-12',
        render: group => (
          <Link
            href={`/admin/groups/${group.id}`}
            className="rounded-md px-2 py-1 text-sm hover:text-background bg-accent text-accent-foreground hover:bg-primary flex items-center gap-1"
          >
            <Eye className="h-3.5 w-3.5" /> View
          </Link>
        ),
      },
    ],
    []
  );

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div className="space-y-6">
        <AdminPageHeader title="Groups" description="Manage platform groups" />

        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search groups..."
          className="sm:w-80"
        />

        <AdminInfiniteScroll hasMore={hasMore} loadMore={loadMore} loading={loading}>
          <AdminDataTable
            columns={columns}
            data={groups}
            keyExtractor={group => group.id}
            loading={loading}
            emptyMessage="No groups found."
          />
        </AdminInfiniteScroll>
      </div>
    </Suspense>
  );
}
