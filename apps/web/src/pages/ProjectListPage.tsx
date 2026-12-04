import { Link } from 'react-router-dom';

import { useSession } from '@/app/auth/useSession';
import { PlusIcon } from '@/components/icons';
import { PageHeader } from '@/components/shared';
import { buttonClasses } from '@/components/ui/buttonClasses';
import { ProjectListContainer } from '@/features/projects';
import { useHasPermission } from '@/hooks/usePermissions';

export function ProjectListPage() {
  const canCreate = useHasPermission()('projects.create');
  const isAssignedOnly = Boolean(useSession().employee);

  return (
    <>
      <PageHeader
        title='Projects'
        description={
          canCreate
            ? 'Create, staff, and track projects.'
            : isAssignedOnly
              ? "Projects you're assigned to."
              : 'Projects you can see.'
        }
        actions={
          canCreate ? (
            <Link
              to='/projects/new'
              className={buttonClasses({ variant: 'primary' })}
            >
              <PlusIcon className='h-4 w-4' />
              New project
            </Link>
          ) : null
        }
      />
      <ProjectListContainer />
    </>
  );
}
