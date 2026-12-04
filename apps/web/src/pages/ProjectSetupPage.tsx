import { useParams } from 'react-router-dom';

import { NotFoundState } from '@/components/shared';
import { ProjectHeader } from '@/features/projects';
import { ProjectSetupContainer } from '@/features/requirements';

export function ProjectSetupPage() {
  const { projectId } = useParams<{ projectId: string }>();
  if (!projectId) return <NotFoundState asPage title='No project selected' />;

  return (
    <>
      <ProjectHeader projectId={projectId} section='settings' />
      <ProjectSetupContainer projectId={projectId} />
    </>
  );
}
