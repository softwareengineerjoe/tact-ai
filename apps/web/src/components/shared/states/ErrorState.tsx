import { AlertTriangleIcon } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

import { StatePanel } from './StatePanel';
import type { ErrorStateProps } from './types';

/** Error state pairs an icon + label (never colour alone) and surfaces the correlation id. */
export function ErrorState({
  error,
  onRetry,
  inline = false,
  className,
}: ErrorStateProps) {
  const correlationId =
    'correlationId' in error
      ? (error as { correlationId?: string }).correlationId
      : undefined;
  const reference = correlationId ? `Reference: ${correlationId}` : undefined;
  const retry = onRetry ? (
    <Button variant='secondary' onClick={onRetry}>
      Try again
    </Button>
  ) : null;

  if (inline) {
    return (
      <div
        role='alert'
        className={cn(
          'flex items-start gap-3 rounded-lg border border-danger/30 bg-danger-subtle p-4 text-left',
          className,
        )}
      >
        <AlertTriangleIcon aria-hidden className='mt-0.5 h-5 w-5 shrink-0 text-danger' />
        <div className='min-w-0'>
          <p className='text-body font-medium text-fg'>Something went wrong</p>
          <p className='text-body text-fg-body'>{error.message}</p>
          {reference ? (
            <p className='mt-1 text-caption text-fg-muted'>{reference}</p>
          ) : null}
          {retry ? <div className='mt-3'>{retry}</div> : null}
        </div>
      </div>
    );
  }

  return (
    <StatePanel
      role='alert'
      tone='danger'
      icon={<AlertTriangleIcon className='h-6 w-6' />}
      title='Something went wrong'
      description={error.message}
      action={retry}
      caption={reference}
      className={className}
    />
  );
}
