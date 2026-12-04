import { PageHeader } from '@/components/shared';
import { CreateProjectContainer } from '@/features/projects';

export function CreateProjectPage() {
  return (
    <>
      <PageHeader
        title='New project'
        description='Name the project and set its priority. You will define dates and roles next.'
        backTo={{ to: '/projects', label: 'Projects' }}
      />
      <CreateProjectContainer />
    </>
  );
}
