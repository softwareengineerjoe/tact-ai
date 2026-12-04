import { useSession } from '@/app/auth/useSession';
import {
  ErrorState,
  ForbiddenState,
  LoadingState,
  PageHeader,
  PermissionGate,
} from '@/components/shared';
import { EmployeeFeedbackContainer } from '@/features/feedback';
import { useMyDashboard } from '../api/useMyDashboard';
import { MemberDashboardView } from '../components/MemberDashboardView';

/**
 * "My work": the signed-in employee's own dashboard (tickets, allocation,
 * projects, deadlines, feedback shared with them). Only sessions that act as an
 * employee (the demo Team Member) have one.
 */
export function MyWorkContainer() {
  const { employee } = useSession();
  const { data, isPending, isError, error, refetch } = useMyDashboard(Boolean(employee));

  const header = (
    <PageHeader
      id='my-work-title'
      title='My work'
      description={
        employee ? [employee.displayName, employee.jobTitle].filter(Boolean).join(' · ') : undefined
      }
    />
  );

  if (!employee) return <ForbiddenState asPage requiredPermissions={[]} />;
  if (isPending) {
    return (
      <>
        {header}
        <LoadingState label='Loading your work' variant='detail' />
      </>
    );
  }
  if (isError) {
    return (
      <>
        {header}
        <ErrorState error={error} onRetry={() => void refetch()} />
      </>
    );
  }

  return (
    <>
      {header}
      <div className='space-y-8'>
        <MemberDashboardView
          data={data}
          headings={{ work: 'My tickets', projects: 'My projects' }}
        />
        <PermissionGate permission='feedback.view_shared'>
          <section aria-labelledby='my-feedback' data-tour='mywork-feedback'>
            <h2 id='my-feedback' className='mb-3 text-h2 text-fg'>
              Feedback shared with me
            </h2>
            <EmployeeFeedbackContainer employeeId={data.employee.id} employeeName='You' />
          </section>
        </PermissionGate>
      </div>
    </>
  );
}
