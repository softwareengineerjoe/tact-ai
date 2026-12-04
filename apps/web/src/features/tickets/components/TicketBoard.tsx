import { useState, type DragEvent } from 'react';

import { ConfirmDialog } from '@/components/shared';
import { Button } from '@/components/ui';
import { useHasPermission } from '@/hooks/usePermissions';
import { cn } from '@/utils/cn';
import type { Ticket, TicketStatus } from '@/features/tickets/types';
import {
  ALLOWED_NEXT,
  BOARD_COLUMNS,
  PRIORITY_ORDER,
  STATUS_DOT,
  STATUS_LABELS,
} from '../utils';
import { TicketCard } from './TicketCard';

interface TicketBoardProps {
  tickets: readonly Ticket[];
  onOpen: (ticketId: string) => void;
  /** Lookup of project id → name for the project chip (omit when one project is filtered). */
  projectNames?: Record<string, string>;
  /** The ticket currently shown in the drawer. */
  openTicketId?: string | null;
  /** Move a ticket to a status (not called for Blocked, which needs a reason). */
  onMove?: (ticket: Ticket, status: TicketStatus) => void;
  /** Blocking needs a reason, so the board hands off to the drawer's block flow. */
  onBlock?: (ticketId: string) => void;
}

/**
 * Status board (MASTER FR-010). At `lg+` one lane per status that has tickets,
 * in workflow order, sized to fit the width (a toggle reveals the empty lanes);
 * below `lg` the same sections stack and empty ones are hidden. Roles that can
 * change status can drag cards onto the lanes the workflow allows.
 */
export function TicketBoard({
  tickets,
  onOpen,
  projectNames = {},
  openTicketId = null,
  onMove,
  onBlock,
}: TicketBoardProps) {
  const canTransition = useHasPermission()('tickets.transition') && onMove !== undefined;
  const [showEmpty, setShowEmpty] = useState(false);
  const [dragging, setDragging] = useState<Ticket | null>(null);
  // Empty lanes that are valid targets appear once the drag is under way.
  const [revealTargets, setRevealTargets] = useState(false);
  const [overStatus, setOverStatus] = useState<TicketStatus | null>(null);
  const [pendingCancel, setPendingCancel] = useState<Ticket | null>(null);

  const allGroups = BOARD_COLUMNS.map((status) => ({
    status,
    tickets: tickets
      .filter((t) => t.status === status)
      .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]),
  }));

  const isTarget = (status: TicketStatus) =>
    dragging !== null && ALLOWED_NEXT[dragging.status].includes(status);

  const emptyCount = allGroups.filter((g) => g.tickets.length === 0).length;
  const groups = allGroups.filter(
    (g) => showEmpty || g.tickets.length > 0 || (revealTargets && isTarget(g.status)),
  );

  const requestMove = (ticket: Ticket, status: TicketStatus) => {
    if (status === 'blocked') onBlock?.(ticket.id);
    else if (status === 'cancelled') setPendingCancel(ticket);
    else onMove?.(ticket, status);
  };

  const endDrag = () => {
    setDragging(null);
    setRevealTargets(false);
    setOverStatus(null);
  };

  const handleDragStart = (ticket: Ticket, event: DragEvent<HTMLElement>) => {
    event.dataTransfer?.setData('text/plain', ticket.id);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    setDragging(ticket);
    // Deferred: changing the layout inside dragstart can cancel the drag.
    window.setTimeout(() => setRevealTargets(true), 0);
  };

  const handleDrop = (event: DragEvent<HTMLElement>, status: TicketStatus) => {
    if (!dragging || !isTarget(status)) return;
    event.preventDefault();
    const ticket = dragging;
    endDrag();
    requestMove(ticket, status);
  };

  return (
    <div data-tour='tickets-board' className='space-y-3'>
      {emptyCount > 0 ? (
        <div className='flex justify-end max-lg:hidden'>
          <Button
            variant='ghost'
            size='sm'
            aria-pressed={showEmpty}
            onClick={() => setShowEmpty((value) => !value)}
          >
            {showEmpty ? 'Hide empty columns' : 'Show empty columns'}
          </Button>
        </div>
      ) : null}
      <div className='relative flex flex-col gap-6 lg:grid lg:w-0 lg:min-w-full lg:auto-cols-[minmax(15rem,1fr)] lg:grid-flow-col lg:items-start lg:gap-3 lg:overflow-x-auto lg:pb-2'>
        {groups.map(({ status, tickets: columnTickets }) => {
          const target = isTarget(status);
          const dimmed = dragging !== null && !target && dragging.status !== status;
          return (
            <section
              key={status}
              aria-label={STATUS_LABELS[status]}
              data-drop-target={target || undefined}
              onDragOver={
                target
                  ? (event) => {
                      event.preventDefault();
                      if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
                      setOverStatus(status);
                    }
                  : undefined
              }
              onDragLeave={() => setOverStatus((current) => (current === status ? null : current))}
              onDrop={(event) => handleDrop(event, status)}
              className={cn(
                columnTickets.length === 0 && !target && 'max-lg:hidden',
                'transition-[opacity,background-color,border-color] lg:min-h-[7.5rem] lg:rounded-lg lg:border lg:border-transparent lg:bg-surface-muted lg:p-2',
                target && 'lg:border-2 lg:border-dashed lg:border-primary lg:p-[7px]',
                target && (overStatus === status ? 'lg:bg-primary-soft' : 'lg:bg-primary-subtle'),
                dimmed && 'opacity-50',
              )}
            >
              <header className='mb-2 flex items-center gap-2 lg:px-1'>
                <span aria-hidden className={cn('h-2 w-2 rounded-full', STATUS_DOT[status])} />
                <h3 className='text-label font-semibold text-fg'>{STATUS_LABELS[status]}</h3>
                <span className='inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-surface-muted px-1.5 text-caption tabular-nums text-fg-body lg:bg-surface'>
                  {columnTickets.length}
                </span>
                {target ? (
                  <span className='ml-auto text-caption text-primary max-lg:hidden'>Drop here</span>
                ) : null}
              </header>
              {columnTickets.length === 0 ? (
                <p className='px-1 py-2 text-caption text-fg-muted'>No tickets</p>
              ) : (
                <div className='grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1'>
                  {columnTickets.map((ticket, index) => (
                    <TicketCard
                      key={ticket.id}
                      ticket={ticket}
                      onOpen={onOpen}
                      projectName={projectNames[ticket.project_id]}
                      open={openTicketId === ticket.id}
                      onMove={canTransition ? requestMove : undefined}
                      onDragStart={canTransition ? handleDragStart : undefined}
                      onDragEnd={endDrag}
                      dragging={dragging?.id === ticket.id}
                      menuPlacement={
                        index > 0 && index === columnTickets.length - 1 ? 'top' : 'bottom'
                      }
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <ConfirmDialog
        open={pendingCancel !== null}
        title='Cancel this ticket?'
        description={
          pendingCancel
            ? `"${pendingCancel.title}" will be marked Cancelled and can't be reopened.`
            : undefined
        }
        tone='danger'
        confirmLabel='Cancel ticket'
        cancelLabel='Keep ticket'
        initialFocus='cancel'
        onCancel={() => setPendingCancel(null)}
        onConfirm={() => {
          if (pendingCancel) onMove?.(pendingCancel, 'cancelled');
          setPendingCancel(null);
        }}
      />
    </div>
  );
}
