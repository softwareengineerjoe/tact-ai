import { useParams } from 'react-router-dom';

import { NotFoundState } from '@/components/shared';
import { ProjectFeedbackContainer } from '@/features/feedback';
import { ProjectHeader } from '@/features/projects';

export function ProjectFeedbackPage() {
  const { projectId } = useParams<{ projectId: string }>();
  if (!projectId) return <NotFoundState asPage title='No project selected' />;

  return (
    <>
      <ProjectHeader projectId={projectId} section='feedback' />
      <ProjectFeedbackContainer projectId={projectId} />
    </>
  );
}
