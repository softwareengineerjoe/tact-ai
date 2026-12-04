import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';

import { SessionContext } from '@/app/auth/useSession';
import { PeopleTable } from '@/features/people/components/PeopleTable';
import type { Employee } from '@/features/people/types';

function renderTable(ui: ReactElement, permissions: string[] = []) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <SessionContext.Provider
        value={{
          userId: 'u',
          organizationId: 'o',
          roles: [],
          permissions: permissions as never,
        }}
      >
        <MemoryRouter>{ui}</MemoryRouter>
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
}

function makeEmployee(overrides: Partial<Employee>): Employee {
  return {
    id: 'e1',
    organization_id: 'o1',
    employee_code: 'EMP-1',
    display_name: 'Maria Santos',
    email: 'maria@example.com',
    job_title: 'Backend Developer',
    department: 'Engineering',
    primary_role: 'developer',
    time_zone: 'UTC',
    employment_status: 'active',
    version: 0,
    created_at: '2026-09-01T08:00:00.000Z',
    updated_at: '2026-09-01T08:00:00.000Z',
    ...overrides,
  };
}

describe('PeopleTable', () => {
  it('repeats only exceptional statuses on the name row for phones', () => {
    renderTable(
      <PeopleTable
        employees={[
          makeEmployee({ id: 'a' }),
          makeEmployee({ id: 'b', display_name: 'Liam Cruz', employment_status: 'on_leave' }),
        ]}
      />,
    );
    // Active shows once (desktop column); On leave also shows on the phone name row.
    expect(screen.getAllByText('Active')).toHaveLength(1);
    expect(screen.getAllByText('On leave')).toHaveLength(2);
  });

  it('renders one row per person with role, department and status', () => {
    renderTable(<PeopleTable employees={[makeEmployee({})]} />);

    expect(screen.getByText('maria@example.com')).toBeInTheDocument();
    expect(screen.getByText('Backend Developer')).toBeInTheDocument();
    expect(screen.getByText('Engineering')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('opens the person page from the name link', () => {
    renderTable(
      <PeopleTable
        employees={[makeEmployee({ id: 'e2', display_name: 'Daniel Cruz' })]}
      />,
    );

    expect(screen.getByRole('link', { name: 'Daniel Cruz' })).toHaveAttribute(
      'href',
      '/people/e2',
    );
  });

  it('has no separate "Dashboard" link or feedback side panel controls', () => {
    renderTable(<PeopleTable employees={[makeEmployee({})]} />);

    expect(screen.queryByRole('link', { name: 'Dashboard' })).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
