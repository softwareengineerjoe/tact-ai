import { useState } from 'react';

import {
  ErrorState,
  ForbiddenState,
  LoadingState,
  PageHeader,
  PermissionGate,
} from '@/components/shared';
import { Badge, Button } from '@/components/ui';
import {
  PersonAvailabilitySection,
  PersonFormDialog,
  PersonSkillsSection,
  usePerson,
} from '@/features/people';
import { useHasPermission } from '@/hooks/usePermissions';
import { EmployeeFeedbackContainer } from '@/features/feedback';
import { useMemberDashboard } from '../api/useMemberDashboard';
import { MemberDashboardView } from '../components/MemberDashboardView';
import { ALLOCATION_LABEL } from '../utils';

interface MemberDashboardContainerProps {
  employeeId: string;
}

/**
 * Owns the person page lifecycle: header (H1 = the person's name) plus the
 * standard loading / forbidden / error / success states (MASTER FR-016).
 */
export function MemberDashboardContainer({ employeeId }: MemberDashboardContainerProps) {
  const { data, isPending, isError, error, refetch } = useMemberDashboard(employeeId);
  const has = useHasPermission();
  const canEdit = has('people.edit');
  // The record (with its version) is only needed to edit details.
  const person = usePerson(employeeId, canEdit);
  const [editing, setEditing] = useState(false);

  const header = (
    <PageHeader
      id='member-dashboard-title'
      title={data?.employee.display_name ?? 'Person'}
      description={data?.employee.job_title ?? undefined}
      eyebrow='Person'
      backTo={{ to: '/people', label: 'People' }}
      actions={
        canEdit && person.data ? (
          <Button variant='secondary' onClick={() => setEditing(true)}>
            Edit details
          </Button>
        ) : undefined
      }
      badge={
        data ? (
          <Badge tone={data.allocation.status === 'overallocated' ? 'warning' : 'neutral'}>
            {ALLOCATION_LABEL[data.allocation.status]}
          </Badge>
        ) : undefined
      }
    />
  );

  if (isPending) {
    return (
      <>
        {header}
        <LoadingState label='Loading this person' variant='detail' />
      </>
    );
  }
  if (isError && error.status === 403) {
    return (
      <>
        {header}
        <ForbiddenState requiredPermissions={['people.view']} />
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
        <MemberDashboardView data={data} />
        <div className='grid items-start gap-6 lg:grid-cols-2'>
          <PersonSkillsSection
            employeeId={data.employee.id}
            personName={data.employee.display_name}
          />
          <PermissionGate permission='people.availability.view'>
            <PersonAvailabilitySection
              employeeId={data.employee.id}
              personName={data.employee.display_name}
            />
          </PermissionGate>
        </div>
        {person.data ? (
          <PersonFormDialog
            open={editing}
            mode='edit'
            employee={person.data}
            onClose={() => setEditing(false)}
            onReload={() => person.refetch()}
          />
        ) : null}
        <PermissionGate permission='feedback.view_shared'>
          <section aria-labelledby='member-feedback'>
            <h2 id='member-feedback' className='mb-3 text-h2 text-fg'>
              Feedback
            </h2>
            <EmployeeFeedbackContainer
              employeeId={data.employee.id}
              employeeName={data.employee.display_name}
            />
          </section>
        </PermissionGate>
      </div>
    </>
  );
}
