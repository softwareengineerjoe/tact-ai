import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { getToasts } from '@/components/shared/toastStore';
import { SessionContext } from '@/app/auth/useSession';
import type { Employee } from '@/features/people/types';
import { peopleService } from '@/services/peopleService';
import { PeopleDirectoryContainer } from './PeopleDirectoryContainer';

const PERSON: Employee = {
  id: '11111111-1111-4111-8111-111111111111',
  organization_id: '22222222-2222-4222-8222-222222222222',
  employee_code: 'EMP-1',
  display_name: 'Maria Santos',
  email: 'maria@example.com',
  job_title: 'Developer',
  department: 'Engineering',
  primary_role: null,
  time_zone: 'UTC',
  employment_status: 'active',
  version: 1,
  created_at: '2026-09-01T08:00:00.000Z',
  updated_at: '2026-09-01T08:00:00.000Z',
};

function Location() {
  return <p data-testid='loc'>{useLocation().search}</p>;
}

function setup(initial = '/people', permissions: string[] = ['people.view'], total = 57) {
  const list = vi.spyOn(peopleService, 'list').mockResolvedValue({
    items: [PERSON],
    total,
    page: 1,
    page_size: 20,
  });
  vi.spyOn(peopleService, 'departments').mockResolvedValue(['Engineering']);
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <SessionContext.Provider
        value={{ userId: 'u', organizationId: 'o', roles: [], permissions: permissions as never }}
      >
        <MemoryRouter initialEntries={[initial]}>
          <PeopleDirectoryContainer />
          <Location />
        </MemoryRouter>
      </SessionContext.Provider>
    </QueryClientProvider>,
  );
  return list;
}

afterEach(() => vi.restoreAllMocks());

describe('sorting', () => {
  it('header click sorts, a second click flips, and the URL keeps it', async () => {
    const user = userEvent.setup();
    const list = setup();
    const header = await screen.findByRole('columnheader', { name: /Department/ });
    expect(header).toHaveAttribute('aria-sort', 'none');
    await user.click(screen.getByRole('button', { name: 'Sort by department' }));
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        expect.objectContaining({ sort: 'department' }),
        expect.anything(),
      ),
    );
    expect(screen.getByRole('columnheader', { name: /Department/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    await user.click(screen.getByRole('button', { name: 'Sort by department' }));
    await waitFor(() =>
      expect(screen.getByRole('columnheader', { name: /Department/ })).toHaveAttribute(
        'aria-sort',
        'descending',
      ),
    );
    expect(screen.getByTestId('loc')).toHaveTextContent('?sort=-department');
    expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'none');
  });

  it('the mobile Sort select uses the same state', async () => {
    const user = userEvent.setup();
    const list = setup();
    await screen.findByRole('columnheader', { name: /Name/ });
    await user.selectOptions(screen.getByLabelText('Sort by'), '-name');
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        expect.objectContaining({ sort: '-name' }),
        expect.anything(),
      ),
    );
    expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
  });
});

describe('paging', () => {
  it('Next fetches page 2, the URL keeps it, and a filter resets to page 1', async () => {
    const user = userEvent.setup();
    const list = setup();
    await screen.findByText('Showing 1–20 of 57 people');
    await user.click(screen.getAllByRole('button', { name: 'Next page' })[0]!);
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 2, pageSize: 20 }),
        expect.anything(),
      ),
    );
    expect(screen.getByTestId('loc')).toHaveTextContent('?page=2');
    await user.selectOptions(screen.getByLabelText('Status'), 'active');
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        expect.objectContaining({ page: 1, employmentStatus: 'active' }),
        expect.anything(),
      ),
    );
    expect(screen.getByTestId('loc')).not.toHaveTextContent('page=');
  });

  it('clamps the page when the total shrinks', async () => {
    setup('/people?page=4', ['people.view'], 45);
    await waitFor(() => expect(screen.getByTestId('loc')).toHaveTextContent('?page=3'));
  });
});

describe('export', () => {
  it('is hidden without people.export', async () => {
    setup();
    await screen.findByText('57 people');
    expect(screen.queryByRole('button', { name: /Export/ })).not.toBeInTheDocument();
  });

  it('exports with the current filters and sort, then downloads', async () => {
    const user = userEvent.setup();
    const exportCsv = vi
      .spyOn(peopleService, 'exportCsv')
      .mockResolvedValue({ blob: new Blob(['x']), filename: 'people-2026-12-04.csv' });
    const create = vi.fn(() => 'blob:x');
    const revoke = vi.fn();
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    setup('/people?department=Engineering&sort=-name&page=2', ['people.view', 'people.export']);
    const button = await screen.findByRole('button', { name: 'Export 57 people to CSV' });
    await user.click(button);
    await waitFor(() => expect(exportCsv).toHaveBeenCalled());
    expect(exportCsv).toHaveBeenCalledWith({
      search: undefined,
      department: 'Engineering',
      employmentStatus: undefined,
      sort: '-name',
    });
    await waitFor(() => expect(click).toHaveBeenCalled());
    expect(revoke).toHaveBeenCalledWith('blob:x');
    await waitFor(() =>
      expect(getToasts().map((t) => t.message)).toContain('Exported 57 people'),
    );
  });

  it('shows the server message when the export fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(peopleService, 'exportCsv').mockRejectedValue(
      Object.assign(new Error('Too many people to export (6000).'), { status: 422 }),
    );
    setup('/people', ['people.view', 'people.export']);
    await user.click(await screen.findByRole('button', { name: 'Export all people to CSV' }));
    await waitFor(() =>
      expect(getToasts()).toContainEqual(
        expect.objectContaining({ message: 'Too many people to export (6000).', tone: 'error' }),
      ),
    );
  });
});
