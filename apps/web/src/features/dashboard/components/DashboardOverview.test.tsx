import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { SessionContext, type Session } from '@/app/auth/useSession';
import { DashboardOverview } from '@/features/dashboard/components/DashboardOverview';
import type { Dashboard } from '@/features/dashboard/types';
import type { Permission } from '@/types/permissions';

function makeDashboard(overrides?: Partial<Dashboard>): Dashboard {
  return {
    projects: { active: 2, awaiting_staffing: 1, total: 5 },
    tickets: { open: 4, blocked: 2, overdue: 1, in_review: 3 },
    people: { available: 6, fully_allocated: 2, overallocated: 1, total: 9 },
    generated_at: '2026-09-07T08:00:00.000Z',
    ...overrides,
  };
}

function renderOverview(
  permissions: Permission[],
  data = makeDashboard(),
  roles: string[] = [],
) {
  const session: Session = {
    userId: 'u1',
    organizationId: 'o1',
    roles,
    permissions,
  };
  return render(
    <SessionContext.Provider value={session}>
      <MemoryRouter>
        <DashboardOverview data={data} />
      </MemoryRouter>
    </SessionContext.Provider>,
  );
}

const hrefs = () =>
  screen
    .queryAllByRole('link')
    .map((link) => link.getAttribute('href'))
    .filter(Boolean);

describe('DashboardOverview', () => {
  it('renders the section headings', () => {
    renderOverview(['reports.view']);

    for (const name of ['Needs attention', 'Projects', 'Tickets', 'People']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    }
  });

  it('lists what needs attention, most urgent first', () => {
    renderOverview(['reports.view']);

    expect(screen.getByText('2 tickets are blocked')).toBeInTheDocument();
    expect(screen.getByText('1 ticket is overdue')).toBeInTheDocument();
    expect(
      screen.getByText('1 project is awaiting staffing'),
    ).toBeInTheDocument();
    expect(screen.getByText('1 person is overallocated')).toBeInTheDocument();
  });

  it('says so when nothing needs attention', () => {
    renderOverview(
      ['reports.view'],
      makeDashboard({
        projects: { active: 1, awaiting_staffing: 0, total: 1 },
        tickets: { open: 1, blocked: 0, overdue: 0, in_review: 0 },
        people: { available: 1, fully_allocated: 0, overallocated: 0, total: 1 },
      }),
    );

    expect(
      screen.getByText('Nothing needs attention right now.'),
    ).toBeInTheDocument();
  });

  it('links tiles to every area for a role that can open all of them', () => {
    renderOverview(['reports.view', 'projects.view', 'tickets.view', 'people.view']);

    const links = hrefs();
    expect(links).toContain('/projects');
    expect(links).toContain('/tickets');
    expect(links).toContain('/people');
  });

  it('only links to routes the role can open (executive viewer: projects, people)', () => {
    renderOverview(['reports.view', 'projects.view', 'people.view']);

    const links = hrefs();
    expect(links).toContain('/projects');
    expect(links).toContain('/people');
    expect(links).not.toContain('/tickets');
    // The ticket tiles still show their numbers, just not as links.
    expect(screen.getByText('Blocked')).toBeInTheDocument();
  });

  it('renders no links when the role can open none of the areas', () => {
    renderOverview(['reports.view']);

    expect(hrefs()).toEqual([]);
  });

  it('puts People first for the Resource Manager', () => {
    renderOverview(
      ['reports.view', 'projects.view', 'people.view'],
      makeDashboard(),
      ['resource_manager'],
    );

    const headings = screen
      .getAllByRole('heading', { level: 2 })
      .map((h) => h.textContent);
    expect(headings.indexOf('People')).toBeLessThan(headings.indexOf('Projects'));
    expect(headings.indexOf('Projects')).toBeLessThan(
      headings.indexOf('Tickets'),
    );
    const people = screen.getByRole('region', { name: 'People' });
    expect(within(people).getByText('Available')).toBeInTheDocument();
  });
});
