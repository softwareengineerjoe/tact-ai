import { useState } from 'react';

import { MoreHorizontalIcon } from '@/components/icons';
import { ConfirmDialog, toast } from '@/components/shared';
import { Button } from '@/components/ui/Button';
import { Menu, MenuItem } from '@/components/ui/Menu';
import { useHasPermission } from '@/hooks/usePermissions';
import { useCloseProject } from '../api/useCloseProject';
import type { ProjectStatus } from '../types';

interface ProjectMoreMenuProps {
  projectId: string;
  projectName: string;
  status: ProjectStatus;
}

// Projects that are already finished cannot be closed again.
const CLOSED_STATUSES: readonly ProjectStatus[] = ['completed', 'archived'];

/**
 * "More" menu in the project header. Today it holds the destructive "Close
 * project" action, which asks for confirmation first because closing ends every
 * active allocation. Renders nothing when no item applies.
 */
export function ProjectMoreMenu({
  projectId,
  projectName,
  status,
}: ProjectMoreMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const close = useCloseProject(projectId);
  const has = useHasPermission();

  if (!has('projects.close') || CLOSED_STATUSES.includes(status)) return null;

  const handleConfirm = () => {
    close.mutate(undefined, {
      onSuccess: (result) => {
        setIsOpen(false);
        const count = result.released_allocations;
        toast.success(
          count === 1
            ? 'Project closed. 1 allocation released.'
            : `Project closed. ${count} allocations released.`,
        );
      },
      onError: (error) => toast.error(error.message),
    });
  };

  return (
    <>
      <Menu
        trigger={({ props }) => (
          <Button
            {...props}
            variant='secondary'
            iconOnly
            aria-label={`More actions for ${projectName}`}
            icon={<MoreHorizontalIcon className='h-4 w-4' />}
          />
        )}
      >
        <MenuItem danger onSelect={() => setIsOpen(true)}>
          Close project
        </MenuItem>
      </Menu>
      <ConfirmDialog
        open={isOpen}
        title='Close this project?'
        description='This marks the project completed and releases every active team allocation. Assignment history is preserved.'
        confirmLabel='Close project'
        tone='danger'
        isPending={close.isPending}
        onConfirm={handleConfirm}
        onCancel={() => setIsOpen(false)}
      />
    </>
  );
}
