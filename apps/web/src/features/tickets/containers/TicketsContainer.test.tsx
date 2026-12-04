import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SessionContext, type Session } from '@/app/auth/useSession';
import { TicketsContainer } from '@/features/tickets/containers/TicketsContainer';
import type { Ticket } from '@/features/tickets/types';

const useTickets = vi.fn();
const useProjects = vi.fn();

vi.mock('@/features/tickets/api/useTickets', () => ({
  useTickets: () => useTickets(),
}));
vi.mock('@/features/projects', () => ({
  useProjects: () => useProjects(),
}));
vi.mock('@/features/tickets/api/useTicket', () => ({
  useTicket: () => ({ data: undefined, isPending: true, isError: false }),
}));
vi.mock('@/features/tickets/api/useCreateTicket', () => ({
  useCreateTicket: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/features/tickets/api/useTransitionTicket', () => ({
  useTransitionTicket: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock('@/features/tickets/api/useCommentTicket', () => ({
  useCommentTicket: () => ({ mutate: vi.fn(), isPending: false }),
}));

const HELIOS = '00000000-0000-0000-0000-0000000000a1';
const ATLAS = '00000000-0000-0000-0000-0000000000a2';

function makeTicket(overrides: Partial<Ticket>): Ticket {
  return {
    id: crypto.randomUUID(),
    organization_id: 'o1',
    project_id: HELIOS,
    title: 'Sample ticket',
    description: null,
    ticket_type: 'task',
    status: 'backlog',
    priority: 'medium',
    assignee_id: null,
    reviewer_id: null,
    story_points: null,
    due_date: null,
    blocker_reason: null,
    version: 0,
    created_at: '2026-09-01T08:00:00.000Z',
    updated_at: '2026-09-01T08:00:00.000Z',
    assignee_name: null,
    reviewer_name: null,
    ...overrides,
  };
}

const session: Session = {
  userId: 'u1',
  organizationId: 'o1',
  roles: ['project_manager'],
  permissions: ['tickets.view', 'tickets.create', 'tickets.transition'],
};

function Location() {
  const location = useLocation();
  return <p data-testid='location'>{location.pathname + location.search}</p>;
}

function renderContainer(initial: string, value: Session = session) {
  return render(
    <SessionContext.Provider value={value}>
      <MemoryRouter initialEntries={[initial]}>
        <TicketsContainer creating={false} onCreatingChange={() => {}} />
        <Location />
      </MemoryRouter>
    </SessionContext.Provider>,
  );
}

describe('TicketsContainer project filter', () => {
  beforeEach(() => {
    useTickets.mockReturnValue({
      isPending: false,
      isError: false,
      data: {
        items: [
          makeTicket({ title: 'Helios ticket', project_id: HELIOS }),
          makeTicket({ title: 'Atlas ticket', project_id: ATLAS }),
        ],
      },
    });
    useProjects.mockReturnValue({
      data: {
        items: [
          { id: HELIOS, name: 'Helios' },
          { id: ATLAS, name: 'Atlas' },
        ],
      },
    });
  });

  it('starts with the project from ?project= selected', () => {
    renderContainer(`/tickets?project=${ATLAS}`);

    expect(screen.getByRole('combobox', { name: 'Filter by project' })).toHaveValue(ATLAS);
    expect(screen.getByText('Atlas ticket')).toBeInTheDocument();
    expect(screen.queryByText('Helios ticket')).toBeNull();
  });

  it('shows every project when there is no ?project=', () => {
    renderContainer('/tickets');

    expect(screen.getByText('Atlas ticket')).toBeInTheDocument();
    expect(screen.getByText('Helios ticket')).toBeInTheDocument();
  });

  it('keeps the URL in sync when the project filter changes', async () => {
    renderContainer('/tickets');

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Filter by project' }),
      HELIOS,
    );
    expect(screen.getByTestId('location')).toHaveTextContent(`/tickets?project=${HELIOS}`);
    expect(screen.queryByText('Atlas ticket')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/tickets$/);
    expect(screen.getByText('Atlas ticket')).toBeInTheDocument();
  });

  it('ignores an unknown project id in the URL', () => {
    renderContainer('/tickets?project=nope');

    expect(screen.getByText('Atlas ticket')).toBeInTheDocument();
    expect(screen.getByText('Helios ticket')).toBeInTheDocument();
  });
});

describe('TicketsContainer Assigned to me', () => {
  const ME = '00000000-0000-0000-0000-0000000000e2';
  const memberSession: Session = {
    ...session,
    roles: ['team_member'],
    employee: { id: ME, displayName: 'Daniel Cruz', jobTitle: null },
  };

  beforeEach(() => {
    useTickets.mockReturnValue({
      isPending: false,
      isError: false,
      data: {
        items: [
          makeTicket({ title: 'Mine', assignee_id: ME }),
          makeTicket({
            title: "Someone else's",
            assignee_id: crypto.randomUUID(),
          }),
        ],
      },
    });
    useProjects.mockReturnValue({
      data: { items: [{ id: HELIOS, name: 'Helios' }] },
    });
  });

  it('defaults on for a team member and can be switched off', async () => {
    renderContainer('/tickets', memberSession);
    const toggle = screen.getByRole('checkbox', { name: 'Assigned to me' });
    expect(toggle).toBeChecked();
    expect(screen.getByText('Mine')).toBeInTheDocument();
    expect(screen.queryByText("Someone else's")).toBeNull();

    await userEvent.click(toggle);
    expect(screen.getByText("Someone else's")).toBeInTheDocument();
  });

  it('is not offered to roles without an employee identity', () => {
    renderContainer('/tickets');
    expect(screen.queryByRole('checkbox', { name: 'Assigned to me' })).toBeNull();
    expect(screen.getByText("Someone else's")).toBeInTheDocument();
  });
});
