import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { ProjectCard } from './ProjectCard';
import { renderAsRole } from '../test-utils';
import type { Project, ProjectStatus } from '../types';

function makeProject(status: ProjectStatus): Project {
  return {
    id: 'p1',
    organization_id: 'o1',
    name: 'Project Atlas',
    description: 'Customer portal rebuild',
    business_objective: null,
    priority: 'critical',
    status,
    manager_id: null,
    start_date: null,
    target_end_date: null,
    ticket_provider: 'native',
    expected_team_size: null,
    version: 1,
    created_at: '2026-09-01T00:00:00Z',
    updated_at: '2026-09-01T00:00:00Z',
  };
}

describe('ProjectCard', () => {
  it('makes the whole card a link to the project', () => {
    renderAsRole(<ProjectCard project={makeProject('draft')} />, 'executive_viewer');
    expect(screen.getByRole('heading', { level: 2, name: 'Project Atlas' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Project Atlas/ })).toHaveAttribute(
      'href',
      '/projects/p1',
    );
  });

  it('offers Build team in the actions menu while staffing', async () => {
    renderAsRole(<ProjectCard project={makeProject('staffing')} />, 'project_manager');
    expect(screen.getAllByRole('link')).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: 'More actions for Project Atlas' }));
    expect(screen.getByRole('menuitem', { name: 'Build team' })).toHaveAttribute(
      'href',
      '/projects/p1/team-builder',
    );
  });

  it('offers View tickets when active and the role can view tickets', async () => {
    renderAsRole(<ProjectCard project={makeProject('active')} />, 'team_member');
    await userEvent.click(screen.getByRole('button', { name: 'More actions for Project Atlas' }));
    expect(screen.getByRole('menuitem', { name: 'View tickets' })).toHaveAttribute(
      'href',
      '/tickets?project=p1',
    );
  });

  it('shows no actions menu when the role cannot use any action', () => {
    renderAsRole(<ProjectCard project={makeProject('active')} />, 'executive_viewer');
    expect(screen.queryByRole('button', { name: /More actions/ })).not.toBeInTheDocument();
  });

  it('labels priority with text and flags an overdue schedule', () => {
    const project = { ...makeProject('active'), target_end_date: '2020-01-01' };
    renderAsRole(<ProjectCard project={project} />, 'executive_viewer');
    expect(screen.getByText('Critical priority')).toBeInTheDocument();
    expect(screen.getByText(/Overdue, schedule/)).toBeInTheDocument();
  });
});
