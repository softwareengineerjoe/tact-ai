import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ProjectOverviewCard } from '@/features/projects/components/ProjectOverviewCard';
import type { ProjectOverview } from '@/features/projects/types';
import { renderAsRole, type RoleKey } from '../test-utils';

const PROJECT_ID = '00000000-0000-0000-0000-000000000001';

function makeOverview(overrides?: Partial<ProjectOverview>): ProjectOverview {
  return {
    project_id: PROJECT_ID,
    status: 'active',
    progress: { method: 'story_points', completed: 3, total: 4, percent: 75 },
    health: { status: 'amber', reasons: ['One or more tickets are blocked.'] },
    staffing: { required_headcount: 2, filled_headcount: 1, unfilled_roles: 1 },
    tickets: { total: 4, open: 2, blocked: 1, overdue: 0, done: 1 },
    generated_at: '2026-09-14T08:00:00.000Z',
    ...overrides,
  };
}

function renderCard(overview: ProjectOverview, role: RoleKey = 'project_manager') {
  renderAsRole(
    <ProjectOverviewCard projectId={PROJECT_ID} overview={overview} />,
    role,
  );
}

describe('ProjectOverviewCard', () => {
  it('renders the progress percent and the counts behind it', () => {
    renderCard(makeOverview());

    expect(screen.getByText('75%')).toBeInTheDocument();
    expect(screen.getByText(/3 of 4 story points done/)).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '75',
    );
  });

  it('shows the health label with its reasons', () => {
    renderCard(makeOverview());

    expect(screen.getByText('At risk')).toBeInTheDocument();
    expect(
      screen.getByText('One or more tickets are blocked.'),
    ).toBeInTheDocument();
  });

  it('links to the project-filtered tickets only when tickets.view is held', () => {
    renderCard(makeOverview(), 'project_manager');
    expect(screen.getByRole('link', { name: 'View tickets' })).toHaveAttribute(
      'href',
      `/tickets?project=${PROJECT_ID}`,
    );
  });

  it.each(['executive_viewer', 'resource_manager'] as const)(
    'has no tickets link for %s',
    (role) => {
      renderCard(makeOverview(), role);
      expect(
        screen.queryByRole('link', { name: /view tickets|view board/i }),
      ).not.toBeInTheDocument();
    },
  );

  it('says there are no risks when health has no reasons', () => {
    renderCard(
      makeOverview({ health: { status: 'green', reasons: [] } }),
    );
    expect(screen.getByText('No risks detected.')).toBeInTheDocument();
  });

  it('shows the Staffing section only to roles that can build teams', () => {
    renderCard(makeOverview(), 'team_member');
    expect(
      screen.queryByRole('heading', { name: 'Staffing' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Open team builder' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tickets' })).toBeInTheDocument();
  });

  it('keeps Staffing and its link for a project manager', () => {
    renderCard(makeOverview(), 'project_manager');
    expect(screen.getByRole('heading', { name: 'Staffing' })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Open team builder' }),
    ).toBeInTheDocument();
  });
});
