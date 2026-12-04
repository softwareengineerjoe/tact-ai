import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { ChevronRightIcon } from '@/components/icons';
import { cn } from '@/utils/cn';

import { cardClasses } from './cardClasses';

export type StatTone = 'default' | 'success' | 'warning' | 'danger';

const CHIP: Record<StatTone, string> = {
  default: 'bg-surface-muted text-fg-muted',
  success: 'bg-success-subtle text-success',
  warning: 'bg-warning-subtle text-warning',
  danger: 'bg-danger-subtle text-danger',
};

const VALUE: Record<StatTone, string> = {
  default: 'text-fg',
  success: 'text-fg',
  warning: 'text-warning',
  danger: 'text-danger',
};

interface StatCardProps {
  label: string;
  value: string | number;
  /** 20px icon shown in a 32px chip (hidden in `size='sm'`). */
  icon?: ReactNode;
  tone?: StatTone;
  /** Short context under the value (wraps on narrow screens). */
  hint?: string;
  /** Makes the whole card a link (only pass routes the role can open). */
  to?: string;
  /** `sm` is the compact variant for summary rows. */
  size?: 'md' | 'sm';
  className?: string;
}

/**
 * Single KPI tile. The value takes warning/danger colour only when it is a
 * number greater than zero; zero is always neutral ink.
 */
export function StatCard({
  label,
  value,
  icon,
  tone = 'default',
  hint,
  to,
  size = 'md',
  className,
}: StatCardProps) {
  const compact = size === 'sm';
  const numeric = typeof value === 'number' ? value : Number.NaN;
  const valueTone = numeric > 0 ? VALUE[tone] : VALUE.default;

  const body = (
    <>
      <div className='flex items-center justify-between gap-2'>
        <span className='text-label text-fg-muted'>{label}</span>
        {icon && !compact ? (
          <span
            aria-hidden
            className={cn(
              'flex h-8 w-8 shrink-0 items-center justify-center rounded-md',
              CHIP[tone],
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <div
        className={cn(
          'tabular-nums',
          compact ? 'mt-1 text-xl font-semibold leading-6' : 'mt-2 text-metric',
          valueTone,
        )}
      >
        {value}
      </div>
      {hint || to ? (
        <div className='mt-1 flex items-center gap-1 text-caption text-fg-muted'>
          {hint ? <span className='min-w-0'>{hint}</span> : null}
          {to ? (
            <ChevronRightIcon aria-hidden className='ml-auto h-4 w-4 shrink-0' />
          ) : null}
        </div>
      ) : null}
    </>
  );

  const classes = cardClasses({
    padding: 'none',
    interactive: Boolean(to),
    className: cn(
      'flex flex-col shadow-xs',
      compact ? 'p-3' : 'p-4 sm:min-h-[6.5rem] sm:p-5',
      className,
    ),
  });

  return to ? (
    <Link to={to} className={classes}>
      {body}
    </Link>
  ) : (
    <div className={classes}>{body}</div>
  );
}
