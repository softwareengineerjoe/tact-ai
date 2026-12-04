import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MyWorkContainer } from '@/features/member-dashboard';
import { renderAsRole } from '@/features/projects/test-utils';
import { memberDashboardService } from '@/services/memberDashboardService';

const DASHBOARD = {
  employee: {
    id: 'emp-1002',
    display_name: 'Daniel Cruz',
    job_title: 'Backend Engineer',
  },
  allocation: {
    confirmed_percent: 100,
    remaining_percent: 0,
    status: 'fully_allocated',
  },
  projects: [],
  tickets: { open: 3, blocked: 1, overdue: 0, review_requests: 0 },
  upcoming_deadlines: [],
  feedback: { shared_count: 0 },
  generated_at: '2026-09-14T08:00:00.000Z',
};

describe('MyWorkContainer', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows the signed-in employee with "My" headings', async () => {
    vi.spyOn(memberDashboardService, 'mine').mockResolvedValue(DASHBOARD as never);
    renderAsRole(<MyWorkContainer />, 'team_member');
    expect(await screen.findByRole('heading', { level: 1, name: 'My work' })).toBeInTheDocument();
    expect(screen.getByText('Daniel Cruz · Backend Engineer')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'My tickets' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'My projects' })).toBeInTheDocument();
  });

  it('is not part of the view for roles without an employee identity', () => {
    const spy = vi.spyOn(memberDashboardService, 'mine');
    renderAsRole(<MyWorkContainer />, 'project_manager');
    expect(
      screen.getByRole('heading', { level: 1, name: /isn.t part of the/i }),
    ).toBeInTheDocument();
    expect(spy).not.toHaveBeenCalled();
  });
});
