import type { TicketPriority, TicketStatus, TicketType } from '@/features/tickets/types';

export const TICKET_TYPE_LABELS: Record<TicketType, string> = {
  epic: 'Epic',
  user_story: 'User Story',
  task: 'Task',
  bug: 'Bug',
  improvement: 'Improvement',
  support_issue: 'Support Issue',
};

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

// The board columns and their order (MASTER FR-010 main flow).
export const BOARD_COLUMNS: readonly TicketStatus[] = [
  'backlog',
  'ready',
  'in_progress',
  'in_review',
  'blocked',
  'done',
];

export const STATUS_LABELS: Record<TicketStatus, string> = {
  backlog: 'Backlog',
  ready: 'Ready',
  in_progress: 'In progress',
  blocked: 'Blocked',
  in_review: 'In review',
  done: 'Done',
  cancelled: 'Cancelled',
};

// Column header accent dot per status (color + label, never color alone).
export const STATUS_DOT: Record<TicketStatus, string> = {
  backlog: 'bg-fg-muted',
  ready: 'bg-info',
  in_progress: 'bg-primary',
  blocked: 'bg-danger',
  in_review: 'bg-warning',
  done: 'bg-success',
  cancelled: 'bg-fg-muted',
};

// Priority ordering (high → low) for sorting within a column.
export const PRIORITY_ORDER: Record<TicketPriority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

/** A ticket is overdue when past its due date and still open. */
export function isTicketOverdue(
  ticket: { due_date: string | null; status: TicketStatus },
  now: Date = new Date(),
): boolean {
  if (ticket.due_date === null) return false;
  if (ticket.status === 'done' || ticket.status === 'cancelled') return false;
  return new Date(ticket.due_date).getTime() < now.getTime();
}

// Legal next statuses per the service state machine (kept in sync with backend).
export const ALLOWED_NEXT: Record<TicketStatus, readonly TicketStatus[]> = {
  backlog: ['ready', 'cancelled'],
  ready: ['in_progress', 'backlog', 'cancelled'],
  in_progress: ['in_review', 'blocked', 'cancelled'],
  blocked: ['in_progress', 'cancelled'],
  in_review: ['done', 'in_progress', 'cancelled'],
  done: [],
  cancelled: [],
};

/** The linear workflow shown in the drawer stepper (Blocked/Cancelled are overlays). */
export const WORKFLOW_STEPS: readonly TicketStatus[] = [
  'backlog',
  'ready',
  'in_progress',
  'in_review',
  'done',
];

// Verb label for the single "next step" button, per current status.
const NEXT_STEP: Partial<Record<TicketStatus, { to: TicketStatus; label: string }>> = {
  backlog: { to: 'ready', label: 'Mark ready' },
  ready: { to: 'in_progress', label: 'Start progress' },
  in_progress: { to: 'in_review', label: 'Send to review' },
  in_review: { to: 'done', label: 'Mark done' },
  blocked: { to: 'in_progress', label: 'Unblock' },
};

/** The primary forward action for a status, or null (done/cancelled). */
export function nextStepFor(
  status: TicketStatus,
): { to: TicketStatus; label: string } | null {
  const step = NEXT_STEP[status];
  return step && ALLOWED_NEXT[status].includes(step.to) ? step : null;
}

/** Screen-reader sentence for a status change result. */
export function movedMessage(title: string, status: TicketStatus): string {
  return `Moved "${title}" to ${STATUS_LABELS[status]}`;
}

/** "Liam O'Brien" -> "Liam O."; a single name is kept as is. */
export function shortName(name: string): string {
  const parts = name.trim().split(/\s+/);
  const last = parts[parts.length - 1] ?? '';
  return parts.length < 2 || last === '' ? name.trim() : `${parts[0]} ${last[0]}.`;
}

/** "Priya Nair" -> "P. Nair" (compact reviewer form). */
export function initialLast(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0] ?? '';
  return parts.length < 2 || first === '' ? name.trim() : `${first[0]}. ${parts[parts.length - 1]}`;
}

/** Overline project label: drops a redundant leading "Project ". */
export function projectOverline(name: string): string {
  const stripped = name.replace(/^project\s+/i, '');
  return stripped === '' ? name : stripped;
}
