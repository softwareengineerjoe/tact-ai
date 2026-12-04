import type { TicketStatus } from '@/features/tickets/types';
import { cn } from '@/utils/cn';
import { STATUS_LABELS, WORKFLOW_STEPS } from '../utils';

/**
 * Read-only workflow stepper: completed steps filled, the current step
 * emphasised, future steps muted. Blocked sits on "In progress" (danger
 * marker); Cancelled shows every step muted. The status badge next to it
 * names those two states, so colour is never the only signal.
 */
export function TicketWorkflow({ status }: { status: TicketStatus }) {
  const position = WORKFLOW_STEPS.indexOf(status === 'blocked' ? 'in_progress' : status);
  const cancelled = status === 'cancelled';

  return (
    <ol aria-label='Workflow progress' className='grid grid-cols-5 gap-1.5'>
      {WORKFLOW_STEPS.map((step, index) => {
        const done = !cancelled && index < position;
        const current = !cancelled && index === position;
        const state = done ? 'completed' : current ? 'current' : 'upcoming';
        return (
          <li key={step} aria-current={current ? 'step' : undefined} className='min-w-0'>
            <span
              aria-hidden
              className={cn(
                'block h-1.5 rounded-full',
                done && 'bg-primary',
                current && (status === 'blocked' ? 'bg-danger' : 'bg-primary'),
                !done && !current && 'bg-border',
              )}
            />
            <span
              className={cn(
                'mt-1.5 block text-caption leading-tight sm:truncate',
                current ? 'font-semibold text-fg' : done ? 'text-fg-body' : 'text-fg-muted',
              )}
            >
              {STATUS_LABELS[step]}
              <span className='sr-only'> ({state})</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
