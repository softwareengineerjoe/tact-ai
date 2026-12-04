import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type { EmploymentStatus } from '@/features/people/types';

const STATUS_LABEL: Record<EmploymentStatus, string> = {
  active: 'Active',
  inactive: 'Inactive',
  on_leave: 'On leave',
  unavailable: 'Unavailable',
  archived: 'Archived',
};

const STATUS_TONE: Record<EmploymentStatus, BadgeTone> = {
  active: 'success',
  inactive: 'neutral',
  on_leave: 'warning',
  unavailable: 'warning',
  archived: 'neutral',
};

interface EmploymentStatusBadgeProps {
  status: EmploymentStatus;
  className?: string;
}

export function EmploymentStatusBadge({
  status,
  className,
}: EmploymentStatusBadgeProps) {
  return (
    <Badge tone={STATUS_TONE[status]} className={className}>
      {STATUS_LABEL[status]}
    </Badge>
  );
}
