import { PeopleIcon } from '@/components/icons';
import {
  CardActionsMenu,
  MenuItem,
  MenuSeparator,
  MetaItem,
  MetaRow,
} from '@/components/ui';
import { useHasPermission } from '@/hooks/usePermissions';
import { Card } from '@/components/ui/Card';
import type { RoleRequirement } from '@/features/team-builder/types';

interface RequirementRowProps {
  requirement: RoleRequirement;
  onEdit: (requirement: RoleRequirement) => void;
  onDelete: (requirement: RoleRequirement) => void;
}

/** Presentational summary of a single role requirement with edit/remove. */
export function RequirementRow({
  requirement,
  onEdit,
  onDelete,
}: RequirementRowProps) {
  const canEdit = useHasPermission()('projects.edit');
  return (
    <Card as='article' padding='none' className='group relative flex flex-col gap-2 p-4 shadow-xs'>
      <div className={canEdit ? 'flex items-center gap-2 pr-6' : 'flex items-center gap-2'}>
        <PeopleIcon aria-hidden className='h-4 w-4 shrink-0 text-fg-muted' />
        <h3 className='min-w-0 flex-1 truncate text-sm font-medium text-fg'>
          {requirement.role_name}
        </h3>
      </div>
      <MetaRow>
        <MetaItem chip label='Headcount'>
          {requirement.headcount} needed
        </MetaItem>
        <MetaItem chip label='Allocation'>
          {requirement.allocation_percent}% allocation
        </MetaItem>
      </MetaRow>

      {canEdit ? (
        <CardActionsMenu title={requirement.role_name}>
          <MenuItem onSelect={() => onEdit(requirement)}>Edit requirement</MenuItem>
          <MenuSeparator />
          <MenuItem danger onSelect={() => onDelete(requirement)}>
            Remove requirement
          </MenuItem>
        </CardActionsMenu>
      ) : null}

      {requirement.required_skills.length > 0 ? (
        <div className=''>
          <p className='text-caption text-fg-muted'>Required skills</p>
          <ul className='mt-1 flex flex-wrap gap-1.5'>
            {requirement.required_skills.map((skill) => (
              <li
                key={skill}
                className='rounded-full bg-primary-subtle px-2.5 py-0.5 text-caption text-primary'
              >
                {skill}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {requirement.preferred_skills.length > 0 ? (
        <div className=''>
          <p className='text-caption text-fg-muted'>Preferred skills</p>
          <ul className='mt-1 flex flex-wrap gap-1.5'>
            {requirement.preferred_skills.map((skill) => (
              <li
                key={skill}
                className='rounded-full bg-surface-muted px-2.5 py-0.5 text-caption text-fg-body'
              >
                {skill}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {requirement.description ? (
        <p className='text-body text-fg-muted'>{requirement.description}</p>
      ) : null}
    </Card>
  );
}
