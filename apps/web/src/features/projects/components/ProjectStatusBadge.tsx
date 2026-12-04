import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type { ProjectStatus } from '@/features/projects/types';

const STATUS_LABEL: Record<ProjectStatus, string> = {
  draft: 'Draft',
  staffing: 'Staffing',
  ready_for_approval: 'Ready for approval',
  active: 'Active',
  on_hold: 'On hold',
  closing: 'Closing',
  completed: 'Completed',
  archived: 'Archived',
};

// Status pairs a dot + label (never colour alone) per DESIGN_GUIDELINES 2.3.
const STATUS_TONE: Record<ProjectStatus, BadgeTone> = {
  draft: 'neutral',
  staffing: 'info',
  ready_for_approval: 'info',
  active: 'success',
  on_hold: 'warning',
  closing: 'warning',
  completed: 'neutral',
  archived: 'neutral',
};

interface ProjectStatusBadgeProps {
  status: ProjectStatus;
  className?: string;
}

export function ProjectStatusBadge({
  status,
  className,
}: ProjectStatusBadgeProps) {
  return (
    <Badge tone={STATUS_TONE[status]} className={className}>
      {STATUS_LABEL[status]}
    </Badge>
  );
}
