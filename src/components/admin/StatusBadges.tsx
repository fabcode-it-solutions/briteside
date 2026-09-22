import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import type {
  ReportStatus,
  EventStatus,
  ReservationStatus,
  ContactMessageStatus,
} from '@/types/admin';

const reportStatusConfig: Record<ReportStatus, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' },
  reviewed: { label: 'Reviewed', className: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
  resolved: { label: 'Resolved', className: 'bg-green-500/10 text-green-500 border-green-500/20' },
  dismissed: { label: 'Dismissed', className: 'bg-gray-500/10 text-gray-400 border-gray-500/20' },
};

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  const config = reportStatusConfig[status];
  return <Badge className={cn('capitalize', config.className)}>{config.label}</Badge>;
}

const eventStatusConfig: Record<EventStatus, { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'bg-gray-500/10 text-gray-400 border-gray-500/20' },
  published: {
    label: 'Published',
    className: 'bg-green-500/10 text-green-500 border-green-500/20',
  },
  cancelled: { label: 'Cancelled', className: 'bg-red-500/10 text-red-500 border-red-500/20' },
  completed: { label: 'Completed', className: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
};

export function EventStatusBadge({ status }: { status: EventStatus }) {
  const config = eventStatusConfig[status];
  return <Badge className={cn('capitalize', config.className)}>{config.label}</Badge>;
}

const reservationStatusConfig: Record<ReservationStatus, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' },
  approved: { label: 'Approved', className: 'bg-green-500/10 text-green-500 border-green-500/20' },
  rejected: { label: 'Rejected', className: 'bg-red-500/10 text-red-500 border-red-500/20' },
};

export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  const config = reservationStatusConfig[status];
  return <Badge className={cn('capitalize', config.className)}>{config.label}</Badge>;
}

const contactMessageStatusConfig: Record<
  ContactMessageStatus,
  { label: string; className: string }
> = {
  new: { label: 'New', className: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
  sent: { label: 'Sent', className: 'bg-green-500/10 text-green-500 border-green-500/20' },
  failed: { label: 'Failed', className: 'bg-red-500/10 text-red-500 border-red-500/20' },
  read: { label: 'Read', className: 'bg-gray-500/10 text-gray-400 border-gray-500/20' },
  archived: { label: 'Archived', className: 'bg-gray-500/10 text-gray-400 border-gray-500/20' },
};

export function ContactMessageStatusBadge({ status }: { status: ContactMessageStatus }) {
  const config = contactMessageStatusConfig[status];
  return <Badge className={cn('capitalize', config.className)}>{config.label}</Badge>;
}
