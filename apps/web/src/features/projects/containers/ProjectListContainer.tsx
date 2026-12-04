import { useState } from 'react';

import { EmptyState, ErrorState, ForbiddenState, LoadingState } from '@/components/shared';
import { buttonClasses } from '@/components/ui/buttonClasses';
import { Input, Label } from '@/components/ui/Field';
import { useProjects } from '@/features/projects/api/useProjects';
import { ProjectCard } from '@/features/projects/components/ProjectCard';
import { useDebouncedValue } from '@/features/projects/hooks/useDebouncedValue';
import { useSession } from '@/app/auth/useSession';
import { useHasPermission } from '@/hooks/usePermissions';

/**
 * Owns the search toolbar and the list lifecycle. The toolbar stays mounted
 * while results load; the previous list stays visible until the new one lands.
 */
export function ProjectListContainer() {
  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search.trim(), 250);
  const canCreate = useHasPermission()('projects.create');
  const isAssignedOnly = Boolean(useSession().employee);
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useProjects({
    search: debounced || undefined,
  });

  if (isError && error.status === 403) {
    return <ForbiddenState requiredPermissions={['projects.view']} />;
  }

  const count = data?.items.length ?? 0;
  const isSearching = debounced !== '';

  return (
    <section aria-label='Project list'>
      <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
        <div className='w-full sm:max-w-[20rem]'>
          <Label htmlFor='project-search' className='sr-only'>
            Search projects
          </Label>
          <Input
            id='project-search'
            type='search'
            search
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder='Search projects'
            autoComplete='off'
          />
        </div>
        <p role='status' className='text-caption text-fg-muted'>
          {data && !isPlaceholderData ? `${count} ${count === 1 ? 'project' : 'projects'}` : ''}
        </p>
      </div>

      {isPending ? (
        <LoadingState label='Loading projects' variant='cards' />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} />
      ) : count === 0 && isSearching ? (
        <p className='py-6 text-body text-fg-muted'>
          No projects match &ldquo;{debounced}&rdquo;.{' '}
          <button
            type='button'
            onClick={() => setSearch('')}
            className={buttonClasses({ variant: 'link', className: 'inline' })}
          >
            Clear search
          </button>
        </p>
      ) : count === 0 ? (
        <EmptyState
          title={isAssignedOnly ? "You're not assigned to any projects yet" : 'No projects yet'}
          description={
            isAssignedOnly
              ? 'Projects you are assigned to will appear here.'
              : canCreate
                ? 'Create your first project to start building a team.'
                : 'There are no projects to show yet.'
          }
          action={
            canCreate
              ? {
                  label: 'New project',
                  to: '/projects/new',
                  permission: 'projects.create',
                }
              : undefined
          }
        />
      ) : (
        <ul
          className={`grid gap-4 md:grid-cols-2 xl:grid-cols-3 ${isPlaceholderData ? 'opacity-70' : ''}`}
        >
          {data.items.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
