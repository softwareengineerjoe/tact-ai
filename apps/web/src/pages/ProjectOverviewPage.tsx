import { useParams } from 'react-router-dom';

import { NotFoundState } from '@/components/shared';
import { ProjectHeader, ProjectOverviewContainer } from '@/features/projects';

export function ProjectOverviewPage() {
  const { projectId } = useParams<{ projectId: string }>();
  if (!projectId) return <NotFoundState asPage title='No project selected' />;

  return (
    <>
      <ProjectHeader projectId={projectId} section='overview' />
      <ProjectOverviewContainer projectId={projectId} />
    </>
  );
}
