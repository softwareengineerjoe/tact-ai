import { PageHeader } from '@/components/shared';
import { ImportEmployeesContainer } from '@/features/imports';

export function ImportsPage() {
  return (
    <section aria-labelledby='imports-title'>
      <PageHeader
        id='imports-title'
        title='Import people'
        description='Add or update people in bulk from a CSV file, then review the results.'
        backTo={{ to: '/people', label: 'People' }}
      />
      <ImportEmployeesContainer />
    </section>
  );
}
