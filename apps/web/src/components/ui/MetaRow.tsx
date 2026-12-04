import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

/**
 * Single-line metadata strip for compact cards. Never wraps: chips keep their
 * size (`MetaItem`), long text truncates, and `end` content is pushed right.
 *
 *   <MetaRow end={<Avatar name='Maria Santos' size='sm' />}>
 *     <PriorityIndicator priority='high' />
 *     <MetaItem icon={<CalendarIcon />} label='Due'>Nov 1</MetaItem>
 *   </MetaRow>
 */
export function MetaRow({
  children,
  end,
  wrap = false,
  className,
}: {
  children: ReactNode;
  /** Right-aligned trailing content (usually an avatar). */
  end?: ReactNode;
  /** Allow items to wrap onto a second line instead of clipping. Default false. */
  wrap?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'flex min-w-0 items-center gap-2 text-caption text-fg-muted',
        wrap ? 'flex-wrap gap-y-1' : 'flex-nowrap overflow-hidden whitespace-nowrap',
        className,
      )}
    >
      {children}
      {end ? <span className='ml-auto shrink-0'>{end}</span> : null}
    </span>
  );
}

interface MetaItemProps {
  /** Leading 14px decorative icon. */
  icon?: ReactNode;
  /** Screen-reader prefix, e.g. "Project" or "Due". The visible text stays short. */
  label?: string;
  /** Neutral filled pill (e.g. story points, project chip). */
  chip?: boolean;
  /** Danger styling (never colour alone: pair with an icon or label). */
  danger?: boolean;
  /** Let this item shrink and truncate instead of keeping its width. */
  truncate?: boolean;
  /** Tooltip with the full text (useful with `truncate`). */
  title?: string;
  children: ReactNode;
}

/** One icon + text entry in a `MetaRow`, with an optional sr-only label. */
export function MetaItem({ icon, label, chip, danger, truncate, title, children }: MetaItemProps) {
  return (
    <span
      title={title}
      className={cn(
        'inline-flex items-center gap-1',
        truncate ? 'min-w-0' : 'shrink-0',
        chip && 'rounded-sm bg-surface-muted px-1.5 text-fg-body',
        danger && 'font-medium text-danger',
      )}
    >
      {icon ? (
        <span aria-hidden className='flex shrink-0 [&>svg]:h-3.5 [&>svg]:w-3.5'>
          {icon}
        </span>
      ) : null}
      {label ? <span className='sr-only'>{label}: </span> : null}
      <span className={cn(truncate && 'truncate')}>{children}</span>
    </span>
  );
}
