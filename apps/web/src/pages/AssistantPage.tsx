import { PageHeader } from '@/components/shared';
import { AssistantContainer } from '@/features/assistant';

export function AssistantPage() {
  return (
    <div className='flex h-[calc(100dvh-5.5rem)] min-h-[24rem] flex-col sm:h-[calc(100dvh-6.5rem)] lg:h-[calc(100dvh-7.5rem)]'>
      <PageHeader title='Ask Tia' />
      <AssistantContainer className='min-h-0 flex-1' />
    </div>
  );
}
