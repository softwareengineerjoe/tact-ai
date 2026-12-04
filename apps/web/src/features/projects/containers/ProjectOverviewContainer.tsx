import {
  EmptyState,
  ErrorState,
  ForbiddenState,
  LoadingState,
} from '@/components/shared';
import { useProjectOverview } from '../api/useProjectOverview';
import { ProjectOverviewCard } from '../components/ProjectOverviewCard';

interface ProjectOverviewContainerProps {
  projectId: string;
}

/**
 * Owns the overview lifecycle: progress, health, staffing and ticket counts.
 * The project header and tabs are rendered by the page, so they stay visible
 * even for a brand-new project with nothing to count yet.
 */
export function ProjectOverviewContainer({
  projectId,
}: ProjectOverviewContainerProps) {
  const overview = useProjectOverview(projectId);

  if (overview.isPending) {
    return <LoadingState label='Loading the project overview' variant='detail' />;
  }
  if (overview.isError && overview.error.status === 403) {
    return <ForbiddenState requiredPermissions={['projects.view']} />;
  }
  // The header already explains a missing / not-assigned project.
  if (overview.isError && overview.error.status === 404) return null;
  if (overview.isError) {
    return <ErrorState error={overview.error} onRetry={overview.refetch} />;
  }

  const empty =
    overview.data.tickets.total === 0 &&
    overview.data.staffing.required_headcount === 0;

  return (
    <div className='space-y-6'>
      {empty ? (
        <EmptyState
          inline
          className='rounded-lg border border-border bg-surface px-5'
          title='Nothing to track yet'
          description='Define the roles this project needs and create tickets to see progress and health here.'
          action={{
            label: 'Build team',
            to: `/projects/${projectId}/team-builder`,
            permission: 'team.recommend',
          }}
        />
      ) : null}
      <ProjectOverviewCard projectId={projectId} overview={overview.data} />
    </div>
  );
}
