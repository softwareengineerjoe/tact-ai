import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SessionContext } from '@/app/auth/useSession';
import { peopleService } from '@/services/peopleService';
import { PeopleDirectoryContainer } from './PeopleDirectoryContainer';

function Location() {
  return <p data-testid='loc'>{useLocation().search}</p>;
}

function setup(initial = '/people') {
  const list = vi.spyOn(peopleService, 'list').mockResolvedValue({
    items: [],
    total: 12,
    page: 1,
    page_size: 100,
  });
  vi.spyOn(peopleService, 'departments').mockResolvedValue(['Design', 'Engineering']);
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <SessionContext.Provider
        value={{ userId: 'u', organizationId: 'o', roles: [], permissions: ['people.view'] }}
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

describe('PeopleDirectoryContainer filters', () => {
  it('describes what the search matches and announces the count', async () => {
    setup();
    expect(
      screen.getByPlaceholderText('Search by name, email, ID or job title'),
    ).toBeInTheDocument();
    expect(await screen.findByRole('status')).toHaveTextContent('12 people');
  });

  it('refetches with department and status, and writes them to the URL', async () => {
    const user = userEvent.setup();
    const list = setup();
    await screen.findByRole('option', { name: 'Engineering' });
    await user.selectOptions(screen.getByLabelText('Department'), 'Engineering');
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        expect.objectContaining({ department: 'Engineering' }),
        expect.anything(),
      ),
    );
    await user.selectOptions(screen.getByLabelText('Status'), 'on_leave');
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        expect.objectContaining({ department: 'Engineering', employmentStatus: 'on_leave' }),
        expect.anything(),
      ),
    );
    expect(screen.getByTestId('loc')).toHaveTextContent(
      '?department=Engineering&status=on_leave',
    );
  });

  it('reads filters from the URL and Clear filters resets them', async () => {
    const user = userEvent.setup();
    const list = setup('/people?q=ada&department=Design&status=active');
    expect(screen.getByLabelText('Search by name, email, ID or job title')).toHaveValue('ada');
    await waitFor(() =>
      expect(list).toHaveBeenCalledWith(
        expect.objectContaining({ search: 'ada', department: 'Design', employmentStatus: 'active' }),
        expect.anything(),
      ),
    );
    expect(await screen.findByText('No people match these filters')).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!);
    await waitFor(() => expect(screen.getByTestId('loc')).toHaveTextContent(/^$/));
    expect(screen.getByLabelText('Department')).toHaveValue('');
    expect(screen.getByLabelText('Search by name, email, ID or job title')).toHaveValue('');
  });
});
