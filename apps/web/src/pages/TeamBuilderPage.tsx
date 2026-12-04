import { useParams } from 'react-router-dom';

import { NotFoundState } from '@/components/shared';
import { ProjectHeader } from '@/features/projects';
import { TeamBuilderContainer } from '@/features/team-builder';

export function TeamBuilderPage() {
  const { projectId } = useParams<{ projectId: string }>();
  if (!projectId) return <NotFoundState asPage title='No project selected' />;

  return (
    <>
      <ProjectHeader projectId={projectId} section='team' />
      <TeamBuilderContainer projectId={projectId} />
    </>
  );
}
