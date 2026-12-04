import { PageHeader } from '@/components/shared';
import { DashboardContainer } from '@/features/dashboard';

export function DashboardPage() {
  return (
    <section aria-labelledby='dashboard-title'>
      <PageHeader
        id='dashboard-title'
        title='Dashboard'
        description='Projects, capacity and tickets at a glance.'
      />
      <DashboardContainer />
    </section>
  );
}
