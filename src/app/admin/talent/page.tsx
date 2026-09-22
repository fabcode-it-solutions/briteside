'use client';

import { useState, useCallback, useMemo } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminDataTable, type Column } from '@/components/admin/AdminDataTable';
import { AdminInfiniteScroll } from '@/components/admin/AdminInfiniteScroll';
import { Badge } from '@/components/ui/Badge';
import { useAdminTalent } from '@/hooks/admin/useAdminTalent';
import type { TalentProfile, AdminTalentParams } from '@/types/admin';
import { CheckCircle, XCircle, Star, Video, DollarSign, Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { useToast } from '@/contexts/ToastContext';

export default function AdminTalentPage() {
  const [filterVerified, setFilterVerified] = useState<string>('');
  const [selectedProfile, setSelectedProfile] = useState<TalentProfile | null>(null);
  const { profiles, hasMore, loading, fetchTalent, verifyTalent, loadMore } = useAdminTalent();
  const toast = useToast();

  const handleFilterChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const value = e.target.value;
      setFilterVerified(value);
      const params: AdminTalentParams = { page: 1 };
      if (value) params.isVerified = value;
      fetchTalent(params);
    },
    [fetchTalent]
  );

  const handleVerify = useCallback(
    async (profileId: string, isVerified: boolean) => {
      const result = await verifyTalent(profileId, isVerified);
      setSelectedProfile(null);
      if (result) {
        toast.success(
          isVerified ? 'Talent Verified' : 'Verification Removed',
          isVerified ? 'The talent has been verified.' : 'Verification has been removed.'
        );
      } else {
        toast.error('Verify Failed', 'Could not update verification status.');
      }
    },
    [verifyTalent, toast]
  );

  const columns: Column<TalentProfile>[] = useMemo(
    () => [
      {
        key: 'user',
        header: 'Talent',
        render: profile => (
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
              {profile.user.firstName[0]}
              {profile.user.lastName[0]}
            </div>
            <div>
              <p className="text-sm font-medium">
                {profile.user.firstName} {profile.user.lastName}
              </p>
              <p className="text-xs text-muted-foreground">@{profile.user.username}</p>
            </div>
          </div>
        ),
      },
      {
        key: 'category',
        header: 'Category',
        render: profile => <Badge variant="outline">{profile.category}</Badge>,
      },
      {
        key: 'title',
        header: 'Title',
        render: profile => <span className="text-sm">{profile.title}</span>,
      },
      {
        key: 'rating',
        header: 'Rating',
        render: profile => (
          <div className="flex items-center gap-1 text-sm">
            <Star className="h-3.5 w-3.5 text-yellow-500" />
            {profile.rating} ({profile.reviewCount})
          </div>
        ),
      },
      {
        key: 'sessions',
        header: 'Sessions',
        render: profile => <span className="text-sm">{profile.totalSessions}</span>,
      },
      {
        key: 'status',
        header: 'Status',
        render: profile =>
          profile.isVerified ? (
            <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Verified</Badge>
          ) : (
            <Badge variant="secondary">Unverified</Badge>
          ),
      },
      {
        key: 'actions',
        header: '',
        className: 'w-24',
        render: profile => (
          <button
            onClick={() => setSelectedProfile(profile)}
            className="rounded-md px-2 py-1 text-sm hover:text-background bg-accent text-accent-foreground hover:bg-primary flex items-center gap-1"
          >
            <Eye className="w-3.5 h-3.5" />
            View
          </button>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Talent" description="Manage talent verification" />

      <select
        aria-label="Filter by verification status"
        value={filterVerified}
        onChange={handleFilterChange}
        className="rounded-md border border-input bg-background px-3 py-2 text-sm"
      >
        <option value="">All</option>
        <option value="true">Verified</option>
        <option value="false">Unverified</option>
      </select>

      <AdminInfiniteScroll hasMore={hasMore} loadMore={loadMore} loading={loading}>
        <AdminDataTable
          columns={columns}
          data={profiles}
          keyExtractor={p => p.id}
          loading={loading}
          emptyMessage="No talent profiles found."
        />
      </AdminInfiniteScroll>

      <Dialog open={!!selectedProfile} onOpenChange={open => !open && setSelectedProfile(null)}>
        <DialogContent>
          {selectedProfile ? (
            <>
              <DialogHeader className="mb-2">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                    {selectedProfile.user.firstName[0]}
                    {selectedProfile.user.lastName[0]}
                  </div>
                  <div>
                    <DialogTitle>
                      {selectedProfile.user.firstName} {selectedProfile.user.lastName}
                    </DialogTitle>
                    <p className="text-sm text-muted-foreground">
                      @{selectedProfile.user.username}
                    </p>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Category</p>
                    <p className="text-sm font-medium">{selectedProfile.category}</p>
                  </div>
                  <div className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Title</p>
                    <p className="text-sm font-medium">{selectedProfile.title}</p>
                  </div>
                </div>

                {selectedProfile.bio ? (
                  <div className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Bio</p>
                    <p className="text-sm">{selectedProfile.bio}</p>
                  </div>
                ) : null}

                {selectedProfile.location ? (
                  <div className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground mb-1">Location</p>
                    <p className="text-sm">{selectedProfile.location}</p>
                  </div>
                ) : null}

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-md border p-3 text-center">
                    <Star className="h-4 w-4 text-yellow-500 mx-auto mb-1" />
                    <p className="text-lg font-semibold">{selectedProfile.rating}</p>
                    <p className="text-xs text-muted-foreground">
                      {selectedProfile.reviewCount} reviews
                    </p>
                  </div>
                  <div className="rounded-md border p-3 text-center">
                    <Video className="h-4 w-4  text-primary dark:text-white mx-auto mb-1" />
                    <p className="text-lg font-semibold">{selectedProfile.totalSessions}</p>
                    <p className="text-xs text-muted-foreground">Sessions</p>
                  </div>
                  <div className="rounded-md border p-3 text-center">
                    <DollarSign className="h-4 w-4  text-primary dark:text-white mx-auto mb-1" />
                    <p className="text-lg font-semibold">${selectedProfile.priorityMessageFee}</p>
                    <p className="text-xs text-muted-foreground">Priority Msg</p>
                  </div>
                </div>

                {/* Rates */}
                <div className="rounded-md border p-3">
                  <p className="text-xs text-muted-foreground mb-2">Session Rates</p>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(selectedProfile.rates).map(([minutes, price]) => (
                      <div
                        key={minutes}
                        className="flex items-center justify-between rounded bg-muted/50 px-3 py-1.5"
                      >
                        <span className="text-sm">{minutes} min</span>
                        <span className="text-sm font-medium">${price}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedProfile.languages.length > 0 ? (
                  <div className="rounded-md border p-3">
                    <p className="text-xs text-muted-foreground mb-2">Languages</p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedProfile.languages.map(lang => (
                        <Badge key={lang} variant="outline" className="text-xs">
                          {lang}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <p className="text-sm font-medium">
                      {selectedProfile.isVerified ? 'Verified' : 'Unverified'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {selectedProfile.isActive ? 'Active' : 'Inactive'} · Joined{' '}
                      {new Date(selectedProfile.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleVerify(selectedProfile.id, !selectedProfile.isVerified)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium ${
                      selectedProfile.isVerified
                        ? 'bg-destructive/10 text-destructive hover:bg-destructive/20'
                        : 'bg-green-500/10 text-green-500 hover:bg-green-500/20'
                    }`}
                  >
                    {selectedProfile.isVerified ? (
                      <>
                        <XCircle className="h-4 w-4" /> Unverify
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4" /> Verify
                      </>
                    )}
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
