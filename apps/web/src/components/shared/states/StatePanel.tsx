import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

export type StatePanelTone = 'primary' | 'neutral' | 'danger';

const CHIP: Record<StatePanelTone, string> = {
  primary: 'bg-primary-subtle text-primary',
  neutral: 'bg-surface-muted text-fg-muted',
  danger: 'bg-danger-subtle text-danger',
};

interface StatePanelProps {
  /** 24px icon shown in a 48px chip. */
  icon: ReactNode;
  tone?: StatePanelTone;
  title: string;
  /** Heading level of the title. `1` for full-page states. Default 2. */
  level?: 1 | 2;
  description?: ReactNode;
  /** Primary/secondary action (a Button or Link styled as one). */
  action?: ReactNode;
  /** Muted caption below the action. */
  caption?: ReactNode;
  role?: 'status' | 'alert';
  className?: string;
}

/** Shared shell for empty / forbidden / error / not-found panels. */
export function StatePanel({
  icon,
  tone = 'primary',
  title,
  level = 2,
  description,
  action,
  caption,
  role,
  className,
}: StatePanelProps) {
  const Heading = level === 1 ? 'h1' : 'h2';
  return (
    <div
      role={role}
      className={cn(
        'flex flex-col items-center rounded-lg border border-border bg-surface px-6 py-12 text-center',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'flex h-12 w-12 items-center justify-center rounded-lg',
          CHIP[tone],
        )}
      >
        {icon}
      </span>
      <Heading className='mt-4 max-w-[44ch] text-h2 text-fg'>{title}</Heading>
      {description ? (
        <p className='mt-1 max-w-[44ch] text-body text-fg-muted'>
          {description}
        </p>
      ) : null}
      {action ? <div className='mt-5'>{action}</div> : null}
      {caption ? (
        <p className='mt-3 max-w-[44ch] text-caption text-fg-subtle'>{caption}</p>
      ) : null}
    </div>
  );
}
