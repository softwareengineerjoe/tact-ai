import {
  Avatar,
  Badge,
  Card,
  CardActionsMenu,
  MenuItem,
  MetaItem,
  MetaRow,
  type BadgeTone,
} from '@/components/ui';
import { useHasPermission } from '@/hooks/usePermissions';
import type { Assignment } from '@/features/team-builder/types';

interface TeamRosterProps {
  assignments: readonly Assignment[];
  pendingAssignmentId?: string;
  onRemove: (assignment: Assignment) => void;
}

const STATUS_LABEL: Record<Assignment['status'], string> = {
  recommended: 'Recommended',
  reserved: 'Reserved',
  pending_approval: 'Pending approval',
  confirmed: 'Confirmed',
  active: 'Active',
  ended: 'Ended',
  rejected: 'Rejected',
  expired: 'Expired',
  declined: 'Declined',
  cancelled: 'Cancelled',
};

const STATUS_TONE: Record<Assignment['status'], BadgeTone> = {
  recommended: 'neutral',
  reserved: 'info',
  pending_approval: 'info',
  confirmed: 'success',
  active: 'success',
  ended: 'neutral',
  rejected: 'neutral',
  expired: 'neutral',
  declined: 'neutral',
  cancelled: 'neutral',
};

/** Current-team roster as a card grid in the shared card language. Pure. */
export function TeamRoster({
  assignments,
  pendingAssignmentId,
  onRemove,
}: TeamRosterProps) {
  const canRemove = useHasPermission()('team.remove');
  return (
    <ul className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
      {assignments.map((assignment) => {
        const isPending = pendingAssignmentId === assignment.id;
        const name = assignment.employee_display_name ?? assignment.employee_id.slice(0, 8);
        return (
          <li key={assignment.id}>
            <Card as='article' padding='none' className='group relative flex flex-col gap-2 p-3 shadow-xs'>
              <div className={canRemove ? 'flex items-center gap-2 pr-6' : 'flex items-center gap-2'}>
                <Avatar name={name} size='sm' />
                <h3 className='min-w-0 flex-1 truncate text-sm font-medium text-fg'>{name}</h3>
              </div>
              <MetaRow end={<Badge tone={STATUS_TONE[assignment.status]}>{STATUS_LABEL[assignment.status]}</Badge>}>
                <MetaItem chip label='Allocation'>
                  <span className='tabular-nums'>{assignment.allocation_percent}%</span>
                </MetaItem>
                {assignment.supervisor_name ? (
                  <MetaItem truncate label='Supervisor' title={assignment.supervisor_name}>
                    {assignment.supervisor_name}
                  </MetaItem>
                ) : null}
              </MetaRow>
              {canRemove ? (
                <CardActionsMenu title={name}>
                  <MenuItem
                    danger
                    disabled={isPending}
                    onSelect={() => onRemove(assignment)}
                  >
                    Remove from team
                  </MenuItem>
                </CardActionsMenu>
              ) : null}
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
