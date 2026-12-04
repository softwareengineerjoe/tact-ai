import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ProjectTabs } from './ProjectTabs';
import { renderAsRole, type RoleKey } from '../test-utils';

const PROJECT_ID = '33333333-3333-3333-3333-333333333333';

const EXPECTED_TABS: Record<RoleKey, string[]> = {
  organization_admin: ['Overview', 'Team', 'Feedback', 'Report', 'Settings'],
  project_manager: ['Overview', 'Team', 'Feedback', 'Report', 'Settings'],
  resource_manager: ['Overview', 'Team', 'Report'],
  executive_viewer: ['Overview', 'Report'],
  team_member: ['Overview', 'Feedback'],
};

describe('ProjectTabs', () => {
  it.each(Object.entries(EXPECTED_TABS))(
    'shows the right tabs for %s',
    (role, expected) => {
      renderAsRole(<ProjectTabs projectId={PROJECT_ID} />, role as RoleKey, {
        route: `/projects/${PROJECT_ID}`,
      });
      const nav = screen.getByRole('navigation', { name: 'Project sections' });
      const labels = within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent);
      expect(labels).toEqual(expected);
    },
  );

  it('never shows Tickets as a tab', () => {
    renderAsRole(<ProjectTabs projectId={PROJECT_ID} />, 'organization_admin');
    expect(
      screen.queryByRole('link', { name: 'Tickets' }),
    ).not.toBeInTheDocument();
  });

  it('points each tab at its project route and marks the current one', () => {
    renderAsRole(<ProjectTabs projectId={PROJECT_ID} />, 'project_manager', {
      route: `/projects/${PROJECT_ID}/feedback`,
    });
    expect(screen.getByRole('link', { name: 'Team' })).toHaveAttribute(
      'href',
      `/projects/${PROJECT_ID}/team-builder`,
    );
    expect(screen.getByRole('link', { name: 'Report' })).toHaveAttribute(
      'href',
      `/projects/${PROJECT_ID}/reports`,
    );
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute(
      'href',
      `/projects/${PROJECT_ID}/setup`,
    );
    expect(screen.getByRole('link', { name: 'Feedback' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Overview' })).not.toHaveAttribute(
      'aria-current',
    );
  });
});
