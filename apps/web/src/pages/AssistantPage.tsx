import { getActiveDemoRole, getDemoRoleLabel } from '@/app/auth/demoRole';
import { PageHeader } from '@/components/shared';
import { Badge } from '@/components/ui';
import { AssistantContainer } from '@/features/assistant';

export function AssistantPage() {
  return (
    <div className='flex h-[calc(100dvh-10rem)] min-h-[28rem] flex-col'>
      <PageHeader
        title='Ask Tia'
        description='Answers use only the data your current role can see.'
        meta={
          <Badge tone='neutral'>
            Answering as {getDemoRoleLabel(getActiveDemoRole())}
          </Badge>
        }
      />
      <AssistantContainer className='min-h-0 flex-1' />
    </div>
  );
}
