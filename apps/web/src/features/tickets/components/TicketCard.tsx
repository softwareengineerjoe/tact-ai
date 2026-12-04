import type { ComponentType, DragEvent } from 'react';

import {
  AlertTriangleIcon,
  CheckIcon,
} from '@/components/icons';
import {
  BugIcon,
  EpicIcon,
  ImprovementIcon,
  StoryIcon,
  SupportIcon,
  TaskIcon,
} from '@/components/icons/ticketIcons';
import {
  Avatar,
  CARD_OPEN_RING,
  CardActionsMenu,
  DueDate,
  MenuItem,
  MenuSeparator,
  MetaItem,
  MetaRow,
  PriorityIndicator,
  cardAccent,
} from '@/components/ui';
import { cardClasses } from '@/components/ui/cardClasses';
import { useHasPermission } from '@/hooks/usePermissions';
import type { Ticket, TicketStatus } from '@/features/tickets/types';
import { cn } from '@/utils/cn';
import {
  ALLOWED_NEXT,
  STATUS_DOT,
  STATUS_LABELS,
  initialLast,
  projectOverline,
  shortName,
  isTicketOverdue,
} from '../utils';

interface TicketCardProps {
  ticket: Ticket;
  onOpen: (ticketId: string) => void;
  /** Project name chip, shown on the cross-project board only. */
  projectName?: string;
  /** This ticket is the one shown in the drawer. */
  open?: boolean;
  /** Called with the chosen status from the "Move to" menu (needs tickets.transition). */
  onMove?: (ticket: Ticket, status: TicketStatus) => void;
  /** Drag handlers; supplied by the board for roles that may move tickets. */
  dragging?: boolean;
  onDragStart?: (ticket: Ticket, event: DragEvent<HTMLElement>) => void;
  onDragEnd?: () => void;
  /** Open the "Move to" menu upwards (cards near the bottom of a lane). */
  menuPlacement?: 'bottom' | 'top';
}

type TypeMeta = {
  Icon: ComponentType<{ className?: string }>;
  label: string;
  tone: string;
};

const NEUTRAL = 'bg-surface-muted text-fg-body';

// Visible label + icon + tone per type; the text carries the meaning, the icon supports it.
const TYPE_META: Record<Ticket['ticket_type'], TypeMeta> = {
  bug: { Icon: BugIcon, label: 'Bug', tone: 'bg-danger-subtle text-danger' },
  user_story: { Icon: StoryIcon, label: 'Story', tone: 'bg-success-subtle text-success' },
  task: { Icon: TaskIcon, label: 'Task', tone: NEUTRAL },
  epic: { Icon: EpicIcon, label: 'Epic', tone: 'bg-primary-subtle text-primary' },
  improvement: { Icon: ImprovementIcon, label: 'Improvement', tone: NEUTRAL },
  support_issue: { Icon: SupportIcon, label: 'Support', tone: NEUTRAL },
};

function StatusDot({ status }: { status: TicketStatus }) {
  return (
    <span className='flex h-4 w-4 items-center justify-center'>
      <span className={cn('h-2 w-2 rounded-full', STATUS_DOT[status])} />
    </span>
  );
}

/**
 * Compact board card. The whole card is one button that opens the drawer; the
 * "..." move menu is a sibling (never nested) and only exists for roles that
 * can change status. Presentational apart from the permission check.
 */
export function TicketCard({
  ticket,
  onOpen,
  projectName,
  open = false,
  onMove,
  dragging = false,
  onDragStart,
  onDragEnd,
  menuPlacement = 'bottom',
}: TicketCardProps) {
  const canTransition = useHasPermission()('tickets.transition');
  const overdue = isTicketOverdue(ticket);
  const type = TYPE_META[ticket.ticket_type];
  const finished = ticket.status === 'done' || ticket.status === 'cancelled';
  const blocked = ticket.status === 'blocked';
  const targets = ALLOWED_NEXT[ticket.status];
  const showMenu = canTransition && onMove !== undefined && targets.length > 0;
  const draggable = canTransition && onDragStart !== undefined;
  const moveTargets = targets.filter((status) => status !== 'cancelled');

  return (
    <div className={cn('group relative', dragging && 'opacity-50')}>
      <button
        type='button'
        onClick={() => onOpen(ticket.id)}
        aria-haspopup='dialog'
        draggable={draggable || undefined}
        onDragStart={draggable ? (event) => onDragStart?.(ticket, event) : undefined}
        onDragEnd={draggable ? onDragEnd : undefined}
        className={cardClasses({
          padding: 'none',
          interactive: true,
          className: cn(
            'flex w-full flex-col gap-2 p-3 text-left shadow-xs',
            cardAccent(blocked ? 'danger' : null),
            open && CARD_OPEN_RING,
            draggable && 'active:cursor-grabbing',
          ),
        })}
      >
        <span className={cn('flex min-h-5 items-center justify-between gap-2', showMenu && 'pr-6')}>
          {projectName ? (
            <span
              className='min-w-0 truncate text-caption font-medium text-fg-muted'
              title={projectName}
            >
              <span className='sr-only'>Project: </span>
              {projectOverline(projectName)}
            </span>
          ) : (
            <span />
          )}
          <span
            className={cn(
              'inline-flex shrink-0 items-center gap-1 rounded-sm px-1.5 py-0.5 text-caption font-medium',
              type.tone,
            )}
          >
            <type.Icon className='h-3.5 w-3.5' />
            <span className='sr-only'>Type: </span>
            {type.label}
          </span>
        </span>

        <span className='flex items-start gap-1.5'>
          {/* Leading check: a trailing icon wrapped onto its own line on long titles. */}
          {ticket.status === 'done' ? (
            <CheckIcon aria-hidden className='mt-0.5 h-4 w-4 shrink-0 text-success' />
          ) : null}
          <span
            className={cn(
              'line-clamp-2 min-w-0 text-sm font-semibold',
              finished ? 'text-fg-muted' : 'text-fg',
            )}
          >
            {ticket.title}
            {ticket.status === 'done' ? <span className='sr-only'> (done)</span> : null}
          </span>
        </span>

        <MetaRow wrap className='text-fg-body'>
          <PriorityIndicator priority={ticket.priority} showLabel />
          {ticket.story_points !== null ? (
            <MetaItem label='Story points'>
              <span className='tabular-nums'>{ticket.story_points} pts</span>
            </MetaItem>
          ) : null}
          {finished ? null : <DueDate date={ticket.due_date} overdue={overdue} words />}
        </MetaRow>

        {blocked && ticket.blocker_reason ? (
          <span className='flex items-start gap-1.5 text-caption text-danger'>
            <AlertTriangleIcon aria-hidden className='mt-0.5 h-3.5 w-3.5 shrink-0' />
            <span className='line-clamp-2'>
              <span className='font-semibold'>Blocked:</span> {ticket.blocker_reason}
            </span>
          </span>
        ) : null}

        <MetaRow
          className='justify-between border-t border-border pt-2'
          end={
            ticket.status === 'in_review' && ticket.reviewer_name ? (
              <span className='text-fg-muted' title={ticket.reviewer_name}>
                Review: {initialLast(ticket.reviewer_name)}
              </span>
            ) : undefined
          }
        >
          {ticket.assignee_name ? (
            <span className='inline-flex min-w-0 items-center gap-1.5' title={ticket.assignee_name}>
              <Avatar name={ticket.assignee_name} size='sm' />
              <span className='sr-only'>Assignee: </span>
              <span className='truncate text-fg-body'>{shortName(ticket.assignee_name)}</span>
            </span>
          ) : (
            <span className='inline-flex items-center gap-1.5'>
              <span
                aria-hidden
                className='block h-6 w-6 rounded-full border border-dashed border-border-strong'
              />
              <span>Unassigned</span>
            </span>
          )}
        </MetaRow>
      </button>

      {showMenu ? (
        <CardActionsMenu title={ticket.title} placement={menuPlacement}>
          <MenuItem onSelect={() => onOpen(ticket.id)}>Open</MenuItem>
          <MenuSeparator />
          <div role='presentation' className='px-3 py-1 text-overline uppercase text-fg-muted'>
            Move to
          </div>
          {moveTargets.map((status) => (
            <MenuItem
              key={status}
              icon={<StatusDot status={status} />}
              onSelect={() => onMove?.(ticket, status)}
            >
              {status === 'blocked' ? 'Block…' : STATUS_LABELS[status]}
            </MenuItem>
          ))}
          {targets.includes('cancelled') ? (
            <>
              <MenuSeparator />
              <MenuItem danger onSelect={() => onMove?.(ticket, 'cancelled')}>
                Cancel ticket
              </MenuItem>
            </>
          ) : null}
        </CardActionsMenu>
      ) : null}
    </div>
  );
}
