import { useRef, useState } from 'react';

import { AlertTriangleIcon, ChevronDownIcon } from '@/components/icons';
import { ConfirmDialog, ErrorState, LoadingState } from '@/components/shared';
import {
  Avatar,
  Button,
  Dialog,
  Field,
  Input,
  Menu,
  MenuItem,
  MenuSeparator,
  Textarea,
} from '@/components/ui';
import { useHasPermission } from '@/hooks/usePermissions';
import type { TicketDetail, TicketStatus } from '@/features/tickets/types';
import type { ApiError } from '@/services/httpClient';
import { cn } from '@/utils/cn';
import { formatDate, formatDateTime } from '@/utils/formatDate';
import { TicketStatusBadge } from './TicketStatusBadge';
import { TicketWorkflow } from './TicketWorkflow';
import {
  ALLOWED_NEXT,
  STATUS_DOT,
  STATUS_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_TYPE_LABELS,
  nextStepFor,
} from '../utils';

interface TicketDetailDialogProps {
  open: boolean;
  /** Undefined while loading or after a failed load. */
  ticket?: TicketDetail;
  isLoading?: boolean;
  error?: ApiError | null;
  onRetry?: () => void;
  isTransitioning: boolean;
  isCommenting: boolean;
  /** Open with the "Block" reason field already showing (e.g. after a board drop on Blocked). */
  startBlocking?: boolean;
  onTransition: (status: TicketStatus, blockerReason?: string) => void;
  onComment: (body: string) => void;
  onClose: () => void;
}

/** Ticket detail drawer on the shared Dialog: workflow, status controls, comments, history. */
export function TicketDetailDialog({
  open,
  ticket,
  isLoading = false,
  error,
  onRetry,
  isTransitioning,
  isCommenting,
  startBlocking = false,
  onTransition,
  onComment,
  onClose,
}: TicketDetailDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      variant='drawer'
      title={ticket?.title ?? 'Ticket details'}
    >
      {ticket ? (
        <TicketDetailBody
          // Reset the local form state when a different ticket is shown.
          key={ticket.id}
          ticket={ticket}
          isTransitioning={isTransitioning}
          isCommenting={isCommenting}
          startBlocking={startBlocking}
          onTransition={onTransition}
          onComment={onComment}
        />
      ) : error ? (
        <ErrorState error={error} onRetry={onRetry} inline />
      ) : isLoading ? (
        <LoadingState label='Loading ticket' variant='detail' />
      ) : null}
    </Dialog>
  );
}

function StatusDot({ status }: { status: TicketStatus }) {
  return (
    <span className='flex h-4 w-4 items-center justify-center'>
      <span className={cn('h-2 w-2 rounded-full', STATUS_DOT[status])} />
    </span>
  );
}

function TicketDetailBody({
  ticket,
  isTransitioning,
  isCommenting,
  startBlocking,
  onTransition,
  onComment,
}: {
  ticket: TicketDetail;
  isTransitioning: boolean;
  isCommenting: boolean;
  startBlocking: boolean;
  onTransition: (status: TicketStatus, blockerReason?: string) => void;
  onComment: (body: string) => void;
}) {
  const canTransition = useHasPermission()('tickets.transition');
  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState<string | undefined>();
  const [blocking, setBlocking] = useState(startBlocking && canTransition);
  const [blockerReason, setBlockerReason] = useState('');
  const [reasonError, setReasonError] = useState<string | undefined>();
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const reasonRef = useRef<HTMLInputElement>(null);

  const nextStatuses = ALLOWED_NEXT[ticket.status];
  const nextStep = nextStepFor(ticket.status);
  const canBlock = nextStatuses.includes('blocked');
  const canCancel = nextStatuses.includes('cancelled');
  const menuStatuses = nextStatuses.filter((s) => s !== 'blocked' && s !== 'cancelled');

  const submitBlock = (event: React.FormEvent) => {
    event.preventDefault();
    if (blockerReason.trim() === '') {
      setReasonError('Enter a reason so the team knows what is in the way.');
      reasonRef.current?.focus();
      return;
    }
    onTransition('blocked', blockerReason.trim());
    setBlockerReason('');
    setReasonError(undefined);
    setBlocking(false);
  };

  const submitComment = (event: React.FormEvent) => {
    event.preventDefault();
    if (comment.trim() === '') {
      setCommentError('Write a comment before posting.');
      return;
    }
    onComment(comment.trim());
    setComment('');
    setCommentError(undefined);
  };

  return (
    <div className='space-y-5'>
      <div className='space-y-3'>
        <div className='flex flex-wrap items-center gap-2'>
          <TicketStatusBadge status={ticket.status} />
          <span className='text-caption text-fg-muted'>
            {TICKET_TYPE_LABELS[ticket.ticket_type]} · {TICKET_PRIORITY_LABELS[ticket.priority]}{' '}
            priority
          </span>
        </div>
        <TicketWorkflow status={ticket.status} />
      </div>

      {ticket.status === 'blocked' && ticket.blocker_reason ? (
        <div className='flex items-start gap-2 rounded-md bg-danger-subtle p-3 text-sm text-danger'>
          <AlertTriangleIcon aria-hidden className='mt-0.5 h-4 w-4 shrink-0' />
          <p>
            <span className='font-medium'>Blocked:</span> {ticket.blocker_reason}
          </p>
        </div>
      ) : null}

      {canTransition ? (
        nextStatuses.length > 0 ? (
          <section aria-label='Change status' className='space-y-3'>
            <div className='flex flex-wrap items-center gap-2'>
              {nextStep ? (
                <Button
                  variant='primary'
                  size='sm'
                  onClick={() => onTransition(nextStep.to)}
                  disabled={isTransitioning}
                >
                  {nextStep.label}
                </Button>
              ) : null}
              <Menu
                align='start'
                menuClassName='w-56'
                trigger={({ props }) => (
                  <Button
                    {...props}
                    variant='secondary'
                    size='sm'
                    aria-label={`Change status, currently ${STATUS_LABELS[ticket.status]}`}
                    disabled={isTransitioning}
                  >
                    <StatusDot status={ticket.status} />
                    {STATUS_LABELS[ticket.status]}
                    <ChevronDownIcon aria-hidden className='h-4 w-4 text-fg-muted' />
                  </Button>
                )}
              >
                {menuStatuses.map((status) => (
                  <MenuItem
                    key={status}
                    icon={<StatusDot status={status} />}
                    onSelect={() => onTransition(status)}
                  >
                    {STATUS_LABELS[status]}
                  </MenuItem>
                ))}
                {canBlock ? (
                  <MenuItem
                    icon={<StatusDot status='blocked' />}
                    onSelect={() => {
                      setBlocking(true);
                      // Focus the reason field once it has rendered.
                      window.setTimeout(() => reasonRef.current?.focus(), 0);
                    }}
                  >
                    Block…
                  </MenuItem>
                ) : null}
                {canCancel ? (
                  <>
                    <MenuSeparator />
                    <MenuItem danger onSelect={() => setConfirmingCancel(true)}>
                      Cancel ticket
                    </MenuItem>
                  </>
                ) : null}
              </Menu>
            </div>

            {blocking && canBlock ? (
              <form
                onSubmit={submitBlock}
                noValidate
                className='space-y-2 rounded-md border border-border bg-surface-muted p-3'
              >
                <Field
                  label='Blocker reason'
                  required
                  hint='Shown on the card so the team can see what is in the way.'
                  error={reasonError}
                >
                  {(control) => (
                    <Input
                      {...control}
                      ref={reasonRef}
                      autoFocus
                      value={blockerReason}
                      onChange={(event) => setBlockerReason(event.target.value)}
                    />
                  )}
                </Field>
                <div className='flex justify-end gap-2'>
                  <Button
                    variant='ghost'
                    size='sm'
                    onClick={() => {
                      setBlocking(false);
                      setReasonError(undefined);
                    }}
                  >
                    Never mind
                  </Button>
                  <Button type='submit' variant='danger' size='sm' disabled={isTransitioning}>
                    Block ticket
                  </Button>
                </div>
              </form>
            ) : null}
          </section>
        ) : (
          <p className='text-caption text-fg-muted'>No further status changes for this ticket.</p>
        )
      ) : (
        <p className='text-caption text-fg-muted'>
          You can view this ticket. Status changes are made by the project team.
        </p>
      )}

      {ticket.description ? (
        <p className='whitespace-pre-wrap text-sm text-fg-body'>{ticket.description}</p>
      ) : (
        <p className='text-sm text-fg-muted'>No description.</p>
      )}

      <dl className='grid grid-cols-2 gap-x-4 gap-y-3 border-y border-border py-4'>
        <Meta label='Assignee' value={ticket.assignee_name} person />
        <Meta label='Reviewer' value={ticket.reviewer_name} person />
        <Meta label='Story points' value={ticket.story_points} />
        <Meta label='Due date' value={formatDate(ticket.due_date) || null} />
      </dl>

      <section aria-labelledby={`activity-${ticket.id}`} className='space-y-2'>
        <h3 id={`activity-${ticket.id}`} className='text-label font-semibold text-fg'>
          Activity
        </h3>
        {ticket.activity.length === 0 ? (
          <p className='text-caption text-fg-muted'>No activity yet.</p>
        ) : (
          <ul className='ml-1 space-y-3 border-l border-border pl-4'>
            {ticket.activity.map((entry) => (
              <li key={entry.id} className='relative text-caption'>
                <span
                  aria-hidden
                  className='absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-border-strong'
                />
                <span className='text-fg-body'>
                  {entry.action}
                  {entry.detail ? <span className='text-fg-muted'> · {entry.detail}</span> : null}
                </span>
                <span className='block text-fg-muted'>{formatDateTime(entry.created_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby={`comments-${ticket.id}`} className='space-y-3'>
        <h3 id={`comments-${ticket.id}`} className='text-label font-semibold text-fg'>
          Comments
        </h3>
        {ticket.comments.length === 0 ? (
          <p className='text-caption text-fg-muted'>No comments yet.</p>
        ) : (
          <ul className='space-y-2'>
            {ticket.comments.map((entry) => (
              <li key={entry.id} className='rounded-md bg-surface-muted px-3 py-2'>
                <p className='whitespace-pre-wrap text-sm text-fg-body'>{entry.body}</p>
                <p className='mt-1 text-caption text-fg-muted'>
                  {formatDateTime(entry.created_at)}
                </p>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={submitComment} noValidate className='space-y-2'>
          <Field label='Add a comment' error={commentError}>
            {(control) => (
              <Textarea
                {...control}
                value={comment}
                onChange={(event) => {
                  setComment(event.target.value);
                  if (commentError) setCommentError(undefined);
                  // Auto-grow with the text.
                  event.target.style.height = 'auto';
                  event.target.style.height = `${event.target.scrollHeight}px`;
                }}
                rows={3}
                className='max-h-48 resize-none'
              />
            )}
          </Field>
          <div className='flex justify-end'>
            <Button type='submit' variant='primary' size='sm' loading={isCommenting}>
              Comment
            </Button>
          </div>
        </form>
      </section>

      <ConfirmDialog
        open={confirmingCancel}
        title='Cancel this ticket?'
        description='A cancelled ticket cannot be reopened.'
        tone='danger'
        confirmLabel='Cancel ticket'
        cancelLabel='Keep ticket'
        initialFocus='cancel'
        onCancel={() => setConfirmingCancel(false)}
        onConfirm={() => {
          setConfirmingCancel(false);
          onTransition('cancelled');
        }}
      />
    </div>
  );
}

function Meta({
  label,
  value,
  person = false,
}: {
  label: string;
  value: string | number | null | undefined;
  person?: boolean;
}) {
  return (
    <div className='min-w-0'>
      <dt className='text-caption text-fg-muted'>{label}</dt>
      <dd className='mt-0.5 flex items-center gap-2 text-sm text-fg tabular-nums'>
        {person && value ? <Avatar name={String(value)} size='sm' /> : null}
        <span className='min-w-0 truncate'>{value ?? '—'}</span>
      </dd>
    </div>
  );
}
