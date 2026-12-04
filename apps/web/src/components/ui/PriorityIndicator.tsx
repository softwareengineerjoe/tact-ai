import { PrioritySignalIcon } from '@/components/icons/ticketIcons';
import { cn } from '@/utils/cn';

export type Priority = 'low' | 'medium' | 'high' | 'critical';

const META: Record<Priority, { level: 1 | 2 | 3 | 4; label: string; tone: string }> = {
  low: { level: 1, label: 'Low', tone: 'text-fg-muted' },
  medium: { level: 2, label: 'Medium', tone: 'text-fg-body' },
  high: { level: 3, label: 'High', tone: 'text-warning-solid' },
  critical: { level: 4, label: 'Critical', tone: 'text-danger' },
};

/**
 * Signal-bars priority glyph (more bars = more urgent) with an sr-only
 * "High priority" label and a tooltip, so level is never colour alone.
 */
export function PriorityIndicator({
  priority,
  showLabel = false,
  className,
}: {
  priority: Priority;
  /** Show the level as visible text ("High") next to the bars. */
  showLabel?: boolean;
  className?: string;
}) {
  const { level, label, tone } = META[priority];
  return (
    <span
      className={cn('inline-flex shrink-0 items-center', showLabel && 'gap-1 font-medium', tone, className)}
      title={`${label} priority`}
    >
      <PrioritySignalIcon level={level} />
      {showLabel ? (
        <>
          <span aria-hidden>{label}</span>
          <span className='sr-only'>{label} priority</span>
        </>
      ) : (
        <span className='sr-only'>{label} priority</span>
      )}
    </span>
  );
}
