import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type { TicketStatus } from '@/features/tickets/types';

interface TicketStatusBadgeProps {
  status: TicketStatus;
  className?: string;
}

const STATUS_META: Record<TicketStatus, { label: string; tone: BadgeTone }> = {
  backlog: { label: 'Backlog', tone: 'neutral' },
  ready: { label: 'Ready', tone: 'neutral' },
  in_progress: { label: 'In progress', tone: 'info' },
  blocked: { label: 'Blocked', tone: 'danger' },
  in_review: { label: 'In review', tone: 'warning' },
  done: { label: 'Done', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
};

/** Ticket status pill: always pairs a dot + text, never colour alone. */
export function TicketStatusBadge({ status, className }: TicketStatusBadgeProps) {
  const meta = STATUS_META[status];
  return (
    <Badge tone={meta.tone} className={className}>
      {meta.label}
    </Badge>
  );
}
