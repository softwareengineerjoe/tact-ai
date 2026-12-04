import { Spinner } from '@/components/ui/Spinner';
import { cn } from '@/utils/cn';

import type { LoadingStateProps } from './types';

function Bar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-md bg-surface-muted',
        className,
      )}
    >
      <span
        aria-hidden
        className='animate-shimmer absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/60 to-transparent'
      />
    </div>
  );
}

function Layout({ variant, rows }: { variant: string; rows: number }) {
  switch (variant) {
    case 'stat-grid':
      return (
        <div className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
          {Array.from({ length: 4 }).map((_, i) => (
            <Bar key={i} className='h-[6.5rem] rounded-lg' />
          ))}
        </div>
      );
    case 'table':
      return (
        <div className='space-y-px overflow-hidden rounded-lg border border-border bg-surface'>
          <Bar className='h-10 rounded-none' />
          {Array.from({ length: rows > 3 ? rows : 6 }).map((_, i) => (
            <Bar key={i} className='h-14 rounded-none bg-surface-muted/60' />
          ))}
        </div>
      );
    case 'cards':
      return (
        <div className='grid gap-4 sm:grid-cols-2'>
          {Array.from({ length: 2 }).map((_, i) => (
            <Bar key={i} className='h-[9.25rem] rounded-lg' />
          ))}
        </div>
      );
    case 'detail':
      return (
        <div className='space-y-6'>
          <Bar className='h-8 w-1/3' />
          <Bar className='h-4 w-2/3' />
          <div className='grid gap-4 sm:grid-cols-3'>
            {Array.from({ length: 3 }).map((_, i) => (
              <Bar key={i} className='h-24 rounded-lg' />
            ))}
          </div>
          <Bar className='h-48 rounded-lg' />
        </div>
      );
    default:
      return (
        <div className='space-y-3'>
          {Array.from({ length: rows }).map((_, i) => (
            <Bar key={i} className='h-12' />
          ))}
        </div>
      );
  }
}

/**
 * Calm loading state. Pick the variant that mirrors the page layout so content
 * does not jump when it arrives (DESIGN_GUIDELINES section 8).
 */
export function LoadingState({
  label,
  variant = 'skeleton',
  rows = 3,
  className,
}: LoadingStateProps) {
  if (variant === 'inline') {
    return (
      <span
        role='status'
        aria-busy='true'
        className={cn('inline-flex items-center gap-2', className)}
      >
        <Spinner className='text-primary' />
        <span className='text-body text-fg-muted'>{label}</span>
      </span>
    );
  }

  if (variant === 'block') {
    return (
      <div
        role='status'
        aria-busy='true'
        className={cn(
          'flex min-h-[16rem] w-full flex-1 flex-col items-center justify-center gap-3 py-12 text-center',
          className,
        )}
      >
        <Spinner className='h-8 w-8 text-primary' />
        <p className='text-body font-medium text-fg-muted'>{label}</p>
      </div>
    );
  }

  return (
    <div role='status' aria-busy='true' className={className}>
      <span className='sr-only'>{label}</span>
      <Layout variant={variant} rows={rows} />
    </div>
  );
}
