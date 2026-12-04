import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

const TONE: Record<BadgeTone, string> = {
  neutral: 'bg-surface-muted text-fg-body',
  success: 'bg-success-subtle text-success',
  warning: 'bg-warning-subtle text-warning',
  danger: 'bg-danger-subtle text-danger',
  info: 'bg-info-subtle text-info',
};

const DOT: Record<BadgeTone, string> = {
  neutral: 'bg-fg-muted',
  success: 'bg-success',
  warning: 'bg-warning-solid',
  danger: 'bg-danger',
  info: 'bg-info',
};

interface BadgeProps {
  tone?: BadgeTone;
  /** 14px leading icon. When omitted a 6px dot is shown (unless `dot={false}`). */
  icon?: ReactNode;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Status pill. Always carries a text label plus a dot or icon, so meaning is
 * never colour alone (DESIGN_GUIDELINES 2.3).
 */
export function Badge({
  tone = 'neutral',
  icon,
  dot = true,
  className,
  children,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-caption tabular-nums',
        TONE[tone],
        className,
      )}
    >
      {icon ? (
        <span aria-hidden className='inline-flex h-3.5 w-3.5 items-center'>
          {icon}
        </span>
      ) : dot ? (
        <span
          aria-hidden
          className={cn('h-1.5 w-1.5 shrink-0 rounded-full', DOT[tone])}
        />
      ) : null}
      {children}
    </span>
  );
}
