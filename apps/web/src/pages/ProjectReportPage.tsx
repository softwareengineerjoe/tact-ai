import { useParams } from 'react-router-dom';

import { NotFoundState } from '@/components/shared';
import { ProjectHeader } from '@/features/projects';
import { WeeklyStatusReportContainer } from '@/features/reports';

export function ProjectReportPage() {
  const { projectId } = useParams<{ projectId: string }>();
  if (!projectId) return <NotFoundState asPage title='No project selected' />;

  return (
    <>
      <ProjectHeader projectId={projectId} section='report' />
      <WeeklyStatusReportContainer projectId={projectId} />
    </>
  );
}
