'use client';

import { useState, useCallback, useMemo } from 'react';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminDataTable, type Column } from '@/components/admin/AdminDataTable';
import { AdminInfiniteScroll } from '@/components/admin/AdminInfiniteScroll';
import { ContactMessageStatusBadge } from '@/components/admin/StatusBadges';
import { useAdminContactMessages } from '@/hooks/admin/useAdminContactMessages';
import type { ContactMessage, ContactMessageStatus } from '@/types/admin';
import { Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/Dialog';
import { useToast } from '@/contexts/ToastContext';

export default function AdminMessagesPage() {
  const { messages, hasMore, loading, fetchMessages, updateStatus, loadMore } =
    useAdminContactMessages();
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const toast = useToast();

  const handleStatusChange = useCallback(
    async (messageId: string, status: ContactMessageStatus) => {
      setUpdatingStatus(true);
      const result = await updateStatus(messageId, { status });
      setUpdatingStatus(false);
      setSelectedMessage(null);
      if (result) {
        toast.success('Status Updated', `Message marked as ${status}.`);
      } else {
        toast.error('Update Failed', 'Could not update message status.');
      }
    },
    [updateStatus, toast]
  );

  const columns: Column<ContactMessage>[] = useMemo(
    () => [
      {
        key: 'sender',
        header: 'Sender',
        render: msg => (
          <div>
            <p className="text-sm font-medium">
              {msg.firstName} {msg.lastName}
            </p>
            <p className="text-xs text-muted-foreground">{msg.email}</p>
          </div>
        ),
      },
      {
        key: 'subject',
        header: 'Subject',
        render: msg => <span className="text-sm">{msg.subject}</span>,
      },
      {
        key: 'message',
        header: 'Message',
        render: msg => (
          <p className="max-w-xs truncate text-sm text-muted-foreground">{msg.message}</p>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: msg => <ContactMessageStatusBadge status={msg.status} />,
      },
      {
        key: 'date',
        header: 'Date',
        render: msg => (
          <span className="text-sm text-muted-foreground">
            {new Date(msg.createdAt).toLocaleDateString()}
          </span>
        ),
      },
      {
        key: 'actions',
        header: '',
        className: 'w-20',
        render: msg => (
          <button
            onClick={() => setSelectedMessage(msg)}
            className="rounded-md px-2 py-1 text-sm hover:text-background bg-accent text-accent-foreground hover:bg-primary flex items-center gap-1"
          >
            <Eye className="h-3.5 w-3.5" /> View
          </button>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader title="Contact Messages" description="Manage incoming contact messages" />

      <AdminInfiniteScroll hasMore={hasMore} loadMore={loadMore} loading={loading}>
        <AdminDataTable
          columns={columns}
          data={messages}
          keyExtractor={msg => msg.id}
          loading={loading}
          emptyMessage="No contact messages found."
        />
      </AdminInfiniteScroll>

      {/* Message Detail Modal */}
      <Dialog open={!!selectedMessage} onOpenChange={open => !open && setSelectedMessage(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Message Details</DialogTitle>
          </DialogHeader>

          {selectedMessage ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-md border p-3">
                  <p className="text-xs text-muted-foreground mb-1">Name</p>
                  <p className="text-sm font-medium">
                    {selectedMessage.firstName} {selectedMessage.lastName}
                  </p>
                </div>
                <div className="rounded-md border p-3">
                  <p className="text-xs text-muted-foreground mb-1">Email</p>
                  <p className="text-sm">{selectedMessage.email}</p>
                </div>
              </div>

              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground mb-1">Subject</p>
                <p className="text-sm font-medium">{selectedMessage.subject}</p>
              </div>

              <div className="rounded-md border p-3">
                <p className="text-xs text-muted-foreground mb-1">Message</p>
                <p className="text-sm whitespace-pre-wrap">{selectedMessage.message}</p>
              </div>

              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Status</p>
                  <ContactMessageStatusBadge status={selectedMessage.status} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {new Date(selectedMessage.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {(['new', 'read', 'archived'] as ContactMessageStatus[]).map(status => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(selectedMessage.id, status)}
                    disabled={updatingStatus || selectedMessage.status === status}
                    className="rounded-md border border-input px-3 py-1.5 text-sm capitalize hover:bg-accent disabled:opacity-50"
                  >
                    Mark as {status}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
