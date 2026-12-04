import { useParams } from 'react-router-dom';

import { EmptyState } from '@/components/shared';
import { MemberDashboardContainer } from '@/features/member-dashboard';

export function MemberDashboardPage() {
  const { employeeId } = useParams<{ employeeId: string }>();

  return (
    <section aria-labelledby='member-dashboard-title'>
      {employeeId ? (
        <MemberDashboardContainer employeeId={employeeId} />
      ) : (
        <EmptyState title='No person selected' action={{ label: 'Go to People', to: '/people' }} />
      )}
    </section>
  );
}
