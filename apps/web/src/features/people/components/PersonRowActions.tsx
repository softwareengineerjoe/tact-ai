import { useEffect, useState } from 'react';

import { MoreHorizontalIcon } from '@/components/icons';
import { ConfirmDialog } from '@/components/shared';
import { toast } from '@/components/shared/toastStore';
import { Menu, MenuItem, MenuSeparator } from '@/components/ui';
import { useQueryClient } from '@tanstack/react-query';
import {
  usePersonAvailability,
  usePersonSkills,
} from '@/features/people/api/usePersonDetails';
import { peopleKeys } from '@/features/people/api/peopleKeys';
import { useUpdatePerson } from '@/features/people/api/usePersonMutations';
import type { Employee } from '@/features/people/types';
import { useHasPermission } from '@/hooks/usePermissions';
import { AvailabilityEditorDialog } from './AvailabilityEditorDialog';
import { PersonFormDialog } from './PersonFormDialog';
import { SkillsEditorDialog } from './SkillsEditorDialog';

type Action = 'edit' | 'skills' | 'availability' | 'deactivate' | null;

/**
 * The "..." menu on a directory row. A sibling of the name link (never inside
 * it). Items follow permissions; all dialogs are the same ones the person page uses.
 */
export function PersonRowActions({
  employee,
  placement = 'bottom',
}: {
  employee: Employee;
  placement?: 'bottom' | 'top';
}) {
  const has = useHasPermission();
  const [action, setAction] = useState<Action>(null);
  const queryClient = useQueryClient();
  const update = useUpdatePerson(employee.id);
  const close = () => setAction(null);
  const isActive = employee.employment_status === 'active';

  const setStatus = (status: 'active' | 'inactive') =>
    update.mutate(
      { employment_status: status, version: employee.version },
      {
        onSuccess: () => {
          toast.success(`Saved ${employee.display_name}`);
          close();
        },
        onError: (error) => {
          if (error.status === 409) {
            void queryClient.invalidateQueries({ queryKey: peopleKeys.lists() });
            toast.error(
              `Someone else changed ${employee.display_name}. The list was refreshed; try again.`,
            );
          } else {
            toast.error(error.message || 'Could not save the change.');
          }
          close();
        },
      },
    );

  return (
    <>
      <Menu
        placement={placement}
        menuClassName='w-52'
        trigger={({ props }) => (
          <button
            {...props}
            aria-label={`More actions for ${employee.display_name}`}
            className='flex h-8 w-8 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'
          >
            <MoreHorizontalIcon aria-hidden className='h-4 w-4' />
          </button>
        )}
      >
        {has('people.edit') ? (
          <MenuItem onSelect={() => setAction('edit')}>Edit details</MenuItem>
        ) : null}
        {has('people.skills.manage') ? (
          <MenuItem onSelect={() => setAction('skills')}>Manage skills</MenuItem>
        ) : null}
        {has('people.availability.manage') ? (
          <MenuItem onSelect={() => setAction('availability')}>Manage availability</MenuItem>
        ) : null}
        {has('people.edit') ? (
          <>
            <MenuSeparator />
            {isActive ? (
              <MenuItem danger onSelect={() => setAction('deactivate')}>
                Set inactive
              </MenuItem>
            ) : (
              <MenuItem onSelect={() => setStatus('active')}>Set active</MenuItem>
            )}
          </>
        ) : null}
      </Menu>

      {action === 'edit' ? (
        <PersonFormDialog
          open
          mode='edit'
          employee={employee}
          onClose={close}
          onReload={() => queryClient.invalidateQueries({ queryKey: peopleKeys.lists() })}
        />
      ) : null}
      {action === 'skills' ? <RowSkills employee={employee} onClose={close} /> : null}
      {action === 'availability' ? (
        <RowAvailability employee={employee} onClose={close} />
      ) : null}
      <ConfirmDialog
        open={action === 'deactivate'}
        title={`Set ${employee.display_name} inactive?`}
        description={`${employee.display_name} won't be suggested for new staffing. Their history stays.`}
        confirmLabel='Set inactive'
        tone='danger'
        isPending={update.isPending}
        onConfirm={() => setStatus('inactive')}
        onCancel={close}
      />
    </>
  );
}

function RowSkills({ employee, onClose }: { employee: Employee; onClose: () => void }) {
  const skills = usePersonSkills(employee.id);
  useEffect(() => {
    if (skills.isError) {
      toast.error('Could not load skills. Try again.');
      onClose();
    }
  }, [skills.isError, onClose]);
  if (!skills.data) return null;
  return (
    <SkillsEditorDialog
      open
      onClose={onClose}
      employeeId={employee.id}
      personName={employee.display_name}
      skills={skills.data}
    />
  );
}

function RowAvailability({ employee, onClose }: { employee: Employee; onClose: () => void }) {
  const periods = usePersonAvailability(employee.id);
  useEffect(() => {
    if (periods.isError) {
      toast.error('Could not load availability. Try again.');
      onClose();
    }
  }, [periods.isError, onClose]);
  if (!periods.data) return null;
  return (
    <AvailabilityEditorDialog
      open
      onClose={onClose}
      employeeId={employee.id}
      personName={employee.display_name}
      periods={periods.data}
    />
  );
}
