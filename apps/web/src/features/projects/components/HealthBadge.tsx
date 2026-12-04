import { AlertTriangleIcon, CheckIcon } from '@/components/icons';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type { ProjectHealth } from '@/features/projects/types';

interface HealthBadgeProps {
  status: ProjectHealth['status'];
  className?: string;
}

// Status pairs colour with an icon + label, never colour alone (DESIGN 2.3).
const HEALTH: Record<
  ProjectHealth['status'],
  { label: string; tone: BadgeTone; check: boolean }
> = {
  green: { label: 'On track', tone: 'success', check: true },
  amber: { label: 'At risk', tone: 'warning', check: false },
  red: { label: 'Critical', tone: 'danger', check: false },
};

/** Presentational rule-based project health pill (MASTER FR-014). Pure. */
export function HealthBadge({ status, className }: HealthBadgeProps) {
  const health = HEALTH[status];
  return (
    <Badge
      tone={health.tone}
      className={className}
      icon={
        health.check ? (
          <CheckIcon className='h-3.5 w-3.5' strokeWidth={2} />
        ) : (
          <AlertTriangleIcon className='h-3.5 w-3.5' strokeWidth={2} />
        )
      }
    >
      {health.label}
    </Badge>
  );
}
