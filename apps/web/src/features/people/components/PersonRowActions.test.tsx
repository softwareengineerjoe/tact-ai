import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SessionContext, type Session } from '@/app/auth/useSession';
import { peopleService } from '@/services/peopleService';
import type { Employee } from '@/features/people/types';
import { PeopleTable } from './PeopleTable';

const EMPLOYEE: Employee = {
  id: '11111111-1111-4111-8111-111111111111',
  organization_id: '22222222-2222-4222-8222-222222222222',
  employee_code: 'EMP-1001',
  display_name: 'Maria Santos',
  email: 'maria@example.com',
  job_title: 'Developer',
  department: 'Engineering',
  primary_role: 'Backend Developer',
  time_zone: 'UTC',
  employment_status: 'active',
  version: 5,
  created_at: '2026-09-01T08:00:00.000Z',
  updated_at: '2026-09-01T08:00:00.000Z',
};

function renderTable(permissions: string[]) {
  const session: Session = {
    userId: 'u',
    organizationId: 'o',
    roles: [],
    permissions: permissions as Session['permissions'],
  };
  vi.spyOn(peopleService, 'list').mockResolvedValue({
    items: [EMPLOYEE],
    total: 1,
    page: 1,
    page_size: 100,
  });
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <SessionContext.Provider value={session}>
        <MemoryRouter>
          <PeopleTable employees={[EMPLOYEE]} />
        </MemoryRouter>
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
}

afterEach(() => vi.restoreAllMocks());

describe('PeopleTable row actions', () => {
  it('renders no actions column without management permissions', () => {
    renderTable(['people.view']);
    expect(screen.queryByRole('button', { name: /More actions/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: 'Actions' })).not.toBeInTheDocument();
  });

  it('lists items according to permissions', async () => {
    const user = userEvent.setup();
    const { unmount } = renderTable(['people.view', 'people.edit']);
    await user.click(screen.getByRole('button', { name: 'More actions for Maria Santos' }));
    expect(screen.getByRole('menuitem', { name: 'Edit details' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Set inactive' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Manage skills' })).not.toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Manage availability' })).not.toBeInTheDocument();
    unmount();

    renderTable(['people.view', 'people.skills.manage', 'people.availability.manage']);
    await user.click(screen.getByRole('button', { name: 'More actions for Maria Santos' }));
    expect(screen.getByRole('menuitem', { name: 'Manage skills' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Manage availability' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Edit details' })).not.toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Set inactive' })).not.toBeInTheDocument();
  });

  it('Edit details opens a prefilled modal and PATCHes with the version', async () => {
    const user = userEvent.setup();
    const update = vi.spyOn(peopleService, 'update').mockResolvedValue({ ...EMPLOYEE, version: 6 });
    renderTable(['people.view', 'people.edit']);
    await user.click(screen.getByRole('button', { name: 'More actions for Maria Santos' }));
    await user.click(screen.getByRole('menuitem', { name: 'Edit details' }));
    expect(screen.getByRole('dialog', { name: 'Edit details' })).toBeInTheDocument();
    expect(screen.getByLabelText(/Full name/)).toHaveValue('Maria Santos');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(update).toHaveBeenCalled());
    expect(update).toHaveBeenCalledWith(EMPLOYEE.id, expect.objectContaining({ version: 5 }));
  });

  it('Set inactive asks for confirmation before PATCHing', async () => {
    const user = userEvent.setup();
    const update = vi.spyOn(peopleService, 'update').mockResolvedValue({ ...EMPLOYEE, version: 6 });
    renderTable(['people.view', 'people.edit']);
    await user.click(screen.getByRole('button', { name: 'More actions for Maria Santos' }));
    await user.click(screen.getByRole('menuitem', { name: 'Set inactive' }));
    expect(update).not.toHaveBeenCalled();
    expect(
      screen.getByText("Maria Santos won't be suggested for new staffing. Their history stays."),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Set inactive' }));
    await waitFor(() => expect(update).toHaveBeenCalled());
    expect(update).toHaveBeenCalledWith(EMPLOYEE.id, {
      employment_status: 'inactive',
      version: 5,
    });
  });
});
